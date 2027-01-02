/* Moderator preview interactions: queue review, status updates, review moderation. */
(function () {
  "use strict";
  const { toast, openModal, closeModal } = window.SPPreview;

  const APPS = {
    app1: { id: "APP-2041", applicantName: "Nuruzzaman Islam", applicantEmail: "nuruzzaman@scholarpoint.demo", scholarshipName: "Global Excellence Scholarship", universityName: "University of Oxford", universityAddress: "Oxford, United Kingdom", subjectCategory: "Computer Science", applicationFees: 95, paymentStatus: "paid", applicationStatus: "pending", appliedDate: "14 Jan 2026", feedback: "" },
    app2: { id: "APP-2042", applicantName: "Tawhidul Islam Refat", applicantEmail: "refat@scholarpoint.demo", scholarshipName: "MIT Future Engineers", universityName: "MIT", universityAddress: "Cambridge, USA", subjectCategory: "Mechanical Engineering", applicationFees: 100, paymentStatus: "paid", applicationStatus: "pending", appliedDate: "14 Jan 2026", feedback: "" },
    app3: { id: "APP-2043", applicantName: "Amara Mensah", applicantEmail: "amara.mensah@scholarpoint.demo", scholarshipName: "UK Science Fellowship", universityName: "Imperial College London", universityAddress: "London, United Kingdom", subjectCategory: "Biotechnology", applicationFees: 95, paymentStatus: "paid", applicationStatus: "pending", appliedDate: "13 Jan 2026", feedback: "" },
    app4: { id: "APP-2044", applicantName: "Kenji Watanabe", applicantEmail: "kenji.watanabe@scholarpoint.demo", scholarshipName: "Asia Engineering Grant", universityName: "University of Tokyo", universityAddress: "Tokyo, Japan", subjectCategory: "Electrical Engineering", applicationFees: 110, paymentStatus: "unpaid", applicationStatus: "pending", appliedDate: "12 Jan 2026", feedback: "" },
    app5: { id: "APP-2045", applicantName: "Difat Rahman", applicantEmail: "difat@e.com", scholarshipName: "Harvard Merit Award", universityName: "Harvard University", universityAddress: "Cambridge, USA", subjectCategory: "Public Policy", applicationFees: 720, paymentStatus: "paid", applicationStatus: "pending", appliedDate: "11 Jan 2026", feedback: "" },
    app6: { id: "APP-2046", applicantName: "Lina Okafor", applicantEmail: "lina.okafor@scholarpoint.demo", scholarshipName: "Toronto International Grant", universityName: "University of Toronto", universityAddress: "Toronto, Canada", subjectCategory: "Environmental Science", applicationFees: 70, paymentStatus: "paid", applicationStatus: "processing", appliedDate: "12 Jan 2026", feedback: "Transcripts verified. Waiting for the second faculty reference." },
    app7: { id: "APP-2047", applicantName: "Jonas Berg", applicantEmail: "jonas.berg@scholarpoint.demo", scholarshipName: "USA Global Leadership", universityName: "Yale University", universityAddress: "New Haven, USA", subjectCategory: "International Relations", applicationFees: 105, paymentStatus: "paid", applicationStatus: "completed", appliedDate: "09 Jan 2026", feedback: "Strong leadership record and clear study plan. Approved for the next cohort." },
    app8: { id: "APP-2048", applicantName: "Priya Sharma", applicantEmail: "priya.sharma@scholarpoint.demo", scholarshipName: "UK Science Fellowship", universityName: "Imperial College London", universityAddress: "London, United Kingdom", subjectCategory: "Physics", applicationFees: 95, paymentStatus: "unpaid", applicationStatus: "pending", appliedDate: "08 Jan 2026", feedback: "" },
  };

  const STATUS = {
    pending: { label: "Pending", cls: "pill-pending" },
    processing: { label: "Processing", cls: "pill-processing" },
    completed: { label: "Approved", cls: "pill-approved" },
    rejected: { label: "Rejected", cls: "pill-rejected" },
  };

  /* ---------- Filtering helpers ---------- */
  let refreshAppFilter = () => {};
  let refreshReviewFilter = () => {};

  const appSearch = document.getElementById("appSearch");
  const appStatus = document.getElementById("appStatusFilter");
  if (appSearch && appStatus) {
    const applyApps = () => {
      let visible = 0;
      document.querySelectorAll("#appTable tbody tr").forEach((row) => {
        const q = appSearch.value.trim().toLowerCase();
        const hay = row.getAttribute("data-search") || "";
        const match = (!q || hay.includes(q)) && (appStatus.value === "all" || row.getAttribute("data-status") === appStatus.value);
        row.hidden = !match;
        if (match) visible += 1;
      });
      document.getElementById("appEmpty").hidden = visible !== 0;
      document.getElementById("appCount").textContent = "Showing " + visible + " of 40 applications · preview subset";
    };
    appSearch.addEventListener("input", applyApps);
    appStatus.addEventListener("change", applyApps);
    refreshAppFilter = applyApps;
  }

  /* ---------- Application review modal ---------- */
  const appModal = document.getElementById("appModal");
  let currentAppId = null;

  function renderDetail(label, value) {
    return '<div class="detail-block"><p class="detail-block-label">' + label + '</p><p class="detail-block-value">' + value + "</p></div>";
  }

  function openApp(id) {
    const app = APPS[id];
    if (!app) return;
    currentAppId = id;
    document.getElementById("appModalTitle").textContent = app.applicantName;
    document.getElementById("appModalSub").textContent = app.scholarshipName + " · " + app.universityName;
    document.getElementById("appModalDetails").innerHTML = [
      renderDetail("Applicant", app.applicantName),
      renderDetail("Email", app.applicantEmail),
      renderDetail("Scholarship", app.scholarshipName),
      renderDetail("University", app.universityName),
      renderDetail("Subject field", app.subjectCategory),
      renderDetail("Campus location", app.universityAddress),
      renderDetail("Submitted", app.appliedDate),
      renderDetail("Application fee", "$" + app.applicationFees + " · " + (app.paymentStatus === "paid" ? "Paid" : "Unpaid")),
    ].join("");
    document.getElementById("appModalStatus").value = app.applicationStatus;
    document.getElementById("appModalFeedback").value = app.feedback || "";
    document.getElementById("appModalRef").textContent = app.id;
    openModal(appModal);
  }

  document.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-review-app]");
    if (btn) openApp(btn.getAttribute("data-review-app"));
  });

  document.getElementById("saveApplicationBtn")?.addEventListener("click", () => {
    if (!currentAppId) return;
    const app = APPS[currentAppId];
    const status = document.getElementById("appModalStatus").value;
    const feedback = document.getElementById("appModalFeedback").value.trim();
    app.applicationStatus = status;
    app.feedback = feedback;

    const row = document.querySelector('[data-app-row="' + currentAppId + '"]');
    if (row) {
      row.setAttribute("data-status", status);
      const pill = row.querySelector("[data-status-pill]");
      if (pill) {
        pill.className = "pill " + STATUS[status].cls;
        pill.innerHTML = '<span class="pill-dot"></span>' + STATUS[status].label;
      }
    }
    closeModal(appModal);
    refreshAppFilter();
    toast("Preview: " + app.applicantName + " set to “" + STATUS[status].label + "”" + (feedback ? " with feedback saved." : "."));
  });

  /* ---------- All reviews ---------- */
  const reviewSearch = document.getElementById("reviewSearch");
  const reviewChips = document.getElementById("reviewRatingChips");
  const reviewEmpty = document.getElementById("reviewEmpty");
  const reviewCount = document.getElementById("reviewCount");
  let reviewRating = "all";

  function applyReviewFilters() {
    const q = (reviewSearch?.value || "").trim().toLowerCase();
    let visible = 0;
    document.querySelectorAll("#reviewModList [data-review-card]").forEach((card) => {
      const hay = card.getAttribute("data-search") || "";
      const match = (!q || hay.includes(q)) && (reviewRating === "all" || card.getAttribute("data-rating") === reviewRating);
      card.hidden = !match;
      if (match) visible += 1;
    });
    if (reviewEmpty) reviewEmpty.hidden = visible !== 0;
    if (reviewCount) reviewCount.textContent = "Showing " + visible + " of 16 reviews · preview subset";
  }
  if (reviewSearch) reviewSearch.addEventListener("input", applyReviewFilters);
  if (reviewChips) {
    reviewChips.addEventListener("click", (event) => {
      const chip = event.target.closest("[data-review-filter]");
      if (!chip) return;
      reviewRating = chip.getAttribute("data-review-filter");
      reviewChips.querySelectorAll(".chip").forEach((c) => c.classList.toggle("is-active", c === chip));
      applyReviewFilters();
    });
  }
  refreshReviewFilter = applyReviewFilters;

  const deleteReviewModal = document.getElementById("deleteReviewModal");
  let pendingReview = null;
  document.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-delete-review]");
    if (!btn) return;
    pendingReview = btn.closest("[data-review-card]");
    const name = btn.getAttribute("data-delete-review");
    document.getElementById("deleteReviewText").textContent = "Are you sure you want to remove the review by " + name + "? It will disappear from this list and from the public scholarship page.";
    openModal(deleteReviewModal);
  });
  document.getElementById("confirmDeleteReview")?.addEventListener("click", () => {
    if (pendingReview) {
      pendingReview.remove();
      pendingReview = null;
      refreshReviewFilter();
      closeModal(deleteReviewModal);
      toast("Preview: review deleted via DELETE /reviews/:id.");
    }
  });

  /* ---------- Profile ---------- */
  document.getElementById("profileForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("pfName").value.trim() || "Marcus Lee";
    document.querySelectorAll("[data-profile-name]").forEach((el) => { el.textContent = name; });
    if (document.querySelector(".top-user-name")) document.querySelector(".top-user-name").textContent = name.split(" ")[0];
    closeModal(event.target.closest(".d-modal"));
    toast("Profile updated in the preview.");
  });
})();
