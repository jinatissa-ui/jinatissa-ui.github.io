(function () {
  "use strict";

  function fitPage() {
    if (document.body.classList.contains("mode-large") ||
        document.body.classList.contains("mode-zoom")) {
      document.documentElement.style.overflowY = "auto";
      return;
    }

    var body = document.body;
    var root = document.documentElement;
    body.style.zoom = "1";
    body.style.width = "420px";
    body.style.margin = "0";
    body.style.transform = "none";
    body.style.transformOrigin = "top left";

    var availableWidth = 400;
    var availableHeight = 570;
    var contentWidth = Math.max(body.scrollWidth, root.scrollWidth);
    var contentHeight = Math.max(body.scrollHeight, root.scrollHeight);
    var scale = Math.min(
      1,
      availableWidth / Math.max(contentWidth, 1),
      availableHeight / Math.max(contentHeight, 1)
    );

    if (scale < 0.995) {
      body.style.zoom = String(scale);
    }

    root.style.width = "420px";
    root.style.height = "580px";
    root.style.overflow = "hidden";
  }

  function scheduleFit() {
    requestAnimationFrame(function () {
      setTimeout(fitPage, 30);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scheduleFit);
  } else {
    scheduleFit();
  }

  window.addEventListener("resize", scheduleFit);

  if (window.MutationObserver) {
    var observer = new MutationObserver(scheduleFit);
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true
    });
  }
})();
