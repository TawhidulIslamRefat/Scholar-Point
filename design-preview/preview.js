/* Preview-only interactions. No backend calls, no production side effects. */
(() => {
  const stage = document.getElementById("previewStage");
  const app = document.getElementById("app");
  const toast = document.getElementById("toast");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let toastTimer;
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2800);
  }

  /* ---------------------------------------------------------------------
     Mobile navigation
     --------------------------------------------------------------------- */
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");

  function closeMobileMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute("aria-expanded", "false");
    mobileMenu.classList.remove("is-open");
  }

  menuToggle?.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    mobileMenu?.classList.toggle("is-open", !isOpen);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMobileMenu();
  });

  /* ---------------------------------------------------------------------
     Device frame switcher
     --------------------------------------------------------------------- */
  const deviceButtons = Array.from(document.querySelectorAll("[data-device-btn]"));

  deviceButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const device = button.dataset.deviceBtn;
      stage.dataset.device = device;
      deviceButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      closeMobileMenu();
    });
  });

  /* ---------------------------------------------------------------------
     Role state switcher (Guest / Student / Admin)
     --------------------------------------------------------------------- */
  const stateButtons = Array.from(document.querySelectorAll("[data-state-btn]"));

  stateButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const state = button.dataset.stateBtn;
      app.dataset.state = state;
      stateButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      if (state !== "student") closeReviewForm();
    });
  });

  /* ---------------------------------------------------------------------
     Demo links + in-page anchor scrolling
     --------------------------------------------------------------------- */
  document.addEventListener("click", (event) => {
    const mailLink = event.target.closest('a[href^="mailto:"]');
    if (mailLink) {
      event.preventDefault();
      showToast("Preview only — support email: support@scholarpoint.com");
      return;
    }

    const routeLink = event.target.closest("[data-route]");
    if (routeLink) {
      event.preventDefault();
      closeMobileMenu();
      showToast(`Preview only — this link opens ${routeLink.dataset.route} in the live app.`);
      return;
    }

    const anchor = event.target.closest('a[href^="#"]');
    if (anchor) {
      const target = document.querySelector(anchor.getAttribute("href"));
      if (target) {
        event.preventDefault();
        closeMobileMenu();
        target.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }
    }
  });

  /* ---------------------------------------------------------------------
     Active section pill
     --------------------------------------------------------------------- */
  const sectionLinks = Array.from(document.querySelectorAll(".section-link"));
  const sections = sectionLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function updateActiveSection() {
    if (!sections.length) return;

    const activationOffset = 52 + 64 + 84;
    let currentId = sections[0].id;

    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= activationOffset) currentId = section.id;
    });

    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    if (atBottom) currentId = sections[sections.length - 1].id;

    sectionLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === `#${currentId}`);
    });
  }

  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        updateActiveSection();
        ticking = false;
      });
    },
    { passive: true }
  );
  window.addEventListener("resize", updateActiveSection);
  updateActiveSection();

  /* ---------------------------------------------------------------------
     Review form (Student state only)
     --------------------------------------------------------------------- */
  const reviewToggle = document.getElementById("reviewToggle");
  const reviewFormWrap = document.getElementById("reviewFormWrap");
  const reviewForm = document.getElementById("reviewForm");
  const reviewComment = document.getElementById("reviewComment");
  const starInput = document.getElementById("starInput");
  const starLabels = starInput ? Array.from(starInput.querySelectorAll("label")) : [];
  const starCaption = document.getElementById("starCaption");
  const ratingCaptions = { 1: "Poor", 2: "Fair", 3: "Good", 4: "Very good", 5: "Excellent" };
  let currentRating = 5;

  function paintStars(rating) {
    starLabels.forEach((label) => {
      label.classList.toggle("is-on", Number(label.dataset.value) <= rating);
    });
    if (starCaption) starCaption.textContent = ratingCaptions[rating] || "";
  }

  function closeReviewForm() {
    if (!reviewFormWrap || !reviewToggle) return;
    reviewFormWrap.hidden = true;
    reviewToggle.setAttribute("aria-expanded", "false");
  }

  function openReviewForm() {
    if (!reviewFormWrap || !reviewToggle) return;
    reviewFormWrap.hidden = false;
    reviewToggle.setAttribute("aria-expanded", "true");
    paintStars(currentRating);
    reviewComment?.focus({ preventScroll: true });
    reviewFormWrap.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "nearest",
    });
  }

  reviewToggle?.addEventListener("click", () => {
    if (reviewFormWrap.hidden) openReviewForm();
    else closeReviewForm();
  });

  if (starInput) {
    starLabels.forEach((label) => {
      label.addEventListener("mouseenter", () => paintStars(Number(label.dataset.value)));
      label.addEventListener("mouseleave", () => paintStars(currentRating));
    });

    starInput.addEventListener("change", (event) => {
      if (event.target.name !== "rating") return;
      currentRating = Number(event.target.value);
      paintStars(currentRating);
    });

    paintStars(currentRating);
  }

  reviewForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const comment = reviewComment.value.trim();

    if (comment.length < 10) {
      showToast("Please add a short review (at least 10 characters).");
      reviewComment.focus();
      return;
    }

    const rating = Number(new FormData(reviewForm).get("rating")) || 5;
    showToast(`Preview only — ${rating}-star review validated locally. Nothing was submitted.`);

    reviewForm.reset();
    currentRating = 5;
    const fiveStar = starInput?.querySelector('input[value="5"]');
    if (fiveStar) fiveStar.checked = true;
    paintStars(5);
    closeReviewForm();
  });
})();
