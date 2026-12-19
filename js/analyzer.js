(function (root) {
  "use strict";

  const VERSION = "0.5.1";
  const KNOWN_BLOGGER_DATA_ROOTS = new Set([
    "blog", "posts", "post", "page", "pages", "comments", "comment",
    "labels", "label", "search", "view", "widgets", "messages"
  ]);

  function localName(node) {
    return node && (node.localName || node.nodeName || "").split(":").pop();
  }

  // Blogger theme directives belong to the Google Blogger template namespace.
  // Prefix spelling is intentionally ignored; namespace identity is not.
  const BLOGGER_NAMESPACE = "http://www.google.com/2005/gml";
  function isBloggerElement(node, expectedLocalName) {
    if (!node || localName(node) !== expectedLocalName) return false;
    if (node.namespaceURI) return node.namespaceURI === BLOGGER_NAMESPACE;
    // Compatibility for lightweight DOM implementations used by tests.
    return typeof node.nodeName === "string" && node.nodeName.includes(":");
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

  // Tokenize opening tags without mistaking markup-like text inside comments,
  // CDATA blocks, processing instructions, or declarations for real elements.
  function collectStartTags(source) {
    const tags = [];
    let index = 0;
    let line = 1;

    function advance(end) {
      for (; index < end; index += 1) {
        if (source.charCodeAt(index) === 10) line += 1;
      }
    }

    function skipThrough(terminator) {
      const found = source.indexOf(terminator, index + terminator.length);
      advance(found === -1 ? source.length : found + terminator.length);
    }

    while (index < source.length) {
      if (source[index] !== "<") {
        advance(index + 1);
        continue;
      }

      if (source.startsWith("<!--", index)) {
        skipThrough("-->");
        continue;
      }
      if (source.startsWith("<![CDATA[", index)) {
        skipThrough("]]>");
        continue;
      }
      if (source.startsWith("<?", index)) {
        skipThrough("?>");
        continue;
      }

      if (source.startsWith("<!", index)) {
        let cursor = index + 2;
        let quote = null;
        let bracketDepth = 0;
        while (cursor < source.length) {
          const character = source[cursor];
          if (quote) {
            if (character === quote) quote = null;
          } else if (character === '"' || character === "'") {
            quote = character;
          } else if (character === "[") {
            bracketDepth += 1;
          } else if (character === "]" && bracketDepth > 0) {
            bracketDepth -= 1;
          } else if (character === ">" && bracketDepth === 0) {
            cursor += 1;
            break;
          }
          cursor += 1;
        }
        advance(cursor);
        continue;
      }

      if (source.startsWith("</", index)) {
        const end = source.indexOf(">", index + 2);
        advance(end === -1 ? source.length : end + 1);
        continue;
      }

      const start = index;
      const startLine = line;
      let cursor = index + 1;
      while (cursor < source.length && !/[\s/>]/.test(source[cursor])) cursor += 1;
      const name = source.slice(index + 1, cursor);

      if (!name) {
        advance(index + 1);
        continue;
      }

      let quote = null;
      while (cursor < source.length) {
        const character = source[cursor];
        if (quote) {
          if (character === quote) quote = null;
        } else if (character === '"' || character === "'") {
          quote = character;
        } else if (character === ">") {
          cursor += 1;
          break;
        }
        cursor += 1;
      }

      tags.push({ name, index: start, line: startLine });
      advance(cursor);
    }

    return tags;
  }

  function mapElementLocations(source, elements) {
    const tags = collectStartTags(source);
    const locations = new WeakMap();
    let cursor = 0;

    for (const element of elements) {
      const expectedName = element.nodeName;
      while (cursor < tags.length && tags[cursor].name !== expectedName) cursor += 1;
      if (cursor < tags.length) {
        locations.set(element, tags[cursor]);
        cursor += 1;
      }
    }

    return locations;
  }

  function nearestAncestor(node, expectedLocalName) {
    let current = node && node.parentElement;
    while (current) {
      if (isBloggerElement(current, expectedLocalName)) return current;
      current = current.parentElement;
    }
    return null;
  }

  function nearestWidget(node) {
    return nearestAncestor(node, "widget");
  }

  function getOwnedIncludables(widget) {
    const descendants = Array.from(widget.getElementsByTagName("*"));
    return descendants.filter(node =>
      isBloggerElement(node, "includable") && nearestWidget(node) === widget
    );
  }

  function getOwnedWidgets(section) {
    const descendants = Array.from(section.getElementsByTagName("*"));
    return descendants.filter(node =>
      isBloggerElement(node, "widget") && nearestAncestor(node, "section") === section
    );
  }

  function maskXmlComments(source) {
    return source.replace(/<!--[\s\S]*?-->/g, comment =>
      comment.replace(/[^\r\n]/g, " ")
    );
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
    const locations = mapElementLocations(source, elements);
    const sourceLine = node => {
      const location = locations.get(node);
      return location ? location.line : null;
    };
    const widgets = elements.filter(node => isBloggerElement(node, "widget"));
    const includables = elements.filter(node => isBloggerElement(node, "includable"));
    const includeCalls = elements.filter(node => isBloggerElement(node, "include"));
    const widgetIds = new Map();
    const includableIds = new Map();
    const includablesByScope = new Map();
    const widgetScopeIds = new Map();
    const htmlIds = new Map();

    for (const widget of widgets) {
      const id = attr(widget, "id");
      const type = attr(widget, "type");
      const line = sourceLine(widget);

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

      const localIds = new Set();
      for (const child of getOwnedIncludables(widget)) {
        const childId = attr(child, "id");
        if (childId) localIds.add(childId);
      }
      widgetScopeIds.set(widget, localIds);
    }

    for (const [id, lines] of widgetIds) {
      if (lines.length > 1) {
        addFinding(findings, "error", "DUPLICATE_WIDGET_ID", "Duplicate widget ID",
          "More than one widget uses the same ID. Widget IDs should be unique within the theme.", lines[1], id);
      }
    }

    for (const inc of includables) {
      const id = attr(inc, "id");
      const line = sourceLine(inc);
      if (!id) {
        addFinding(findings, "warning", "INCLUDABLE_ID_MISSING", "Includable without an ID",
          "An includable declaration has no id attribute and cannot be reliably targeted by an include call.", line);
        continue;
      }

      if (!includableIds.has(id)) includableIds.set(id, []);
      includableIds.get(id).push({ line, widget: nearestAncestor(inc, "widget") });

      // Includable identifiers are scoped to their widget. Reusing "main" in
      // another widget is normal and must not be reported as a duplicate.
      const scope = nearestAncestor(inc, "widget") || doc.documentElement;
      if (!includablesByScope.has(scope)) includablesByScope.set(scope, new Map());
      const scopedIds = includablesByScope.get(scope);
      if (!scopedIds.has(id)) scopedIds.set(id, []);
      scopedIds.get(id).push(line);
    }

    for (const scopedIds of includablesByScope.values()) {
      for (const [id, lines] of scopedIds) {
        if (lines.length > 1) {
          addFinding(findings, "warning", "DUPLICATE_INCLUDABLE_ID", "Repeated includable ID",
            "The same includable ID is declared more than once inside the same widget scope.", lines[1], id);
        }
      }
    }

    for (const call of includeCalls) {
      const name = attr(call, "name");
      const line = sourceLine(call);
      if (!name) {
        addFinding(findings, "warning", "INCLUDE_NAME_MISSING", "Include call without a name",
          "An include element has no name attribute, so its target cannot be checked.", line);
        continue;
      }

      const ownerWidget = nearestWidget(call);
      const localIds = ownerWidget ? widgetScopeIds.get(ownerWidget) : null;
      const globallyDeclared = includableIds.has(name);
      const locallyDeclared = localIds && localIds.has(name);

      if (!globallyDeclared) {
        addFinding(findings, "warning", "INCLUDE_TARGET_NOT_FOUND", "Include target not found",
          "No includable with this ID was found in the theme. Confirm whether the target is injected or declared through another supported mechanism.", line, name);
      } else if (ownerWidget && !locallyDeclared) {
        addFinding(findings, "info", "INCLUDE_SCOPE_REVIEW", "Review includable scope",
          "The target exists in the theme, but not inside the current widget. Verify that the include call can resolve it in this widget scope.", line, name);
      }
    }

    const allIdNodes = elements.filter(node => attr(node, "id"));
    for (const node of allIdNodes) {
      if (isBloggerElement(node, "widget") || isBloggerElement(node, "includable")) continue;
      const id = attr(node, "id");
      const line = sourceLine(node);
      if (!htmlIds.has(id)) htmlIds.set(id, []);
      htmlIds.get(id).push(line);
    }
    for (const [id, lines] of htmlIds) {
      if (lines.length > 1) {
        addFinding(findings, "warning", "DUPLICATE_MARKUP_ID", "Duplicate markup ID",
          "Multiple non-widget elements use the same id attribute. This can make selectors and scripts target the wrong element.", lines[1], id);
      }
    }

    // Check whether content images provide an alternative text attribute.
    // Empty alt text is valid for decorative images; explicitly hidden/presentational
    // images are also excluded from this review signal.
    const images = elements.filter(node => localName(node) === "img");
    const imagesMissingAlt = images.filter(image => {
      const role = (attr(image, "role") || "").toLowerCase();
      const hidden = (attr(image, "aria-hidden") || "").toLowerCase() === "true";
      return attr(image, "alt") === null && !hidden && role !== "presentation" && role !== "none";
    });

    for (const image of imagesMissingAlt) {
      addFinding(findings, "warning", "IMAGE_ALT_MISSING", "Image missing alt text",
        "This image has no alt attribute. Add a concise text alternative, or use an empty alt attribute when the image is decorative.",
        sourceLine(image), attr(image, "src") || attr(image, "id"));
    }

    // Validate local resource references only. Remote URLs are not fetched;
    // their availability depends on network access and the published page.
    const resourcePattern = /\b(?:href|src|poster)\s*=\s*(["'])(.*?)\1/gi;
    let resourceMatch;
    const resourceSeen = new Map();
    while ((resourceMatch = resourcePattern.exec(maskXmlComments(source))) !== null) {
      const value = resourceMatch[2].trim();
      const line = lineAt(source, resourceMatch.index);
      if (!value || value.startsWith("#") || /^(?:https?:|mailto:|tel:|data:|javascript:|\/\/)/i.test(value)) continue;
      if (value.startsWith("{") || value.startsWith("<") || value.startsWith("$")) continue;
      if (!resourceSeen.has(value)) resourceSeen.set(value, line);
    }
    for (const [value, line] of resourceSeen) {
      addFinding(findings, "info", "LOCAL_RESOURCE_REVIEW", "Review local resource path",
        "This relative resource path cannot be verified without the published Blogger page. Check that the file exists and that Blogger serves it from the expected location.",
        line, value);
    }

    const searchableSource = maskXmlComments(source);
    const dataPattern = /\bdata:([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)/g;
    let match;
    while ((match = dataPattern.exec(searchableSource)) !== null) {
      const parts = match[1].split(".");
      if (parts.length > 1 && !KNOWN_BLOGGER_DATA_ROOTS.has(parts[0])) {
        addFinding(findings, "info", "DATA_REFERENCE_REVIEW", "Review Blogger data reference",
          "This reference uses a data root not recognized by the analyzer's small common-root list. It may be valid in context; verify it against the widget's available data scope.",
          lineAt(source, match.index), match[0]);
      }
    }

    const sections = elements.filter(node => isBloggerElement(node, "section"));
    const sectionsWithoutClass = sections.filter(node => !attr(node, "class"));
    const widgetSectionCounts = new Map();
    const widgetsOutsideSection = widgets.filter(widget => !nearestAncestor(widget, "section"));
    const sectionsWithoutWidgets = sections.filter(section => getOwnedWidgets(section).length === 0);

    for (const widget of widgets) {
      const section = nearestAncestor(widget, "section");
      if (section) widgetSectionCounts.set(section, (widgetSectionCounts.get(section) || 0) + 1);
    }

    for (const widget of widgetsOutsideSection) {
      addFinding(findings, "info", "WIDGET_OUTSIDE_SECTION", "Review widget outside section",
        "This widget is not nested inside a detected b:section. Confirm whether this structure is intentional and supported by the Blogger theme context.",
        sourceLine(widget), attr(widget, "id"));
    }

    for (const section of sectionsWithoutWidgets) {
      addFinding(findings, "info", "EMPTY_SECTION_REVIEW", "Review section without widgets",
        "This section contains no detected b:widget elements. Confirm whether the empty section is intentional.",
        sourceLine(section), attr(section, "id"));
    }
    if (!widgets.length) {
      addFinding(findings, "warning", "NO_WIDGETS_FOUND", "No Blogger widgets detected",
        "No b:widget elements were found. Confirm this is a complete Blogger theme rather than a partial template fragment.", 1);
    }
    if (!includables.length) {
      addFinding(findings, "info", "NO_INCLUDABLES", "No includable declarations found",
        "No b:includable declarations were detected. This may be intentional for a minimal theme.", 1);
    }
    if (sections.length && sectionsWithoutClass.length === sections.length) {
      addFinding(findings, "info", "SECTION_CLASS_REVIEW", "Review section classes",
        "All detected sections are missing class attributes. Check whether this is intentional or whether your styling expects section classes.",
        sourceLine(sectionsWithoutClass[0]));
    }

    const severityOrder = { error: 0, warning: 1, info: 2 };
    findings.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity] || (a.line || 0) - (b.line || 0));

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
        errors: findings.filter(item => item.severity === "error").length,
        warnings: findings.filter(item => item.severity === "warning").length,
        info: findings.filter(item => item.severity === "info").length,
        localResources: resourceSeen.size,
        sections: sections.length,
        widgetsOutsideSections: widgetsOutsideSection.length,
        sectionsWithoutWidgets: sectionsWithoutWidgets.length,
        images: images.length,
        imagesMissingAlt: imagesMissingAlt.length
      },
      findings
    };
  }

  const api = Object.freeze({ analyze, version: VERSION });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.KerlionThemeQA = api;
})(typeof window !== "undefined" ? window : globalThis);
