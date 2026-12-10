(function () {
  "use strict";

  var VERSION = "2026-12-10-footer-expanded-v1";
  var CSS_SELECTOR = 'link[data-omnicasinon-css="true"]';
  var CSS_HREF = "https://cdn.jsdelivr.net/gh/Narek1990/CSS@main/omnicasinon/omnicasinon.css";

  if (window.__omnicasinoFooterController) {
    window.__omnicasinoFooterController.destroy();
  }

  var existingCss = document.querySelector(CSS_SELECTOR);
  if (existingCss) {
    existingCss.href = CSS_HREF;
  } else if (document.head) {
    document.head.appendChild(
      Object.assign(document.createElement("link"), {
        rel: "stylesheet",
        href: CSS_HREF,
        "data-omnicasinon-css": "true"
      })
    );
  }

  var observer = null;
  var frame = 0;

  function schedule() {
    if (frame) return;

    var run = function () {
      frame = 0;
      expandFooter();
    };

    frame = typeof window.requestAnimationFrame === "function"
      ? window.requestAnimationFrame(run)
      : window.setTimeout(run, 0);
  }

  function expandFooter() {
    var blocks = document.querySelectorAll(
      '[data-footer-block-type="Text"]'
    );

    blocks.forEach(function (block) {
      var buttons = block.querySelectorAll("button[aria-expanded]");

      buttons.forEach(function (button) {
        var label = String(button.textContent || "")
          .replace(/\s+/g, " ")
          .trim()
          .toLowerCase();

        if (label.indexOf("show all") !== -1) {
          button.click();
          return;
        }

        if (label.indexOf("show less") !== -1) {
          button.hidden = true;
          button.setAttribute("aria-hidden", "true");
          button.tabIndex = -1;
          button.style.display = "none";
        }
      });
    });
  }

  function start() {
    expandFooter();

    if (typeof MutationObserver !== "undefined") {
      observer = new MutationObserver(schedule);
      observer.observe(document.documentElement || document, {
        childList: true,
        subtree: true
      });
    }

    document.addEventListener("click", schedule, true);
    window.addEventListener("popstate", schedule);
    window.addEventListener("hashchange", schedule);
    window.addEventListener("youcan:route-change", schedule);
  }

  window.__omnicasinoFooterController = {
    version: VERSION,
    destroy: function () {
      if (observer) observer.disconnect();
      observer = null;

      if (frame) {
        if (typeof window.cancelAnimationFrame === "function") {
          window.cancelAnimationFrame(frame);
        } else {
          window.clearTimeout(frame);
        }
      }

      frame = 0;
      document.removeEventListener("click", schedule, true);
      window.removeEventListener("popstate", schedule);
      window.removeEventListener("hashchange", schedule);
      window.removeEventListener("youcan:route-change", schedule);
      delete window.__omnicasinoFooterController;
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
