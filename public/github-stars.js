// Progressive enhancement: the static repository link works without JavaScript.
(async () => {
  const badge = document.querySelector("[data-github-stars]");
  const label = badge?.querySelector("[data-github-star-count]");
  if (!badge || !label) return;

  const key = "gemini-exporter:github-stars:v1";
  const ttl = 60 * 60 * 1000;
  const isCount = (value) => Number.isSafeInteger(value) && value >= 0;
  const show = (count) => {
    label.textContent = count.toLocaleString("en-US");
    badge.hidden = false;
  };

  try {
    const cached = JSON.parse(window.localStorage.getItem(key));
    const age = Date.now() - cached?.fetchedAt;
    if (isCount(cached?.count) && Number.isFinite(cached.fetchedAt) && age >= 0 && age < ttl) {
      show(cached.count);
      return;
    }
  } catch {
    // Storage may be unavailable. Fetching remains optional.
  }

  try {
    const response = await fetch("https://api.github.com/repos/OTLFrostA/gemini-exporter", {
      credentials: "omit",
      referrerPolicy: "no-referrer",
    });
    if (!response.ok) return;
    const data = await response.json();
    const count = data?.stargazers_count;
    if (!isCount(count)) return;
    show(count);
    try {
      window.localStorage.setItem(key, JSON.stringify({ count, fetchedAt: Date.now() }));
    } catch {
      // A blocked cache must not prevent the public count from being shown.
    }
  } catch {
    // Offline, rate-limited or blocked: keep the original GitHub link.
  }
})();
