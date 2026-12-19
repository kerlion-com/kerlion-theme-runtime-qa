(function () {
  "use strict";

  const OFFICIAL_URL = "https://www.kerlionvip.com/";
  const OFFICIAL_CREDIT = "Designed & developed by KERLION";
  const NOTICE_WAIT_SECONDS = 60;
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

    const continueButton = makeText(
      "button",
      "button button-primary rights-notice-continue",
      "متابعة إلى الأداة (60)",
      { type: "button", disabled: "disabled", "aria-live": "off" }
    );
    continueButton.addEventListener("click", function () {
      if (continueButton.disabled) return;
      overlay.remove();
    });

    dialog.append(heading, message, credit, english, continueButton);
    overlay.appendChild(dialog);
    document.body.appendChild(overlay);

    let secondsRemaining = NOTICE_WAIT_SECONDS;
    const countdownStartedAt = Date.now();
    const countdownId = window.setInterval(function () {
      const elapsedSeconds = Math.floor((Date.now() - countdownStartedAt) / 1000);
      secondsRemaining = Math.max(0, NOTICE_WAIT_SECONDS - elapsedSeconds);

      if (secondsRemaining > 0) {
        continueButton.textContent = "متابعة إلى الأداة (" + secondsRemaining + ")";
        return;
      }

      window.clearInterval(countdownId);
      continueButton.disabled = false;
      continueButton.textContent = "متابعة إلى الأداة";
      continueButton.removeAttribute("aria-live");
    }, 250);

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
