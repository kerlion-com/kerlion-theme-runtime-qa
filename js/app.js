(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const state = { report: null, filter: "all", fileName: "" };
  const translations = {
    en: {
      local:"LOCAL ANALYSIS",eyebrow:"BLOGGER THEME DIAGNOSTICS",title:"Find theme issues before they reach your readers.",
      subtitle:"Analyze a Blogger XML theme locally. Get clear, actionable findings about structure, widgets, includables, references, and common markup risks.",
      step:"ANALYSIS INPUT",inputTitle:"Choose your Blogger theme",dropTitle:"Drop your theme XML file here",dropDesc:"or choose a file from your device",
      browse:"Browse XML file",localHint:"Your file stays in this browser. It is not uploaded.",orPaste:"OR PASTE XML CONTENT",xmlLabel:"Blogger theme XML",
      xmlPlaceholder:"Paste the complete XML theme here…",noInput:"No theme loaded",analyze:"Analyze theme",report:"ANALYSIS REPORT",reportTitle:"Theme diagnostics",
      exportJson:"Export JSON",exportHtml:"Save report",totalFindings:"TOTAL FINDINGS",allRules:"Across enabled checks",errors:"ERRORS",reviewFirst:"Review these first",
      warnings:"WARNINGS",potentialIssues:"Potential issues",info:"NOTES",observations:"Useful observations",all:"All",scopeTitle:"Important scope note",
      scopeText:"This is static XML analysis. It does not execute Blogger's server-side template engine and cannot confirm runtime behavior on a published blog. Findings are diagnostic signals, not a guarantee that a theme is broken.",
      newAnalysis:"Analyze another theme",whatChecks:"WHAT THIS VERSION CHECKS",checksTitle:"Focused checks, honest results.",capXml:"XML integrity",
      capXmlDesc:"Malformed XML, parser errors, and root element checks.",capWidgets:"Widget structure",capWidgetsDesc:"Widget IDs, types, duplicate IDs, and includable declarations.",
      capRefs:"References",capRefsDesc:"Missing include targets and suspicious Blogger data references.",capMarkup:"Markup signals",
      capMarkupDesc:"Duplicate HTML IDs and common structural warning signs.",footer:"Built for Blogger theme developers · MIT License",
      fileLoaded:"Loaded: {name} · {size} KB",bytes:"{count} characters",invalidFile:"Choose an XML file.",readError:"Could not read this file.",
      empty:"Paste or choose a theme XML file first.",analyzing:"Analyzing…",failed:"Analysis failed: {message}",severityError:"Error",severityWarning:"Warning",severityInfo:"Note",
      noFindings:"No findings were raised by the current checks.",line:"Line {line}",unknownLine:"Line unavailable",reportFile:"Blogger theme analysis report",
      saved:"Report saved.",scopeWarning:"Static analysis only"
    },
    ar: {
      local:"تحليل محلي",eyebrow:"تشخيص قوالب بلوجر",title:"اكتشف مشكلات القالب قبل أن تصل إلى زوارك.",
      subtitle:"حلّل ملف XML لقالب Blogger محليًا، واحصل على نتائج واضحة حول البنية والويدجت والاستدعاءات ومراجع البيانات ومؤشرات مشاكل الترميز.",
      step:"مدخلات التحليل",inputTitle:"اختر قالب Blogger",dropTitle:"اسحب ملف XML للقالب هنا",dropDesc:"أو اختر الملف من جهازك",
      browse:"اختيار ملف XML",localHint:"الملف يظل داخل المتصفح ولا يتم رفعه.",orPaste:"أو الصق محتوى XML",xmlLabel:"ملف XML لقالب Blogger",
      xmlPlaceholder:"الصق محتوى القالب كاملًا هنا…",noInput:"لم يتم تحميل قالب",analyze:"تحليل القالب",report:"تقرير التحليل",reportTitle:"تشخيص القالب",
      exportJson:"تصدير JSON",exportHtml:"حفظ التقرير",totalFindings:"إجمالي النتائج",allRules:"وفق الفحوص المتاحة",errors:"أخطاء",reviewFirst:"ابدأ بمراجعتها",
      warnings:"تحذيرات",potentialIssues:"مشكلات محتملة",info:"ملاحظات",observations:"معلومات مفيدة",all:"الكل",scopeTitle:"ملاحظة مهمة حول نطاق الفحص",
      scopeText:"هذا تحليل ثابت لملف XML. لا يشغّل محرك قوالب Blogger على الخادم، ولا يستطيع تأكيد سلوك القالب الفعلي على مدونة منشورة. النتائج مؤشرات تشخيصية وليست دليلًا قاطعًا على وجود عطل.",
      newAnalysis:"تحليل قالب آخر",whatChecks:"ما الذي يفحصه هذا الإصدار",checksTitle:"فحوص محددة ونتائج واضحة.",capXml:"سلامة XML",
      capXmlDesc:"اكتشاف XML غير السليم وأخطاء المحلل وفحص العنصر الجذر.",capWidgets:"بنية الويدجت",
      capWidgetsDesc:"معرّفات الويدجت وأنواعها وتكرار المعرّفات وتعريفات includable.",capRefs:"المراجع",
      capRefsDesc:"أهداف include غير الموجودة ومراجع بيانات Blogger التي تستحق المراجعة.",capMarkup:"مؤشرات الترميز",
      capMarkupDesc:"تكرار معرّفات HTML وبعض إشارات مشاكل البنية.",footer:"صُممت لمطوري قوالب Blogger · رخصة MIT",
      fileLoaded:"تم تحميل: {name} · {size} كيلوبايت",bytes:"{count} حرف",invalidFile:"اختر ملف XML.",readError:"تعذرت قراءة الملف.",
      empty:"الصق محتوى القالب أو اختر ملف XML أولًا.",analyzing:"جارٍ التحليل…",failed:"تعذر التحليل: {message}",severityError:"خطأ",severityWarning:"تحذير",severityInfo:"ملاحظة",
      noFindings:"لم ترصد الفحوص الحالية نتائج.",line:"السطر {line}",unknownLine:"السطر غير متاح",reportFile:"تقرير تحليل قالب Blogger",
      saved:"تم حفظ التقرير.",scopeWarning:"تحليل ثابت فقط"
    }
  };
  let lang = "en";
  const t = key => translations[lang][key] || key;
  const format = (key, values) => Object.keys(values).reduce((s,k)=>s.replaceAll("{"+k+"}",values[k]),t(key));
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
  function renderReport() {
    const report=state.report;
    $("totalCount").textContent=report.summary.findings;
    $("errorCount").textContent=report.summary.errors;
    $("warningCount").textContent=report.summary.warnings;
    $("infoCount").textContent=report.summary.info;
    $("reportMeta").textContent=(state.fileName||"Pasted XML")+" · "+report.summary.widgets+" widgets · "+report.summary.includables+" includables";
    const found=report.findings.filter(f=>state.filter==="all"||f.severity===state.filter);
    $("visibleCount").textContent=found.length+" / "+report.findings.length;
    $("filterButtons").querySelectorAll("button").forEach(b=>b.classList.toggle("active",b.dataset.filter===state.filter));
    if(!found.length){$("findingList").innerHTML='<div class="empty-state">'+escapeHtml(t("noFindings"))+'</div>';return;}
    $("findingList").innerHTML=found.map(f=>{
      const severity=t("severity"+f.severity[0].toUpperCase()+f.severity.slice(1));
      return '<article class="finding '+f.severity+'"><span class="finding-mark"></span><div class="finding-content"><div class="finding-top"><h3>'+escapeHtml(f.title)+'</h3><span class="severity">'+escapeHtml(severity)+'</span><code>'+escapeHtml(f.code)+'</code></div><p>'+escapeHtml(f.message)+'</p>'+(f.evidence?'<p><code>'+escapeHtml(f.evidence)+'</code></p>':'')+'<div class="location">'+escapeHtml(f.line?format("line",{line:f.line}):t("unknownLine"))+'</div></div></article>';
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
    const html='<!doctype html><html><head><meta charset="utf-8"><title>KERLION Theme QA Report</title><style>body{font:14px system-ui;max-width:1100px;margin:40px auto;padding:0 20px;color:#182438}table{border-collapse:collapse;width:100%}td,th{padding:9px;border:1px solid #d9e0e9;text-align:left}th{background:#eef3f9}.note{background:#fff8e8;padding:14px;margin:20px 0}</style></head><body><h1>KERLION Theme Runtime QA</h1><p>Generated '+escapeHtml(r.analyzedAt)+' · '+escapeHtml(r.version)+'</p><p>Widgets: '+r.summary.widgets+' · Includables: '+r.summary.includables+' · Findings: '+r.summary.findings+'</p><div class="note">Static XML analysis only. This report does not execute Blogger server-side templates or prove runtime behavior.</div><table><thead><tr><th>Severity</th><th>Code</th><th>Finding</th><th>Details</th><th>Line</th></tr></thead><tbody>'+rows+'</tbody></table></body></html>';
    download(html,"kerlion-theme-qa-report.html","text/html;charset=utf-8");
  }
  function reset(){$("results").hidden=true;$("xmlInput").value="";state.fileName="";state.report=null;state.filter="all";setError("");updateInputMeta();window.scrollTo({top:0,behavior:"smooth"});}
  $("chooseFile").addEventListener("click",()=> $("fileInput").click());
  $("fileInput").addEventListener("change",e=>loadFile(e.target.files[0]));
  $("xmlInput").addEventListener("input",()=>{state.fileName="";setError("");updateInputMeta();});
  $("analyzeButton").addEventListener("click",analyze);
  $("languageToggle").addEventListener("click",()=>{lang=lang==="en"?"ar":"en";applyLanguage();});
  $("themeToggle").addEventListener("click",()=>document.body.classList.toggle("light"));
  $("filterButtons").addEventListener("click",e=>{const b=e.target.closest("button[data-filter]");if(!b)return;state.filter=b.dataset.filter;renderReport();});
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