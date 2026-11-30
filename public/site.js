// Progressive interactive controls: tabs, category filters, FAQ expand/collapse, and lightbox.
(() => {
  const loadFetchPreview = async (el) => {
    if (!el || el.dataset.loaded === "1") return;
    const src = el.dataset.fetchPreview;
    if (!src) return;
    el.dataset.loaded = "1";
    try {
      const response = await fetch(src, { credentials: "omit" });
      if (!response.ok) return;
      const text = await response.text();
      if (!text.trim()) return;
      if (el.dataset.format === "json") {
        try {
          el.textContent = JSON.stringify(JSON.parse(text), null, 2);
        } catch {
          el.textContent = text;
        }
      } else {
        el.textContent = text;
      }
    } catch {
      // Keep the built-in fallback preview snippet when offline or blocked.
    }
  };

  const initTabs = (root) => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const panels = [...root.querySelectorAll('[role="tabpanel"]')];
    if (!tabs.length || !panels.length) return;

    const activate = (tab, moveFocus = false) => {
      const targetId = tab.getAttribute("aria-controls");
      for (const item of tabs) {
        const selected = item === tab;
        item.setAttribute("aria-selected", selected ? "true" : "false");
        item.tabIndex = selected ? 0 : -1;
      }
      for (const panel of panels) {
        const isTarget = panel.id === targetId;
        panel.hidden = !isTarget;
        if (isTarget) {
          for (const preview of panel.querySelectorAll("[data-fetch-preview]")) {
            void loadFetchPreview(preview);
          }
        }
      }
      if (moveFocus) tab.focus();
    };

    for (const tab of tabs) {
      tab.addEventListener("click", () => activate(tab));
      tab.addEventListener("keydown", (event) => {
        const index = tabs.indexOf(tab);
        if (event.key === "ArrowRight") {
          event.preventDefault();
          activate(tabs[(index + 1) % tabs.length], true);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          activate(tabs[(index - 1 + tabs.length) % tabs.length], true);
        } else if (event.key === "Home") {
          event.preventDefault();
          activate(tabs[0], true);
        } else if (event.key === "End") {
          event.preventDefault();
          activate(tabs[tabs.length - 1], true);
        }
      });
    }
  };

  const initFilters = (root) => {
    const buttons = [...root.querySelectorAll("[data-filter]")];
    const items = [...root.querySelectorAll("[data-category]")];
    const countEl = root.querySelector("[data-filter-count]");
    const emptyEl = root.querySelector("[data-filter-empty]");
    if (!buttons.length || !items.length) return;

    const apply = (value) => {
      let visible = 0;
      for (const btn of buttons) {
        btn.setAttribute("aria-pressed", btn.dataset.filter === value ? "true" : "false");
      }
      for (const item of items) {
        const categories = (item.dataset.category || "").split(/\s+/);
        const match = value === "all" || categories.includes(value);
        item.hidden = !match;
        if (match) visible++;
      }
      if (countEl) {
        const tpl = countEl.dataset.template || "{n}";
        countEl.textContent = tpl.replace("{n}", String(visible));
      }
      if (emptyEl) {
        emptyEl.hidden = visible > 0;
      }
    };

    for (const btn of buttons) {
      btn.addEventListener("click", () => apply(btn.dataset.filter || "all"));
    }
  };

  const initFaqToggle = (button) => {
    const container = button.closest("[data-faq-root]") || document;
    const expandLabel = button.dataset.expandLabel || "Expand all";
    const collapseLabel = button.dataset.collapseLabel || "Collapse all";

    const syncLabel = () => {
      const visibleItems = [...container.querySelectorAll("details.faq-item")].filter((el) => !el.hidden);
      const allOpen = visibleItems.length > 0 && visibleItems.every((el) => el.open);
      button.textContent = allOpen ? collapseLabel : expandLabel;
      button.dataset.state = allOpen ? "open" : "closed";
    };

    button.addEventListener("click", () => {
      const visibleItems = [...container.querySelectorAll("details.faq-item")].filter((el) => !el.hidden);
      const shouldOpen = button.dataset.state !== "open";
      for (const item of visibleItems) item.open = shouldOpen;
      syncLabel();
    });

    for (const item of container.querySelectorAll("details.faq-item")) {
      item.addEventListener("toggle", syncLabel);
    }
    syncLabel();
  };

  const initLightbox = () => {
    const triggers = [...document.querySelectorAll("[data-lightbox]")];
    if (!triggers.length || typeof HTMLDialogElement === "undefined") return;

    const dialog = document.createElement("dialog");
    dialog.className = "lightbox-dialog";
    const bar = document.createElement("div");
    bar.className = "lightbox-bar";
    const caption = document.createElement("span");
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "lightbox-close";
    closeBtn.textContent = document.documentElement.lang === "zh-Hans" ? "关闭" : "Close";
    bar.append(caption, closeBtn);

    const body = document.createElement("div");
    body.className = "lightbox-body";
    const img = document.createElement("img");
    body.append(img);
    dialog.append(bar, body);
    document.body.append(dialog);

    closeBtn.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });

    for (const trigger of triggers) {
      trigger.addEventListener("click", (event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const href = trigger.getAttribute("href");
        if (!href) return;
        const innerImg = trigger.querySelector("img");
        img.src = href;
        img.alt = innerImg?.alt || "";
        caption.textContent = trigger.dataset.lightboxTitle || innerImg?.alt || "";
        dialog.showModal();
      });
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    for (const root of document.querySelectorAll("[data-tabs]")) initTabs(root);
    for (const root of document.querySelectorAll("[data-filter-group]")) initFilters(root);
    for (const btn of document.querySelectorAll("[data-faq-toggle]")) initFaqToggle(btn);
    initLightbox();
  });
})();
