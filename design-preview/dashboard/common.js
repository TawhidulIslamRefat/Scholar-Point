/* Shared preview interactions: view switching, mobile drawer, modals, toasts, stars. */
(function () {
  "use strict";

  const viewTitles = {
    overview: "Overview",
    profile: "Profile",
    "add-scholarship": "Add Scholarship",
    "manage-scholarships": "Manage Scholarships",
    "manage-users": "Manage Users",
    "manage-applications": "Manage Applications",
    "all-reviews": "All Reviews",
    "my-applications": "My Applications",
    "my-reviews": "My Reviews",
  };

  const body = document.body;
  const sidebar = document.getElementById("sidebar");
  const scrim = document.getElementById("sidebarScrim");
  const menuBtn = document.getElementById("menuBtn");
  const sidebarClose = document.getElementById("sidebarClose");

  function setSidebar(open) {
    if (!sidebar) return;
    sidebar.classList.toggle("is-open", open);
    if (scrim) scrim.classList.toggle("is-open", open);
    if (menuBtn) menuBtn.setAttribute("aria-expanded", String(open));
    if (open) {
      const focusable = sidebar.querySelector("button, a");
      if (focusable) window.setTimeout(() => focusable.focus(), 80);
    }
  }

  if (menuBtn) menuBtn.addEventListener("click", () => setSidebar(true));
  if (sidebarClose) sidebarClose.addEventListener("click", () => setSidebar(false));
  if (scrim) scrim.addEventListener("click", () => setSidebar(false));

  /* ---------- Toast ---------- */
  let toastTimer;
  const toastEl = document.getElementById("previewToast");
  function toast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove("is-visible"), 2800);
  }

  /* ---------- Modals ---------- */
  function openModal(target) {
    const modal = typeof target === "string" ? document.getElementById(target) : target;
    if (!modal) return;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    body.classList.add("modal-open");
    const focusTarget = modal.querySelector("input, textarea, select, .btn-primary, button");
    if (focusTarget) window.setTimeout(() => focusTarget.focus(), 60);
  }
  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    if (!document.querySelector(".d-modal.is-open")) body.classList.remove("modal-open");
  }
  function closeAllModals() {
    document.querySelectorAll(".d-modal.is-open").forEach(closeModal);
  }

  document.addEventListener("click", (event) => {
    const opener = event.target.closest("[data-modal-target]");
    if (opener) {
      event.preventDefault();
      openModal(opener.getAttribute("data-modal-target"));
      return;
    }
    const closer = event.target.closest("[data-modal-close]");
    if (closer) {
      event.preventDefault();
      const modal = closer.closest(".d-modal") || document.getElementById(closer.getAttribute("data-modal-close"));
      closeModal(modal);
      return;
    }
    if (event.target.classList.contains("d-modal-backdrop")) {
      closeModal(event.target.closest(".d-modal"));
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      const open = document.querySelector(".d-modal.is-open");
      if (open) closeModal(open);
      else setSidebar(false);
    }
  });

  /* ---------- Star pickers ---------- */
  document.querySelectorAll(".review-form-stars").forEach((group) => {
    const buttons = Array.from(group.querySelectorAll("[data-star]"));
    group.addEventListener("click", (event) => {
      const btn = event.target.closest("[data-star]");
      if (!btn) return;
      const value = Number(btn.getAttribute("data-star"));
      group.dataset.rating = String(value);
      buttons.forEach((item) => {
        item.classList.toggle("is-on", Number(item.getAttribute("data-star")) <= value);
        item.setAttribute("aria-pressed", String(Number(item.getAttribute("data-star")) <= value));
      });
      const caption = group.parentElement.querySelector("[data-rating-caption]");
      if (caption) caption.textContent = value + " out of 5";
    });
  });

  /* ---------- View router ---------- */
  function showView(view, options = {}) {
    const panel = document.querySelector('[data-view-panel="' + view + '"]');
    if (!panel) return;
    document.querySelectorAll("[data-view-panel]").forEach((item) => {
      item.classList.toggle("is-active", item === panel);
    });
    document.querySelectorAll(".nav-item[data-view]").forEach((item) => {
      const active = item.getAttribute("data-view") === view;
      item.classList.toggle("is-active", active);
      if (active) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    });
    const crumb = document.getElementById("crumbCurrent");
    if (crumb) crumb.textContent = viewTitles[view] || view;
    const role = body.getAttribute("data-role") || "Dashboard";
    document.title = (viewTitles[view] || "Overview") + " · " + role + " Dashboard Preview | ScholarPoint";
    if (options.updateHash !== false) {
      try { history.replaceState(null, "", "#" + view); } catch { /* file preview */ }
    }
    setSidebar(false);
    if (options.scroll !== false) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    }
  }

  document.addEventListener("click", (event) => {
    const nav = event.target.closest("[data-view]");
    if (nav && nav.classList.contains("nav-item")) {
      event.preventDefault();
      showView(nav.getAttribute("data-view"));
      return;
    }
    const go = event.target.closest("[data-goto]");
    if (go) {
      event.preventDefault();
      showView(go.getAttribute("data-goto"));
    }
  });

  const initial = (location.hash || "").replace("#", "");
  if (initial && document.querySelector('[data-view-panel="' + initial + '"]')) {
    showView(initial, { scroll: false, updateHash: false });
  } else {
    showView("overview", { scroll: false, updateHash: false });
  }

  /* ---------- Demo-only links and actions ---------- */
  document.addEventListener("click", (event) => {
    const item = event.target.closest("[data-toast]");
    if (!item) return;
    const isLink = item.tagName === "A";
    if (isLink) event.preventDefault();
    toast(item.getAttribute("data-toast"));
  });

  window.SPPreview = { toast, openModal, closeModal, closeAllModals, showView, setSidebar };
})();
