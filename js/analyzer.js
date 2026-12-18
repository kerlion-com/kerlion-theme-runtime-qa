(function (root) {
  "use strict";

  const VERSION = "0.1.0";
  const KNOWN_BLOGGER_DATA_ROOTS = new Set([
    "blog", "posts", "post", "page", "pages", "comments", "comment",
    "labels", "label", "search", "view", "widgets", "messages"
  ]);

  function localName(node) {
    return node && (node.localName || node.nodeName || "").split(":").pop();
  }

  function attr(node, name) {
    return node && node.getAttribute ? node.getAttribute(name) : null;
  }

  function lineAt(source, index) {
    if (!Number.isFinite(index) || index < 0) return null;
    let line = 1;
    for (let i = 0; i < index && i < source.length; i += 1) {
      if (source.charCodeAt(i) === 10) line += 1;
    }
    return line;
  }

  function addFinding(list, severity, code, title, message, line, evidence) {
    list.push({ severity, code, title, message, line: line || null, evidence: evidence || null });
  }

  function parseXml(source) {
    const parser = new DOMParser();
    const doc = parser.parseFromString(source, "application/xml");
    const errors = Array.from(doc.getElementsByTagName("parsererror"));
    if (errors.length) {
      const text = errors[0].textContent || "Invalid XML.";
      const match = text.match(/line\s+(\d+)/i);
      const error = new Error(text.trim().slice(0, 500));
      error.line = match ? Number(match[1]) : null;
      throw error;
    }
    if (!doc.documentElement || localName(doc.documentElement) !== "html") {
      const error = new Error("The document root must be an <html> element for a Blogger theme.");
      error.line = 1;
      throw error;
    }
    return doc;
  }

  function analyze(source) {
    if (typeof source !== "string" || !source.trim()) {
      throw new TypeError("Provide non-empty XML source.");
    }
    if (source.length > 5 * 1024 * 1024) {
      throw new RangeError("Theme XML exceeds the 5 MB analysis limit.");
    }

    const doc = parseXml(source);
    const findings = [];
    const elements = Array.from(doc.getElementsByTagName("*"));
    const widgets = elements.filter(node => localName(node) === "widget");
    const includables = elements.filter(node => localName(node) === "includable");
    const includeCalls = elements.filter(node => localName(node) === "include");
    const widgetIds = new Map();
    const includableIds = new Map();
    const htmlIds = new Map();

    for (const widget of widgets) {
      const id = attr(widget, "id");
      const type = attr(widget, "type");
      const line = lineAt(source, source.indexOf("<" + widget.nodeName));
      if (!id) {
        addFinding(findings, "warning", "WIDGET_ID_MISSING", "Widget without an ID",
          "A Blogger widget normally declares an id attribute. Verify whether this element is an intentional custom construct.", line);
      } else {
        if (!widgetIds.has(id)) widgetIds.set(id, []);
        widgetIds.get(id).push(line);
      }
      if (!type) {
        addFinding(findings, "warning", "WIDGET_TYPE_MISSING", "Widget without a type",
          "The widget has no type attribute. Confirm that it is valid for the Blogger theme format you target.", line, id || null);
      }
    }

    for (const [id, lines] of widgetIds) {
      if (lines.length > 1) addFinding(findings, "error", "DUPLICATE_WIDGET_ID", "Duplicate widget ID",
        "More than one widget uses the same ID. Widget IDs should be unique within the theme.", lines[1], id);
    }

    for (const inc of includables) {
      const id = attr(inc, "id");
      const line = lineAt(source, source.indexOf("<" + inc.nodeName));
      if (!id) {
        addFinding(findings, "warning", "INCLUDABLE_ID_MISSING", "Includable without an ID",
          "An includable declaration has no id attribute and cannot be reliably targeted by an include call.", line);
        continue;
      }
      if (!includableIds.has(id)) includableIds.set(id, []);
      includableIds.get(id).push({ line, widget: inc.parentElement && localName(inc.parentElement) === "widget" ? attr(inc.parentElement, "id") : null });
    }

    for (const [id, declarations] of includableIds) {
      if (declarations.length > 1) addFinding(findings, "warning", "DUPLICATE_INCLUDABLE_ID", "Repeated includable ID",
        "The same includable ID is declared more than once. Check its containing widgets and intended include scope.", declarations[1].line, id);
    }

    const widgetScopes = new Map();
    for (const widget of widgets) {
      const id = attr(widget, "id");
      if (id) {
        const local = Array.from(widget.getElementsByTagName("*"))
          .filter(node => localName(node) === "includable")
          .map(node => attr(node, "id")).filter(Boolean);
        widgetScopes.set(id, new Set(local));
      }
    }

    for (const call of includeCalls) {
      const name = attr(call, "name");
      const line = lineAt(source, source.indexOf("<" + call.nodeName));
      if (!name) {
        addFinding(findings, "warning", "INCLUDE_NAME_MISSING", "Include call without a name",
          "An include element has no name attribute, so its target cannot be checked.", line);
        continue;
      }
      const parentWidget = call.parentElement && call.parentElement.closest ? call.parentElement.closest("widget") : null;
      const scopeId = parentWidget ? attr(parentWidget, "id") : null;
      const localIds = scopeId ? widgetScopes.get(scopeId) : null;
      const globallyDeclared = includableIds.has(name);
      const locallyDeclared = localIds && localIds.has(name);
      if (!globallyDeclared) {
        addFinding(findings, "warning", "INCLUDE_TARGET_NOT_FOUND", "Include target not found",
          "No includable with this ID was found in the theme. Confirm whether the target is injected or declared through another supported mechanism.", line, name);
      } else if (scopeId && !locallyDeclared) {
        addFinding(findings, "info", "INCLUDE_SCOPE_REVIEW", "Review includable scope",
          "The target exists in the theme, but not inside the current widget. Verify that the include call can resolve it in this widget scope.", line, name);
      }
    }

    const allIdNodes = elements.filter(node => attr(node, "id"));
    for (const node of allIdNodes) {
      if (localName(node) === "widget" || localName(node) === "includable") continue;
      const id = attr(node, "id");
      const line = lineAt(source, source.indexOf("<" + node.nodeName));
      if (!htmlIds.has(id)) htmlIds.set(id, []);
      htmlIds.get(id).push(line);
    }
    for (const [id, lines] of htmlIds) {
      if (lines.length > 1) addFinding(findings, "warning", "DUPLICATE_MARKUP_ID", "Duplicate markup ID",
        "Multiple non-widget elements use the same id attribute. This can make selectors and scripts target the wrong element.", lines[1], id);
    }

    const dataRefs = [];
    const dataPattern = /\bdata:([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)/g;
    let match;
    while ((match = dataPattern.exec(source)) !== null) {
      const parts = match[1].split(".");
      if (parts.length > 1 && !KNOWN_BLOGGER_DATA_ROOTS.has(parts[0])) {
        dataRefs.push({ value: match[0], line: lineAt(source, match.index) });
      }
    }
    const uniqueRefs = new Map();
    for (const ref of dataRefs) {
      const key = ref.value + ":" + ref.line;
      if (!uniqueRefs.has(key)) uniqueRefs.set(key, ref);
    }
    for (const ref of uniqueRefs.values()) {
      addFinding(findings, "info", "DATA_REFERENCE_REVIEW", "Review Blogger data reference",
        "This reference uses a data root not recognized by the analyzer's small common-root list. It may be valid in context; verify it against the widget's available data scope.", ref.line, ref.value);
    }

    const sections = elements.filter(node => localName(node) === "section");
    const bSections = elements.filter(node => localName(node) === "section" && attr(node, "class"));
    if (!widgets.length) addFinding(findings, "warning", "NO_WIDGETS_FOUND", "No Blogger widgets detected",
      "No b:widget elements were found. Confirm this is a complete Blogger theme rather than a partial template fragment.", 1);
    if (!includables.length) addFinding(findings, "info", "NO_INCLUDABLES", "No includable declarations found",
      "No b:includable declarations were detected. This may be intentional for a minimal theme.", 1);
    if (sections.length && !bSections.length) addFinding(findings, "info", "SECTION_CLASS_REVIEW", "Review section classes",
      "Sections were found without class attributes. Check whether these sections are intentionally unstyled or are expected to be targeted by layout rules.", 1);

    const severityOrder = { error: 0, warning: 1, info: 2 };\n    findings.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity] || (a.line || 0) - (b.line || 0));
    return {
      tool: "KERLION Theme Runtime QA",
      version: VERSION,
      analyzedAt: new Date().toISOString(),
      sourceBytes: new TextEncoder().encode(source).length,
      summary: {
        widgets: widgets.length,
        includables: includables.length,
        includeCalls: includeCalls.length,
        findings: findings.length,
        errors: findings.filter(x => x.severity === "error").length,
        warnings: findings.filter(x => x.severity === "warning").length,
        info: findings.filter(x => x.severity === "info").length
      },
      findings
    };
  }

  const api = Object.freeze({ analyze, version: VERSION });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.KerlionThemeQA = api;
})(typeof window !== "undefined" ? window : globalThis);
