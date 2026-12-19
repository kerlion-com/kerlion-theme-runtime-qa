"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const html=fs.readFileSync(path.join(__dirname,"../index.html"),"utf8");
const app=fs.readFileSync(path.join(__dirname,"../js/app.js"),"utf8");
const analyzer=fs.readFileSync(path.join(__dirname,"../js/analyzer.js"),"utf8");
const css=fs.readFileSync(path.join(__dirname,"../styles.css"),"utf8");
assert.match(html,/<input id="fileInput" type="file" accept="\.xml,text\/xml,application\/xml"/);
assert.match(html,/id="xmlInput"/);
assert.match(html,/id="findingList"/);
assert.match(app,/URL\.createObjectURL/);
assert.match(app,/textContent|innerHTML/);
assert.match(app,/escapeHtml/);
assert.match(app,/KerlionThemeQA\.analyze/);
assert.match(analyzer,/5 \* 1024 \* 1024/);
assert.match(css,/@media\(max-width:760px\)/);
assert.match(css,/@media\(max-width:460px\)/);
assert.match(css,/:focus-visible|:focus/);
console.log("PASS UI and responsive smoke checks");

assert.match(html,/id="loadSample"/);
assert.match(app,/SAMPLE_XML/);
assert.match(app,/findingTranslations/);
assert.match(app,/loadSample/);
assert.doesNotMatch(css,/@import\s+url\(['"]https?:/i);
console.log("PASS sample theme, localization, and offline font checks");

assert.match(analyzer,/LOCAL_RESOURCE_REVIEW/);
console.log("PASS local resource diagnostic check");


// Verify the Arabic developer guide is present, discoverable, and included in source packaging.
const guide=fs.readFileSync(path.join(__dirname,"../docs/README.ar.md"),"utf8");
assert.match(html,/KERLION Theme Runtime QA/);
assert.match(guide,/https:\/\/www\.kerlionvip\.com\/2026\/12\/kerlion-blogger-theme-analyzer\.html/);
assert.match(guide,/releases\/latest/);
assert.match(guide,/KERLION Theme Runtime QA/);
const readme=fs.readFileSync(path.join(__dirname,"../README.md"),"utf8");
assert.match(readme,/docs\/README\.ar\.md/);
assert.match(readme,/Read our Arabic developer guide in this repository/);
const workflow=fs.readFileSync(path.join(__dirname,"../.github/workflows/ci.yml"),"utf8");
assert.match(workflow,/assets docs \.github/);
console.log("PASS Arabic developer documentation and source archive checks");

assert.doesNotThrow(()=>new Function(app),"app.js must parse before the browser can bind UI events");
assert.match(html,/<a class="footer-credit" href="https:\/\/www\.kerlionvip\.com\/" target="_blank"/);
assert.match(html,/Designed &amp; developed by KERLION/);
assert.doesNotMatch(html,/All rights reserved|© 2026/);
assert.match(css,/\.cap-grid h3\{grid-column:2;grid-row:1/);
assert.match(css,/\.cap-grid p\{grid-column:2;grid-row:2/);
assert.match(css,/\.footer-credit\{display:inline-flex/);
console.log("PASS application syntax and KERLION footer checks");


// Source context is rendered safely, localized, and has a copy control.
assert.match(app,/renderSourceSnippet/);
assert.match(app,/data-copy-index/);
assert.match(app,/navigator\.clipboard\.writeText/);
assert.match(app,/execCommand\("copy"\)/);
assert.match(app,/state\.source=source/);
assert.match(css,/\.source-snippet/);
assert.match(css,/\.source-line\.is-target/);
assert.match(app,/مقتطف الكود المرتبط/);
assert.match(app,/Related source code/);
assert.match(analyzer,/const VERSION = "0\.7\.0"/);
console.log("PASS source snippets, copy controls, and version checks");

assert.match(html,/<script defer src="js\/rights-guard\.js"><\/script>/);
assert.match(html,/<a class="footer-credit" href="https:\/\/www\.kerlionvip\.com\/" target="_blank"/);
const rightsGuard=fs.readFileSync(path.join(__dirname,"../js/rights-guard.js"),"utf8");
assert.match(rightsGuard,/OFFICIAL_URL = "https:\/\/www\.kerlionvip\.com\//);
assert.match(rightsGuard,/OFFICIAL_CREDIT = "Designed & developed by KERLION"/);
assert.match(rightsGuard,/MutationObserver/);
assert.match(rightsGuard,/آلية التحقق ليست حماية مطلقة/);
assert.match(rightsGuard,/رخصة MIT/);
assert.match(rightsGuard,/يمكنك استخدام الأداة مجانًا/);
assert.match(css,/\.rights-notice-overlay/);
assert.match(css,/\.rights-notice-credit/);
assert.match(css,/\.rights-notice-url/);
assert.match(rightsGuard,/تنبيه بخصوص حقوق KERLION/);
assert.match(rightsGuard,/متابعة إلى الأداة \(60\)/);\nassert.match(rightsGuard,/NOTICE_WAIT_SECONDS = 60/);\nassert.match(rightsGuard,/disabled: "disabled"/);\nassert.match(rightsGuard,/window\.setInterval/);\nassert.match(rightsGuard,/window\.clearInterval/);\nassert.match(rightsGuard,/continueButton\.disabled = false/);\nassert.doesNotMatch(rightsGuard,/هذا تنبيه توعوي للحفاظ على نسبة العمل إلى مصدره/);\nassert.doesNotMatch(rightsGuard,/آلية التحقق ليست حماية مطلقة/);
assert.match(css,/\.rights-notice/);
assert.match(analyzer,/const VERSION = "0\.7\.0"/);
console.log("PASS KERLION attribution reminder and tamper detection checks");
