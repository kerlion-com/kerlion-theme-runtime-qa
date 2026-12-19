(function () {
  "use strict";

  const OFFICIAL_URL = "https://www.kerlionvip.com/";
  const OFFICIAL_CREDIT = "Designed & developed by KERLION";
  let noticeShown = false;

  function hasOfficialCredit() {
    const link = document.querySelector("footer .footer-credit");
    if (!link) return false;
    return link.getAttribute("href") === OFFICIAL_URL &&
      link.textContent.trim() === OFFICIAL_CREDIT;
  }

  function makeText(tag, className, text, attributes) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    if (attributes) {
      Object.keys(attributes).forEach(function (key) {
        element.setAttribute(key, attributes[key]);
      });
    }
    return element;
  }

  function showNotice() {
    if (noticeShown || hasOfficialCredit()) return;
    noticeShown = true;

    const overlay = makeText("div", "rights-notice-overlay");
    overlay.setAttribute("role", "presentation");

    const dialog = makeText("section", "rights-notice");
    dialog.setAttribute("role", "alertdialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "rightsNoticeTitle");
    dialog.setAttribute("aria-describedby", "rightsNoticeMessage");

    const heading = makeText("div", "rights-notice-heading");
    const mark = makeText("span", "rights-notice-mark", "K", { "aria-hidden": "true" });
    const titleWrap = makeText("div", "rights-notice-title-wrap");
    const title = makeText("h2", "", "تنبيه بخصوص حقوق KERLION", { id: "rightsNoticeTitle", lang: "ar", dir: "rtl" });
    const subtitle = makeText("span", "rights-notice-subtitle", "KERLION ATTRIBUTION REMINDER");
    titleWrap.append(title, subtitle);
    heading.append(mark, titleWrap);

    const message = makeText("p", "rights-notice-intro", "يمكنك استخدام الأداة مجانًا، واستضافتها على مدونتك ومشاركتها مع زوارك، كما يمكنك تعديل تصميمها وتطويرها. نرجو فقط الحفاظ على رابط KERLION الرسمي وعبارة حقوق التصميم والتطوير كما هما في أسفل الأداة.", { id: "rightsNoticeMessage", lang: "ar", dir: "rtl" });

    const credit = makeText("div", "rights-notice-credit");
    const creditLabel = makeText("span", "rights-notice-credit-label", "رابط الموقع وعبارة الحقوق المطلوب الإبقاء عليهما", { lang: "ar", dir: "rtl" });
    const url = makeText("code", "rights-notice-url", OFFICIAL_URL, { dir: "ltr" });
    const attribution = makeText("strong", "rights-notice-attribution", OFFICIAL_CREDIT, { dir: "ltr" });
    credit.append(creditLabel, url, attribution);

    const english = makeText("p", "rights-notice-english", "You are welcome to use, host, share, customize, and improve this tool. Please keep the official KERLION website link and the original design and development credit visible at the bottom of the tool.", { lang: "en", dir: "ltr" });

    const note = makeText("small", "rights-notice-note", "هذا تنبيه توعوي للحفاظ على نسبة العمل إلى مصدره. آلية التحقق ليست حماية مطلقة، ويظل المشروع متاحًا بموجب رخصة MIT.", { lang: "ar", dir: "rtl" });

    const continueButton = makeText("button", "button button-primary rights-notice-continue", "متابعة إلى الأداة", { type: "button" });
    continueButton.addEventListener("click", function () {
      overlay.remove();
    });

    dialog.append(heading, message, credit, english, note, continueButton);
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);
    continueButton.focus();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", showNotice, { once: true });
  } else {
    showNotice();
  }

  const observer = new MutationObserver(function () {
    showNotice();
  });
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["href"],
    characterData: true
  });
})();