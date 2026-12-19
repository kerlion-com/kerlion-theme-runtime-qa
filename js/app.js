(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const state = { report: null, filter: "all", fileName: "", source: "", snippets: [] };
  const translations = {
    en: {
      local:"LOCAL ANALYSIS",eyebrow:"BLOGGER THEME DIAGNOSTICS",title:"Find theme issues before they reach your readers.",
      subtitle:"Analyze a Blogger XML theme locally. Get clear, actionable findings about structure, widgets, includables, references, and common markup risks.",
      step:"ANALYSIS INPUT",inputTitle:"Choose your Blogger theme",dropTitle:"Drop your theme XML file here",dropDesc:"or choose a file from your device",
      browse:"Browse XML file",loadSample:"Load demo theme",localHint:"Your file stays in this browser. It is not uploaded.",orPaste:"OR PASTE XML CONTENT",xmlLabel:"Blogger theme XML",
      xmlPlaceholder:"Paste the complete XML theme here…",noInput:"No theme loaded",analyze:"Analyze theme",report:"ANALYSIS REPORT",reportTitle:"Theme diagnostics",
      exportJson:"Export JSON",exportHtml:"Save report",totalFindings:"TOTAL FINDINGS",allRules:"Across enabled checks",errors:"ERRORS",reviewFirst:"Review these first",
      warnings:"WARNINGS",potentialIssues:"Potential issues",info:"NOTES",observations:"Useful observations",all:"All",
      newAnalysis:"Analyze another theme",whatChecks:"WHAT THIS VERSION CHECKS",checksTitle:"Focused checks, honest results.",capXml:"XML integrity",
      capXmlDesc:"Malformed XML, parser errors, and root element checks.",capWidgets:"Widget structure",capWidgetsDesc:"Widget IDs, types, duplicate IDs, and includable declarations.",
      capRefs:"References",capRefsDesc:"Missing include targets and suspicious Blogger data references.",capMarkup:"Markup signals",
      capMarkupDesc:"Duplicate HTML IDs, structural signals, and missing image alternative text.",
      reportMeta:"{name} · {widgets} widgets · {includables} includables",fileLoaded:"Loaded: {name} · {size} KB",bytes:"{count} characters",invalidFile:"Choose an XML file.",readError:"Could not read this file.",
      empty:"Paste or choose a theme XML file first.",analyzing:"Analyzing…",failed:"Analysis failed: {message}",severityError:"Error",severityWarning:"Warning",severityInfo:"Note",
      noFindings:"No findings were raised by the current checks.",line:"Line {line}",unknownLine:"Line unavailable",codeLabel:"Related source code",copyCode:"Copy code",copied:"Copied",copyFailed:"Copy failed",reportFile:"Blogger theme analysis report",
      saved:"Report saved."
    },
    ar: {
      local:"تحليل محلي",eyebrow:"تشخيص قوالب بلوجر",title:"اكتشف مشكلات القالب قبل أن تصل إلى زوارك.",
      subtitle:"حلّل ملف XML لقالب Blogger محليًا، واحصل على نتائج واضحة حول البنية والويدجت والاستدعاءات ومراجع البيانات ومؤشرات مشاكل الترميز.",
      step:"مدخلات التحليل",inputTitle:"اختر قالب Blogger",dropTitle:"اسحب ملف XML للقالب هنا",dropDesc:"أو اختر الملف من جهازك",
      browse:"اختيار ملف XML",loadSample:"تحميل قالب تجريبي",localHint:"الملف يظل داخل المتصفح ولا يتم رفعه.",orPaste:"أو الصق محتوى XML",xmlLabel:"ملف XML لقالب Blogger",
      xmlPlaceholder:"الصق محتوى القالب كاملًا هنا…",noInput:"لم يتم تحميل قالب",analyze:"تحليل القالب",report:"تقرير التحليل",reportTitle:"تشخيص القالب",
      exportJson:"تصدير JSON",exportHtml:"حفظ التقرير",totalFindings:"إجمالي النتائج",allRules:"وفق الفحوص المتاحة",errors:"أخطاء",reviewFirst:"ابدأ بمراجعتها",
      warnings:"تحذيرات",potentialIssues:"مشكلات محتملة",info:"ملاحظات",observations:"معلومات مفيدة",all:"الكل",
      newAnalysis:"تحليل قالب آخر",whatChecks:"ما الذي يفحصه هذا الإصدار",checksTitle:"فحوص محددة ونتائج واضحة.",capXml:"سلامة XML",
      capXmlDesc:"اكتشاف XML غير السليم وأخطاء المحلل وفحص العنصر الجذر.",capWidgets:"بنية الويدجت",
      capWidgetsDesc:"معرّفات الويدجت وأنواعها وتكرار المعرّفات وتعريفات includable.",capRefs:"المراجع",
      capRefsDesc:"أهداف include غير الموجودة ومراجع بيانات Blogger التي تستحق المراجعة.",capMarkup:"مؤشرات الترميز",
      capMarkupDesc:"تكرار معرّفات HTML ومؤشرات البنية وغياب النص البديل للصور.",
      reportMeta:"{name} · {widgets} ويدجت · {includables} تعريفات includable",fileLoaded:"تم تحميل: {name} · {size} كيلوبايت",bytes:"{count} حرف",invalidFile:"اختر ملف XML.",readError:"تعذرت قراءة الملف.",
      empty:"الصق محتوى القالب أو اختر ملف XML أولًا.",analyzing:"جارٍ التحليل…",failed:"تعذر التحليل: {message}",severityError:"خطأ",severityWarning:"تحذير",severityInfo:"ملاحظة",
      noFindings:"لم ترصد الفحوص الحالية نتائج.",line:"السطر {line}",unknownLine:"السطر غير متاح",codeLabel:"مقتطف الكود المرتبط",copyCode:"نسخ الكود",copied:"تم النسخ",copyFailed:"تعذر النسخ",reportFile:"تقرير تحليل قالب Blogger",
      saved:"تم حفظ التقرير."
    }
  };
  const findingTranslations = {
    ar: {
      WIDGET_ID_MISSING:["ويدجت بدون معرّف","يُفضّل أن يحتوي عنصر Blogger widget على الخاصية id. تحقّق مما إذا كان هذا العنصر مخصصًا أو مقصودًا."],
      WIDGET_TYPE_MISSING:["ويدجت بدون نوع","لا يحتوي العنصر على الخاصية type. راجع توافقه مع تنسيق قالب Blogger المستهدف."],
      DUPLICATE_WIDGET_ID:["معرّف ويدجت مكرر","أكثر من ويدجت يستخدم المعرّف نفسه. يجب أن تكون معرّفات الويدجت فريدة داخل القالب."],
      INCLUDABLE_ID_MISSING:["تعريف includable بدون معرّف","لا يحتوي تعريف includable على id، لذلك لا يمكن استهدافه بشكل موثوق من استدعاء include."],
      DUPLICATE_INCLUDABLE_ID:["معرّف includable مكرر","تم تعريف المعرّف نفسه أكثر من مرة داخل نطاق الويدجت نفسه."],
      INCLUDE_NAME_MISSING:["استدعاء include بدون اسم","لا يحتوي عنصر include على الخاصية name، لذلك يتعذر فحص الهدف."],
      INCLUDE_TARGET_NOT_FOUND:["هدف include غير موجود","لم يتم العثور على تعريف includable بهذا المعرّف داخل القالب. راجع ما إذا كان الهدف يُضاف بطريقة أخرى مدعومة."],
      INCLUDE_SCOPE_REVIEW:["راجع نطاق includable","الهدف موجود في القالب، لكنه غير معرّف داخل الويدجت الحالي. تحقّق من إمكانية الوصول إليه ضمن هذا النطاق."],
      DUPLICATE_MARKUP_ID:["معرّف HTML مكرر","تستخدم عدة عناصر غير تابعة للويدجت قيمة id نفسها، وقد يؤدي ذلك إلى استهداف CSS أو JavaScript للعنصر الخطأ."],
      WIDGET_OUTSIDE_SECTION:["ويدجت خارج قسم","هذا الويدجت غير موجود داخل عنصر b:section تم اكتشافه. تحقّق مما إذا كان هذا التنظيم مقصودًا ومدعومًا في سياق قالب Blogger."],
      EMPTY_SECTION_REVIEW:["قسم بدون ويدجت","هذا القسم لا يحتوي على عناصر b:widget تم اكتشافها. تحقّق مما إذا كان القسم الفارغ مقصودًا."],

      IMAGE_ALT_MISSING:["صورة بدون نص بديل","لا تحتوي هذه الصورة على الخاصية alt. أضف وصفًا نصيًا موجزًا، أو اترك قيمة alt فارغة إذا كانت الصورة للزينة فقط."],
      LOCAL_RESOURCE_REVIEW:["راجع مسار مورد محلي","هذا المسار النسبي لا يمكن التحقق منه دون فتح صفحة Blogger المنشورة. تأكد من وجود الملف ومن طريقة تقديم Blogger له."],
      DATA_REFERENCE_REVIEW:["راجع مرجع بيانات Blogger","يستخدم المرجع جذر بيانات غير موجود في القائمة المحدودة التي يتعرف عليها المحلل. قد يكون صحيحًا في سياقه؛ راجع البيانات المتاحة داخل الويدجت."],
      NO_WIDGETS_FOUND:["لم يتم العثور على ويدجت Blogger","لم يتم اكتشاف عناصر b:widget. تحقّق من أن الملف قالب كامل وليس جزءًا مقتطعًا منه."],
      NO_INCLUDABLES:["لم يتم العثور على تعريفات includable","لم يتم اكتشاف تعريفات b:includable. قد يكون ذلك طبيعيًا في قالب بسيط."],
      SECTION_CLASS_REVIEW:["راجع أصناف الأقسام","كل الأقسام المكتشفة تفتقد الخاصية class. تحقّق مما إذا كان ذلك مقصودًا أو أن التنسيقات تعتمد على أصناف للأقسام."]
    }
  };

  let lang = "en";
  const t = key => translations[lang][key] || key;
  const format = (key, values) => Object.keys(values).reduce((s,k)=>s.replaceAll("{"+k+"}",values[k]),t(key));
  const SAMPLE_XML = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<html xmlns:b="http://www.google.com/2005/gml" lang="en">',
    '  <head><title>Demo Blogger Theme</title></head>',
    '  <body>',
    '    <b:section id="main" class="main-section">',
    '      <b:widget id="Blog1" type="Blog">',
    '        <b:includable id="main">',
    '          <b:include name="missing-example" />',
    '          <b:eval expr="data:customWidget.value" />',
    '        </b:includable>',
    '      </b:widget>',
    '      <b:widget id="Blog1" type="Blog">',
    '        <b:includable id="main">',
    '          <div id="sample-content">Demo content</div>',
    '        </b:includable>',
    '      </b:widget>',
    '    </b:section>',
    '    <div id="sample-content">Repeated ID example</div>',
    '  </body>',
    '</html>'
  ].join("\n");

  function loadSample() {
    $("xmlInput").value=SAMPLE_XML;
    state.fileName="demo-blogger-theme.xml";
    setError("");
    updateInputMeta();
    $("xmlInput").focus();
  }

  function updateInputMeta() {
    const value = $("xmlInput").value;
    $("inputMeta").textContent = state.fileName ? format("fileLoaded",{name:state.fileName,size:(new Blob([value]).size/1024).toFixed(1)}) : (value ? format("bytes",{count:value.length}) : t("noInput"));
    $("analyzeButton").disabled = !value.trim();
  }
  function setError(message) { $("inputError").textContent=message; $("inputError").hidden=!message; }
  async function loadFile(file) {
    if (!file) return;
    if (!/\.xml$/i.test(file.name) && file.type && !/(xml|text\/plain)/i.test(file.type)) {
      setError(t("invalidFile")); return;
    }
    try {
      const text = await file.text();
      $("xmlInput").value = text;
      state.fileName = file.name;
      setError("");
      updateInputMeta();
    } catch (_) { setError(t("readError")); }
  }
  function applyLanguage() {
    document.documentElement.lang=lang;
    document.documentElement.dir=lang==="ar"?"rtl":"ltr";
    document.body.classList.toggle("ar",lang==="ar");
    document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(translations[lang][key])el.textContent=t(key);});
    document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{el.placeholder=t(el.dataset.i18nPlaceholder);});
    $("languageToggle").textContent=lang==="en"?"العربية":"English";
    updateInputMeta();
    if(state.report)renderReport();
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  }
  function getSourceSnippet(line) {
    if (!line || !state.source) return null;
    const lines=state.source.split(/\r\n|\n|\r/);
    const target=Math.min(Math.max(line-1,0),lines.length-1);
    const start=Math.max(0,target-2);
    const end=Math.min(lines.length,target+3);
    return { startLine:start+1, targetLine:target+1, lines:lines.slice(start,end) };
  }
  function renderSourceSnippet(f) {
    const snippet=getSourceSnippet(f.line);
    if (!snippet) return "";
    const index=state.snippets.push(snippet.lines.join("\n"))-1;
    const rows=snippet.lines.map((line,i)=>{
      const number=snippet.startLine+i;
      return '<span class="source-line'+(number===snippet.targetLine?' is-target':'')+'"><span class="source-line-number">'+number+'</span><span class="source-line-code">'+(line?escapeHtml(line):'&nbsp;')+'</span></span>';
    }).join("");
    return '<div class="source-snippet"><div class="source-snippet-head"><span>'+escapeHtml(t("codeLabel"))+'</span><button class="button button-quiet copy-code" type="button" data-copy-index="'+index+'">'+escapeHtml(t("copyCode"))+'</button></div><pre><code>'+rows+'</code></pre></div>';
  }
  async function copySnippet(index, button) {
    const value=state.snippets[index];
    if (typeof value!=="string") return;
    let copied=false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        copied=true;
      } else {
        const field=document.createElement("textarea");
        field.value=value;
        field.setAttribute("readonly","");
        field.style.position="fixed";
        field.style.opacity="0";
        document.body.appendChild(field);
        field.select();
        copied=document.execCommand("copy");
        field.remove();
      }
    } catch (_) { copied=false; }
    button.textContent=t(copied?"copied":"copyFailed");
    window.setTimeout(()=>{ if(button.isConnected) button.textContent=t("copyCode"); },1400);
  }
  function renderReport() {
    const report=state.report;
    $("totalCount").textContent=report.summary.findings;
    $("errorCount").textContent=report.summary.errors;
    $("warningCount").textContent=report.summary.warnings;
    $("infoCount").textContent=report.summary.info;
    $("reportMeta").textContent=format("reportMeta",{name:state.fileName||"Pasted XML",widgets:report.summary.widgets,includables:report.summary.includables});
    const found=report.findings.filter(f=>state.filter==="all"||f.severity===state.filter);
    $("visibleCount").textContent=found.length+" / "+report.findings.length;
    $("filterButtons").querySelectorAll("button").forEach(b=>b.classList.toggle("active",b.dataset.filter===state.filter));
    state.snippets=[];
    if(!found.length){$("findingList").innerHTML='<div class="empty-state">'+escapeHtml(t("noFindings"))+'</div>';return;}
    $("findingList").innerHTML=found.map(f=>{
      const severity=t("severity"+f.severity[0].toUpperCase()+f.severity.slice(1));
      const localized=findingTranslations[lang]&&findingTranslations[lang][f.code];
      const title=localized?localized[0]:f.title;
      const message=localized?localized[1]:f.message;
      return '<article class="finding '+f.severity+'"><span class="finding-mark"></span><div class="finding-content"><div class="finding-top"><h3>'+escapeHtml(title)+'</h3><span class="severity">'+escapeHtml(severity)+'</span><code>'+escapeHtml(f.code)+'</code></div><p>'+escapeHtml(message)+'</p>'+(f.evidence?'<p><code>'+escapeHtml(f.evidence)+'</code></p>':'')+'<div class="location">'+escapeHtml(f.line?format("line",{line:f.line}):t("unknownLine"))+'</div>'+renderSourceSnippet(f)+'</div></article>';
    }).join("");
  }
  function analyze() {
    const source=$("xmlInput").value;
    if(!source.trim()){setError(t("empty"));return;}
    setError("");
    const button=$("analyzeButton");
    button.disabled=true;
    button.querySelector("span").textContent=t("analyzing");
    try {
      state.source=source;
      state.report=window.KerlionThemeQA.analyze(source);
      state.filter="all";
      $("results").hidden=false;
      renderReport();
      $("results").scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
    } catch(error) {
      setError(format("failed",{message:error.message+(error.line?" (line "+error.line+")":"")}));
    } finally {
      button.disabled=!source.trim();
      button.querySelector("span").textContent=t("analyze");
    }
  }
  function download(content,name,type) {
    const url=URL.createObjectURL(new Blob([content],{type}));
    const a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function exportJson(){if(!state.report)return;download(JSON.stringify(state.report,null,2),"kerlion-theme-qa-report.json","application/json;charset=utf-8");}
  function exportHtml(){
    if(!state.report)return;
    const r=state.report;
    const rows=r.findings.map(f=>'<tr><td>'+escapeHtml(f.severity)+'</td><td>'+escapeHtml(f.code)+'</td><td>'+escapeHtml(f.title)+'</td><td>'+escapeHtml(f.message)+'</td><td>'+(f.line||"—")+'</td></tr>').join("");
    const html='<!doctype html><html><head><meta charset="utf-8"><title>KERLION Theme QA Report</title><style>body{font:14px system-ui;max-width:1100px;margin:40px auto;padding:0 20px;color:#182438}table{border-collapse:collapse;width:100%}td,th{padding:9px;border:1px solid #d9e0e9;text-align:left}th{background:#eef3f9}.note{background:#fff8e8;padding:14px;margin:20px 0}</style></head><body><h1>KERLION Theme Runtime QA</h1><p>Generated '+escapeHtml(r.analyzedAt)+' · '+escapeHtml(r.version)+'</p><p>Widgets: '+r.summary.widgets+' · Includables: '+r.summary.includables+' · Findings: '+r.summary.findings+'</p><table><thead><tr><th>Severity</th><th>Code</th><th>Finding</th><th>Details</th><th>Line</th></tr></thead><tbody>'+rows+'</tbody></table></body></html>';
    download(html,"kerlion-theme-qa-report.html","text/html;charset=utf-8");
  }
  function reset(){$("results").hidden=true;$("xmlInput").value="";state.fileName="";state.report=null;state.source="";state.snippets=[];state.filter="all";setError("");updateInputMeta();window.scrollTo({top:0,behavior:"smooth"});}
  $("chooseFile").addEventListener("click",()=> $("fileInput").click());
  $("loadSample").addEventListener("click",loadSample);
  $("fileInput").addEventListener("change",e=>loadFile(e.target.files[0]));
  $("xmlInput").addEventListener("input",()=>{state.fileName="";setError("");updateInputMeta();});
  $("analyzeButton").addEventListener("click",analyze);
  $("languageToggle").addEventListener("click",()=>{lang=lang==="en"?"ar":"en";applyLanguage();});
  $("themeToggle").addEventListener("click",()=>document.body.classList.toggle("light"));
  $("filterButtons").addEventListener("click",e=>{const b=e.target.closest("button[data-filter]");if(!b)return;state.filter=b.dataset.filter;renderReport();});
  $("findingList").addEventListener("click",e=>{const b=e.target.closest("button[data-copy-index]");if(!b)return;copySnippet(Number(b.dataset.copyIndex),b);});
  $("exportJson").addEventListener("click",exportJson);
  $("exportHtml").addEventListener("click",exportHtml);
  $("newAnalysis").addEventListener("click",reset);
  const dz=$("dropzone");
  ["dragenter","dragover"].forEach(type=>dz.addEventListener(type,e=>{e.preventDefault();dz.classList.add("dragover");}));
  ["dragleave","drop"].forEach(type=>dz.addEventListener(type,e=>{e.preventDefault();dz.classList.remove("dragover");}));
  dz.addEventListener("drop",e=>loadFile(e.dataTransfer.files[0]));
  dz.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();$("fileInput").click();}});
  updateInputMeta();
})();