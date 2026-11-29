// Existing URLs are the English edition and negotiate language on first entry.
// Explicit Chinese URLs also work as shareable links without JavaScript.
(() => {
  const url = new URL(location.href);
  const pageLanguage = document.documentElement.lang === "zh-Hans" ? "zh" : "en";
  const requested = url.searchParams.get("lang");
  const key = "otlfrosta.language";
  let preference;
  let stored = false;
  try {
    if (requested === pageLanguage) localStorage.setItem(key, requested);
    preference = localStorage.getItem(key);
    stored = preference === pageLanguage;
  } catch { /* The URL carries manual choices when storage is unavailable. */ }

  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  const supported = languages.map(language => language.toLowerCase().split("-")[0])
    .find(language => language === "zh" || language === "en");
  if (pageLanguage === "en" && requested !== "en" && (preference || supported) === "zh") {
    const alternate = document.querySelector('link[hreflang="zh-Hans"]');
    url.pathname = new URL(alternate.href).pathname;
    location.replace(url);
    return;
  }
  if (requested === pageLanguage && stored) {
    url.searchParams.delete("lang");
    history.replaceState(history.state, "", url);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const link = document.querySelector("[data-locale]");
    const target = new URL(link.href);
    function updateSwitch() {
      target.search = location.search;
      target.searchParams.set("lang", link.dataset.locale);
      target.hash = location.hash;
      link.href = target.href;
    }
    updateSwitch();
    window.addEventListener("hashchange", updateSwitch);

    if (requested === "en" && !stored) {
      for (const anchor of document.querySelectorAll('a[href^="/"]:not([data-locale])')) {
        const next = new URL(anchor.href);
        if (next.origin === location.origin && !next.pathname.includes(".")) {
          next.searchParams.set("lang", "en");
          anchor.href = next.href;
        }
      }
    }
    const header = document.querySelector(".site-header");
    const size = () => document.documentElement.style.setProperty("--header-offset", (header.offsetHeight + 12) + "px");
    size();
    new ResizeObserver(size).observe(header);
  });
})();
