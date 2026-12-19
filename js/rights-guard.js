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

  function showNotice() {
    if (noticeShown || hasOfficialCredit()) return;
    noticeShown = true;

    const overlay = document.createElement("div");
    overlay.className = "rights-notice-overlay";
    overlay.setAttribute("role", "presentation");

    const dialog = document.createElement("section");
    dialog.className = "rights-notice";
    dialog.setAttribute("role", "alertdialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "rightsNoticeTitle");
    dialog.setAttribute("aria-describedby", "rightsNoticeMessage");

    const title = document.createElement("h2");
    title.id = "rightsNoticeTitle";
    title.textContent = "KERLION attribution notice";

    const message = document.createElement("p");
    message.id = "rightsNoticeMessage";
    message.textContent = "The KERLION credit or official website link appears to be missing or changed. You may use, host, share, customize, and improve this tool. Please keep the original “Designed & developed by KERLION” credit and https://www.kerlionvip.com/ link visible in the footer.";

    const arabic = document.createElement("p");
    arabic.lang = "ar";
    arabic.dir = "rtl";
    arabic.textContent = "يبدو أن عبارة حقوق KERLION أو رابط الموقع الرسمي قد تم حذفه أو تغييره. يمكنك استخدام الأداة واستضافتها ومشاركتها وتعديل تصميمها وتطويرها. نرجو الحفاظ على عبارة «Designed & developed by KERLION» ورابط https://www.kerlionvip.com/ ظاهرين في تذييل الأداة.";

    const note = document.createElement("small");
    note.textContent = "This is an attribution reminder, not tamper-proof protection. The project remains available under the MIT License.";

    const continueButton = document.createElement("button");
    continueButton.type = "button";
    continueButton.className = "button button-primary";
    continueButton.textContent = "Continue to the tool";
    continueButton.addEventListener("click", function () {
      overlay.remove();
    });

    dialog.append(title, message, arabic, note, continueButton);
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