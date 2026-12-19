"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const source=fs.readFileSync(require("node:path").join(__dirname,"../js/analyzer.js"),"utf8");
const context={window:{},DOMParser:class{parseFromString(){return documentStub;}},TextEncoder,Date,Map,Set,Array,Error,TypeError,RangeError,WeakMap,RegExp};
let documentStub;
vm.createContext(context);
vm.runInContext(source,context);
const api=context.window.KerlionThemeQA;

const BLOGGER_NAMESPACE="http://www.google.com/2005/gml";
function element(name,attributes={},children=[],namespaceURI=name.startsWith("b:")?BLOGGER_NAMESPACE:null){
  const node={nodeName:name,localName:name.split(":").pop(),namespaceURI,children,parentElement:null,getAttribute(k){return Object.hasOwn(attributes,k)?attributes[k]:null;},getElementsByTagName(tag){const out=[];const walk=n=>n.children.forEach(c=>{if(tag==="*"||c.localName===tag)out.push(c);walk(c);});walk(this);return out;},closest(tag){let n=this.parentElement;while(n){if(n.localName===tag)return n;n=n.parentElement;}return null;}};
  children.forEach(c=>c.parentElement=node);return node;
}
function setDoc(root){documentStub={documentElement:root,getElementsByTagName(tag){if(tag==="parsererror")return [];return [root,...root.getElementsByTagName(tag)];}};}
function test(name,fn){fn();console.log("PASS "+name);}

test("exports v0.6.0 API",()=>{assert.equal(api.version,"0.6.0");assert.equal(typeof api.analyze,"function");});
test("rejects empty source",()=>{assert.throws(()=>api.analyze("  "),/non-empty/);});
test("rejects oversized input",()=>{assert.throws(()=>api.analyze("x".repeat(5*1024*1024+1)),/5 MB/);});
test("valid document summary counts widget declarations",()=>{
 const inc=element("b:includable",{id:"main"});const widget=element("b:widget",{id:"Blog1",type:"Blog"},[inc]);const root=element("html",{},[element("body",{},[widget])]);setDoc(root);
 const r=api.analyze("<html><body><b:widget id=\"Blog1\" type=\"Blog\"><b:includable id=\"main\"/></b:widget></body></html>");
 assert.equal(r.summary.widgets,1);assert.equal(r.summary.includables,1);assert.equal(r.summary.widgetsOutsideSections,1);assert.equal(r.findings.filter(x=>x.code==="WIDGET_OUTSIDE_SECTION").length,1);
});
test("does not assume every template needs includables",()=>{
 const widget=element("b:widget",{id:"Header1",type:"Header"});setDoc(element("html",{},[widget]));
 const r=api.analyze("<html><b:widget id=\"Header1\" type=\"Header\"/></html>");
 assert.ok(r.findings.some(x=>x.code==="NO_INCLUDABLES"&&x.severity==="info"));
});
test("reports duplicate widget identifiers with the second source line",()=>{
 const w1=element("b:widget",{id:"Blog1",type:"Blog"});const w2=element("b:widget",{id:"Blog1",type:"Blog"});setDoc(element("html",{},[w1,w2]));
 const xml="<html>\n  <b:widget id=\"Blog1\" type=\"Blog\" />\n  <b:widget id=\"Blog1\" type=\"Blog\" />\n</html>";
 const r=api.analyze(xml);const finding=r.findings.find(x=>x.code==="DUPLICATE_WIDGET_ID");
 assert.ok(finding);assert.equal(finding.line,3);
});
test("does not flag the same includable ID in different widget scopes",()=>{
 const w1=element("b:widget",{id:"Header1",type:"Header"},[element("b:includable",{id:"main"})]);
 const w2=element("b:widget",{id:"Footer1",type:"Footer"},[element("b:includable",{id:"main"})]);
 setDoc(element("html",{},[w1,w2]));
 const xml="<html><b:widget id=\"Header1\"><b:includable id=\"main\"/></b:widget><b:widget id=\"Footer1\"><b:includable id=\"main\"/></b:widget></html>";
 const r=api.analyze(xml);
 assert.equal(r.findings.filter(x=>x.code==="DUPLICATE_INCLUDABLE_ID").length,0);
});
test("reports repeated includable IDs inside one widget scope",()=>{
 const w=element("b:widget",{id:"Blog1",type:"Blog"},[element("b:includable",{id:"main"}),element("b:includable",{id:"main"})]);
 setDoc(element("html",{},[w]));
 const r=api.analyze("<html><b:widget id=\"Blog1\"><b:includable id=\"main\"/><b:includable id=\"main\"/></b:widget></html>");
 assert.ok(r.findings.some(x=>x.code==="DUPLICATE_INCLUDABLE_ID"));
});
test("reports missing include target",()=>{
 const call=element("b:include",{name:"missing"});const inc=element("b:includable",{id:"main"},[call]);const w=element("b:widget",{id:"Blog1",type:"Blog"},[inc]);setDoc(element("html",{},[w]));
 const r=api.analyze("<html><b:widget id=\"Blog1\"><b:includable id=\"main\"><b:include name=\"missing\"/></b:includable></b:widget></html>");
 assert.ok(r.findings.some(x=>x.code==="INCLUDE_TARGET_NOT_FOUND"));
});
test("reports duplicate non-widget markup IDs",()=>{
 const a=element("div",{id:"content"});const b=element("main",{id:"content"});setDoc(element("html",{},[a,b]));
 const r=api.analyze("<html><div id=\"content\"/><main id=\"content\"/></html>");
 assert.ok(r.findings.some(x=>x.code==="DUPLICATE_MARKUP_ID"));
});
test("does not treat every data root as unknown",()=>{
 setDoc(element("html",{}));
 const r=api.analyze("<html><b:if cond='data:blog.url'><b:eval expr='data:post.title'/></b:if></html>");
 assert.equal(r.findings.filter(x=>x.code==="DATA_REFERENCE_REVIEW").length,0);
});
test("ignores Blogger-like references and fake tags inside XML comments",()=>{
 setDoc(element("html",{}));
 const r=api.analyze("<html>\n<!-- data:fakeRoot.value and <b:widget id='fake'/> -->\n</html>");
 assert.equal(r.findings.filter(x=>x.code==="DATA_REFERENCE_REVIEW").length,0);
 assert.equal(r.summary.widgets,0);
});
test("reports review signal for unknown data root",()=>{
 setDoc(element("html",{}));
 const r=api.analyze("<html><b:eval expr='data:customThing.value'/></html>");
 assert.ok(r.findings.some(x=>x.code==="DATA_REFERENCE_REVIEW"&&x.severity==="info"));
});
test("reports relative resource paths as informational checks",()=>{
 setDoc(element("html",{}));
 const r=api.analyze("<html><head><link href='css/theme.css'/></head><body><img src='images/logo.png'/></body></html>");
 const findings=r.findings.filter(x=>x.code==="LOCAL_RESOURCE_REVIEW");
 assert.equal(findings.length,2);
 assert.equal(JSON.stringify(findings.map(x=>x.evidence)),JSON.stringify(["css/theme.css","images/logo.png"]));
 assert.ok(findings.every(x=>x.severity==="info"));
});
test("does not treat remote URLs or fragment links as local resource paths",()=>{
 setDoc(element("html",{}));
 const r=api.analyze("<html><a href='https://example.com'>x</a><a href='#top'>y</a><img src='//cdn.example.com/a.png'/></html>");
 assert.equal(r.findings.filter(x=>x.code==="LOCAL_RESOURCE_REVIEW").length,0);
});
test("parser errors are surfaced",()=>{
 context.DOMParser=class{parseFromString(){return {getElementsByTagName(){return [{textContent:"XML parsing error line 4: bad token"}]}};}};
 assert.throws(()=>api.analyze("<html>"),e=>e.line===4);
 context.DOMParser=class{parseFromString(){return documentStub;}};
});

test("reports widgets that are outside a section as informational",()=>{
 const widget=element("b:widget",{id:"Blog1",type:"Blog"});
 setDoc(element("html",{},[widget]));
 const r=api.analyze("<html><b:widget id=\"Blog1\" type=\"Blog\"/></html>");
 const finding=r.findings.find(x=>x.code==="WIDGET_OUTSIDE_SECTION");
 assert.ok(finding);
 assert.equal(finding.severity,"info");
 assert.equal(finding.evidence,"Blog1");
 assert.equal(r.summary.widgetsOutsideSections,1);
});
test("reports empty sections without treating nested content as widgets",()=>{
 const section=element("b:section",{id:"sidebar",class:"sidebar"},[element("div",{})]);
 setDoc(element("html",{},[section]));
 const r=api.analyze("<html><b:section id=\"sidebar\" class=\"sidebar\"><div/></b:section></html>");
 const finding=r.findings.find(x=>x.code==="EMPTY_SECTION_REVIEW");
 assert.ok(finding);
 assert.equal(finding.severity,"info");
 assert.equal(finding.evidence,"sidebar");
 assert.equal(r.summary.sectionsWithoutWidgets,1);
});
test("does not report a section containing a nested widget as empty",()=>{
 const widget=element("b:widget",{id:"Blog1",type:"Blog"});
 const section=element("b:section",{id:"main",class:"main"},[widget]);
 setDoc(element("html",{},[section]));
 const r=api.analyze("<html><b:section id=\"main\"><b:widget id=\"Blog1\" type=\"Blog\"/></b:section></html>");
 assert.equal(r.findings.filter(x=>x.code==="EMPTY_SECTION_REVIEW").length,0);
 assert.equal(r.summary.widgetsOutsideSections,0);
});


test("reports images missing alt attributes",()=>{
 const image=element("img",{src:"images/chart.png"});
 setDoc(element("html",{},[image]));
 const r=api.analyze("<html><img src='images/chart.png'/></html>");
 const finding=r.findings.find(x=>x.code==="IMAGE_ALT_MISSING");
 assert.ok(finding);
 assert.equal(finding.severity,"warning");
 assert.equal(finding.evidence,"images/chart.png");
 assert.equal(r.summary.images,1);
 assert.equal(r.summary.imagesMissingAlt,1);
});
test("does not report decorative or explicitly hidden images",()=>{
 const decorative=element("img",{src:"decorative.png",alt:""});
 const hidden=element("img",{src:"hidden.png","aria-hidden":"true"});
 const presentation=element("img",{src:"layout.png",role:"presentation"});
 setDoc(element("html",{},[decorative,hidden,presentation]));
 const r=api.analyze("<html><img src='decorative.png' alt=''/><img src='hidden.png' aria-hidden='true'/><img src='layout.png' role='presentation'/></html>");
 assert.equal(r.findings.filter(x=>x.code==="IMAGE_ALT_MISSING").length,0);
 assert.equal(r.summary.images,3);
 assert.equal(r.summary.imagesMissingAlt,0);
});


test("ignores prefixed elements that use a non-Blogger namespace",()=>{
 const foreignWidget=element("b:widget",{id:"Foreign1",type:"Foreign"},[], "urn:example:foreign");
 setDoc(element("html",{},[foreignWidget]));
 const r=api.analyze("<html><b:widget id='Foreign1' type='Foreign'/></html>");
 assert.equal(r.summary.widgets,0);
});

test("ignores HTML elements that share Blogger directive local names",()=>{
 const htmlWidget=element("widget",{id:"Custom1",type:"Custom"});
 const htmlSection=element("section",{id:"custom",class:"custom"},[htmlWidget]);
 setDoc(element("html",{},[htmlSection]));
 const r=api.analyze("<html><section id='custom'><widget id='Custom1' type='Custom'/></section></html>");
 assert.equal(r.summary.widgets,0);
 assert.equal(r.summary.sections,0);
 assert.ok(r.findings.some(x=>x.code==="NO_WIDGETS_FOUND"));
});

test("uses the nearest widget scope for nested widget includables",()=>{
 const nested=element("b:widget",{id:"Nested1",type:"Nested"},[element("b:includable",{id:"nestedOnly"})]);
 const outerInc=element("b:includable",{id:"outerMain"},[nested]);
 const outer=element("b:widget",{id:"Outer1",type:"Outer"},[outerInc]);
 setDoc(element("html",{},[outer]));
 const r=api.analyze("<html><b:widget id='Outer1'><b:includable id='outerMain'><b:widget id='Nested1'><b:includable id='nestedOnly'/></b:widget></b:includable></b:widget></html>");
 assert.equal(r.findings.filter(x=>x.code==="INCLUDE_SCOPE_REVIEW").length,0);
 // The nested widget's includable must not make its target local to the outer widget.
 const call=element("b:include",{name:"nestedOnly"});
 const nestedCallInc=element("b:includable",{id:"outerMain"},[call]);
 const nestedWidget=element("b:widget",{id:"Outer2",type:"Outer"},[nestedCallInc]);
 const targetWidget=element("b:widget",{id:"Nested2",type:"Nested"},[element("b:includable",{id:"nestedOnly"})]);
 setDoc(element("html",{},[nestedWidget,targetWidget]));
 const scoped=api.analyze("<html><b:widget id='Outer2'><b:includable id='outerMain'><b:include name='nestedOnly'/></b:includable></b:widget><b:widget id='Nested2'><b:includable id='nestedOnly'/></b:widget></html>");
 assert.ok(scoped.findings.some(x=>x.code==="INCLUDE_SCOPE_REVIEW"&&x.evidence==="nestedOnly"));
});

console.log("All analyzer tests passed.");
