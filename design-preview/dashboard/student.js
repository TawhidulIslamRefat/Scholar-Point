/* Student preview interactions: applications, payments, reviews, profile. */
(function () {
  "use strict";
  const { toast, openModal, closeModal } = window.SPPreview;

  const APPS = {
    "app-s1": { id: "APP-3011", scholarshipName: "Global Excellence Scholarship", universityName: "University of Oxford", universityAddress: "Oxford, United Kingdom", subjectCategory: "Computer Science", applicationFees: 95, paymentStatus: "paid", applicationStatus: "pending", appliedDate: "14 Jan 2026", feedback: "" },
    "app-s2": { id: "APP-3012", scholarshipName: "Toronto International Grant", universityName: "University of Toronto", universityAddress: "Toronto, Canada", subjectCategory: "Environmental Science", applicationFees: 70, paymentStatus: "unpaid", applicationStatus: "pending", appliedDate: "12 Jan 2026", feedback: "" },
    "app-s4": { id: "APP-3014", scholarshipName: "UK Science Fellowship", universityName: "Imperial College London", universityAddress: "London, United Kingdom", subjectCategory: "Biotechnology", applicationFees: 95, paymentStatus: "paid", applicationStatus: "processing", appliedDate: "08 Jan 2026", feedback: "Documents verified. Faculty interview scheduled." },
    "app-s3": { id: "APP-3013", scholarshipName: "MIT Future Engineers", universityName: "MIT", universityAddress: "Cambridge, USA", subjectCategory: "Mechanical Engineering", applicationFees: 100, paymentStatus: "paid", applicationStatus: "completed", appliedDate: "05 Jan 2026", feedback: "Strong technical portfolio and clear research goals. Approved for the next cohort." },
  };

  const REVIEWS = {
    rev1: { id: "rev_8f21ac", scholarshipName: "Asia Engineering Grant", universityName: "University of Tokyo · Japan", rating: 5, date: "23 Dec 2025", comment: "Fully funded and very well structured. The eligibility criteria, required documents, and deadline were all easy to find on the scholarship details page. I would recommend it to any engineering student." },
    rev2: { id: "rev_4b90de", scholarshipName: "Global Excellence Scholarship", universityName: "University of Oxford · United Kingdom", rating: 5, date: "23 Dec 2025", comment: "The selection focuses on academic excellence, leadership qualities, and a clear vision for the future career. The application guidance on ScholarPoint was concise and genuinely useful." },
    rev3: { id: "rev_62c7f0", scholarshipName: "Harvard Merit Award", universityName: "Harvard University · United States", rating: 4, date: "23 Dec 2025", comment: "This scholarship provides partial financial support to help reduce the overall cost of attendance. The details page clearly separates tuition from the application and service fees." },
  };

  const STATUS = {
    pending: { label: "Pending", cls: "pill-pending" },
    processing: { label: "Processing", cls: "pill-processing" },
    completed: { label: "Approved", cls: "pill-approved" },
    rejected: { label: "Rejected", cls: "pill-rejected" },
  };

  const esc = (value) => String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const activeApps = () => Object.entries(APPS).filter(([, app]) => !app.deleted);
  const activeReviews = () => Object.entries(REVIEWS);

  /* ---------- Stars ---------- */
  function starsMarkup(rating, small) {
    let html = '<span class="stars' + (small ? " stars-sm" : "") + '" data-review-stars aria-label="' + rating + ' out of 5">';
    for (let i = 1; i <= 5; i += 1) html += '<svg class="icon' + (i <= rating ? " is-on" : "") + '"><use href="#i-star"></use></svg>';
    return html + "</span>";
  }

  function setStars(container, value, captionEl) {
    if (!container) return;
    container.dataset.rating = String(value);
    container.querySelectorAll("[data-star]").forEach((btn) => {
      const on = Number(btn.getAttribute("data-star")) <= value;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-pressed", String(on));
    });
    if (captionEl) captionEl.textContent = value + " out of 5";
  }

  ["writeReviewModal", "editReviewModal"].forEach((modalId) => {
    const modal = document.getElementById(modalId);
    const group = modal?.querySelector(".review-form-stars");
    group?.addEventListener("click", (event) => {
      if (!event.target.closest("[data-star]")) return;
      const value = Number(group.dataset.rating || 5);
      const caption = modalId === "writeReviewModal" ? modal.querySelector("[data-rating-caption]") : document.getElementById("editReviewRatingCaption");
      setStars(group, value, caption);
    });
  });

  /* ---------- Sync UI ---------- */
  function refreshStats() {
    const apps = activeApps().map(([, app]) => app);
    const total = apps.length;
    const pending = apps.filter((a) => a.applicationStatus === "pending").length;
    const processing = apps.filter((a) => a.applicationStatus === "processing").length;
    const approved = apps.filter((a) => a.applicationStatus === "completed").length;
    const paid = apps.filter((a) => a.paymentStatus === "paid").length;

    document.querySelectorAll("[data-stat='total']").forEach((el) => { el.textContent = total; });
    document.querySelectorAll("[data-stat='pending']").forEach((el) => { el.textContent = pending; });
    document.querySelectorAll("[data-stat='approved']").forEach((el) => { el.textContent = approved; });
    document.querySelectorAll("[data-stat='paid']").forEach((el) => { el.textContent = paid; });

    const appBadge = document.querySelector("[data-app-nav-badge]");
    if (appBadge) { appBadge.textContent = total; appBadge.setAttribute("aria-label", total + " applications"); }

    const unpaidPending = apps.filter((a) => a.applicationStatus === "pending" && a.paymentStatus !== "paid");
    const callout = document.getElementById("unpaidCallout");
    if (callout) callout.hidden = unpaidPending.length === 0;
    const pendingSub = document.querySelector('[data-stat-sub="pending"]');
    if (pendingSub) pendingSub.textContent = unpaidPending.length ? "One still needs a fee payment" : "Waiting for moderator review";
    const paidSub = document.querySelector('[data-stat-sub="paid"]');
    if (paidSub) paidSub.textContent = "Payments confirmed for " + paid + " of " + total + " applications";

    const donut = document.querySelector(".student-status-card .donut");
    const center = document.querySelector(".student-status-card .donut-center strong");
    if (center) center.textContent = total;
    if (donut && total > 0) {
      const pPend = (pending / total) * 100;
      const pProc = (processing / total) * 100;
      const pApp = (approved / total) * 100;
      const rejected = total - pending - processing - approved;
      const pRej = (rejected / total) * 100;
      const segs = [
        ["#f5b301", pPend],
        ["#2563eb", pProc],
        ["#16a34a", pApp],
        ["#dc2626", pRej],
      ];
      let acc = 0;
      const parts = segs.filter(([, pct]) => pct > 0).map(([color, pct]) => {
        const start = acc;
        acc += pct;
        return color + " " + start.toFixed(2) + "% " + acc.toFixed(2) + "%";
      });
      donut.style.setProperty("--segments", parts.join(", "));
      donut.setAttribute("aria-label", pending + " pending, " + processing + " processing, " + approved + " approved" + (rejected ? ", " + rejected + " rejected" : "") + ".");
      const rows = document.querySelectorAll(".student-status-card .legend-row");
      const values = [pending, processing, approved];
      rows.forEach((row, index) => {
        if (values[index] === undefined) return;
        row.querySelector(".legend-value").textContent = values[index];
        row.querySelector(".legend-pct").textContent = Math.round((values[index] / total) * 100) + "%";
      });
    }
  }

  function syncAppUI(id) {
    const app = APPS[id];
    if (!app || app.deleted) return;
    const row = document.querySelector('[data-student-app="' + id + '"]');
    if (row) {
      row.setAttribute("data-status", app.applicationStatus);
      const pill = row.querySelector("[data-status-pill]");
      if (pill) {
        pill.className = "pill " + STATUS[app.applicationStatus].cls;
        pill.innerHTML = '<span class="pill-dot"></span>' + STATUS[app.applicationStatus].label;
      }
      const subject = row.querySelector("[data-app-subject]");
      if (subject) subject.textContent = app.subjectCategory;
      const payLabel = row.querySelector("[data-payment-label]");
      if (payLabel) {
        if (app.paymentStatus === "paid") {
          payLabel.textContent = "Payment confirmed";
          payLabel.style.color = "";
          payLabel.style.fontWeight = "";
        } else {
          payLabel.textContent = "Awaiting fees";
          payLabel.style.color = "#b45309";
          payLabel.style.fontWeight = "500";
        }
      }
    }
    const overviewRow = document.querySelector('.app-row[data-open-app="' + id + '"]');
    if (overviewRow) {
      const pill = overviewRow.querySelector(".pill");
      if (pill) {
        pill.className = "pill " + STATUS[app.applicationStatus].cls;
        pill.innerHTML = '<span class="pill-dot"></span>' + STATUS[app.applicationStatus].label;
      }
      const feeSub = overviewRow.querySelector(".app-row-fee span");
      if (feeSub) {
        feeSub.textContent = app.paymentStatus === "paid" ? "Payment confirmed" : "Awaiting fee";
        feeSub.classList.toggle("is-unpaid", app.paymentStatus !== "paid");
      }
      const sub = overviewRow.querySelector(".app-row-main .cell-sub");
      if (sub) sub.textContent = app.universityName + " · " + app.subjectCategory;
    }
  }

  /* ---------- My Applications filtering ---------- */
  const studentAppSearch = document.getElementById("studentAppSearch");
  const studentAppStatus = document.getElementById("studentAppStatus");
  function applyAppFilters() {
    const q = (studentAppSearch?.value || "").trim().toLowerCase();
    let visible = 0;
    document.querySelectorAll("#studentAppTable tbody tr").forEach((row) => {
      const hay = row.getAttribute("data-search") || "";
      const match = (!q || hay.includes(q)) && (studentAppStatus.value === "all" || row.getAttribute("data-status") === studentAppStatus.value);
      row.hidden = !match;
      if (match) visible += 1;
    });
    const empty = document.getElementById("studentAppEmpty");
    if (empty) empty.hidden = visible !== 0;
    const count = document.getElementById("studentAppCount");
    if (count) count.textContent = "Showing " + visible + " of " + activeApps().length + " applications";
  }
  studentAppSearch?.addEventListener("input", applyAppFilters);
  studentAppStatus?.addEventListener("change", applyAppFilters);

  /* ---------- Application details ---------- */
  const detailsModal = document.getElementById("appDetailsModal");
  function detail(label, value) {
    return '<div class="detail-block"><p class="detail-block-label">' + label + '</p><p class="detail-block-value">' + value + "</p></div>";
  }
  function openDetails(id) {
    const app = APPS[id];
    if (!app || app.deleted) return;
    document.getElementById("appDetailsTitle").textContent = "Application overview";
    document.getElementById("appDetailsRef").textContent = "Ref ID: " + app.id + " · " + app.scholarshipName;
    document.getElementById("appDetailsBody").innerHTML = [
      detail("University name", esc(app.universityName)),
      detail("Scholarship program", esc(app.scholarshipName)),
      detail("Subject field", esc(app.subjectCategory)),
      detail("Campus location", esc(app.universityAddress)),
      detail("Submission date", esc(app.appliedDate)),
      detail("Application fees", "$" + app.applicationFees),
      detail("Payment status", app.paymentStatus === "paid" ? "Paid" : "Unpaid"),
      detail("Application status", STATUS[app.applicationStatus].label),
    ].join("");
    document.getElementById("appDetailsFeedback").textContent = app.feedback ? '"' + app.feedback + '"' : "No administrative notes yet. Status will be updated as review progresses.";
    const footer = detailsModal.querySelector(".modal-foot");
    const doneBtn = document.getElementById("appDetailsDoneBtn");
    const oldExtra = footer.querySelector(".js-details-extra");
    if (oldExtra) oldExtra.remove();
    if (doneBtn) doneBtn.className = "btn btn-primary btn-block";
    const hasExtra = app.paymentStatus !== "paid" || app.applicationStatus === "pending" || app.applicationStatus === "completed";
    if (doneBtn && hasExtra) doneBtn.className = "btn btn-secondary btn-block";
    if (app.paymentStatus !== "paid") {
      const payBtn = document.createElement("button");
      payBtn.type = "button";
      payBtn.className = "btn btn-primary btn-block js-details-extra";
      payBtn.innerHTML = '<svg class="icon"><use href="#i-card"></use></svg>Pay $' + app.applicationFees + " now";
      payBtn.addEventListener("click", () => {
        closeModal(detailsModal);
        openPayment(id);
      });
      footer.insertBefore(payBtn, footer.firstChild);
    } else if (app.applicationStatus === "pending") {
      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn btn-primary btn-block js-details-extra";
      editBtn.innerHTML = '<svg class="icon"><use href="#i-edit"></use></svg>Edit application';
      editBtn.addEventListener("click", () => {
        closeModal(detailsModal);
        openEditApp(id);
      });
      footer.insertBefore(editBtn, footer.firstChild);
    } else if (app.applicationStatus === "completed") {
      const reviewBtn = document.createElement("button");
      reviewBtn.type = "button";
      reviewBtn.className = "btn btn-primary btn-block js-details-extra";
      reviewBtn.innerHTML = '<svg class="icon"><use href="#i-star"></use></svg>Write a review';
      reviewBtn.addEventListener("click", () => {
        closeModal(detailsModal);
        openWriteReview(id);
      });
      footer.insertBefore(reviewBtn, footer.firstChild);
    }
    openModal(detailsModal);
  }

  /* ---------- Edit application ---------- */
  const editAppModal = document.getElementById("editAppModal");
  let editAppId = null;
  function openEditApp(id) {
    const app = APPS[id];
    if (!app) return;
    editAppId = id;
    document.getElementById("editAppTitle").textContent = "Edit application details";
    document.getElementById("editAppSub").textContent = app.scholarshipName + " · " + app.universityName;
    document.getElementById("editSubject").value = app.subjectCategory;
    openModal(editAppModal);
  }
  document.getElementById("saveEditAppBtn")?.addEventListener("click", () => {
    if (!editAppId) return;
    const value = document.getElementById("editSubject").value.trim();
    if (!value) { toast("Please enter a subject field."); return; }
    const app = APPS[editAppId];
    app.subjectCategory = value;
    const row = document.querySelector('[data-student-app="' + editAppId + '"]');
    if (row) row.setAttribute("data-search", (row.getAttribute("data-search") || "") + " " + value.toLowerCase());
    syncAppUI(editAppId);
    closeModal(editAppModal);
    applyAppFilters();
    toast("Preview: application updated via PATCH /applications/:id.");
  });

  /* ---------- Payment ---------- */
  const paymentModal = document.getElementById("paymentModal");
  let payAppId = null;
  function openPayment(id) {
    const app = APPS[id];
    if (!app || app.paymentStatus === "paid") return;
    payAppId = id;
    document.getElementById("payScholarship").textContent = app.scholarshipName;
    document.getElementById("payUniversity").textContent = app.universityName;
    document.getElementById("payAmount").textContent = "$" + app.applicationFees;
    openModal(paymentModal);
  }
  document.getElementById("continueToCheckoutBtn")?.addEventListener("click", () => {
    if (!payAppId) return;
    const app = APPS[payAppId];
    app.paymentStatus = "paid";
    const row = document.querySelector('[data-student-app="' + payAppId + '"]');
    row?.querySelector("[data-pay-app]")?.remove();
    syncAppUI(payAppId);
    refreshStats();
    applyAppFilters();
    closeModal(paymentModal);
    toast("Preview: Stripe Checkout completed — " + app.scholarshipName + " marked as paid.");
  });

  /* ---------- Delete application ---------- */
  const deleteAppModal = document.getElementById("deleteAppModal");
  let deleteAppId = null;
  document.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-delete-app]");
    if (!btn) return;
    deleteAppId = btn.getAttribute("data-delete-app");
    const app = APPS[deleteAppId];
    document.getElementById("deleteAppText").textContent = "Are you sure you want to remove your application for " + app.scholarshipName + " at " + app.universityName + "? This cannot be undone.";
    openModal(deleteAppModal);
  });
  document.getElementById("confirmDeleteAppBtn")?.addEventListener("click", () => {
    if (!deleteAppId) return;
    const app = APPS[deleteAppId];
    app.deleted = true;
    document.querySelector('[data-student-app="' + deleteAppId + '"]')?.remove();
    document.querySelector('.app-row[data-open-app="' + deleteAppId + '"]')?.remove();
    deleteAppId = null;
    refreshStats();
    applyAppFilters();
    closeModal(deleteAppModal);
    toast("Preview: application for " + app.scholarshipName + " deleted via DELETE /applications/:id.");
  });

  // Event delegation for opening details / edit / payment / review modals
  document.addEventListener("click", (event) => {
    const view = event.target.closest("[data-open-app]");
    if (view) { openDetails(view.getAttribute("data-open-app")); return; }
    const edit = event.target.closest("[data-edit-app]");
    if (edit) { openEditApp(edit.getAttribute("data-edit-app")); return; }
    const pay = event.target.closest("[data-pay-app]");
    if (pay) { openPayment(pay.getAttribute("data-pay-app")); return; }
    const review = event.target.closest("[data-review-app]");
    if (review) { openWriteReview(review.getAttribute("data-review-app")); }
  });

  /* ---------- Write review ---------- */
  const writeReviewModal = document.getElementById("writeReviewModal");
  let writeAppId = null;
  function openWriteReview(id) {
    const app = APPS[id];
    if (!app) return;
    writeAppId = id;
    document.getElementById("writeReviewSub").textContent = "Draft a review for " + app.scholarshipName + " · " + app.universityName;
    const group = writeReviewModal.querySelector(".review-form-stars");
    setStars(group, 5, writeReviewModal.querySelector("[data-rating-caption]"));
    document.getElementById("writeReviewComment").value = "";
    openModal(writeReviewModal);
  }
  document.getElementById("submitWriteReviewBtn")?.addEventListener("click", () => {
    if (!writeAppId) return;
    const comment = document.getElementById("writeReviewComment").value.trim();
    if (!comment) { toast("Please add a comment for your review."); return; }
    const app = APPS[writeAppId];
    const group = writeReviewModal.querySelector(".review-form-stars");
    const rating = Number(group.dataset.rating || 5);
    const newId = "rev" + Date.now();
    REVIEWS[newId] = { id: "rev_" + Math.random().toString(16).slice(2, 8), scholarshipName: app.scholarshipName, universityName: app.universityName, rating, date: "Today", comment };
    closeModal(writeReviewModal);
    renderReviews();
    refreshReviewSummary();
    toast("Preview: review submitted for " + app.scholarshipName + " via POST /reviews.");
  });

  /* ---------- My Reviews rendering & filters ---------- */
  const myReviewList = document.getElementById("myReviewList");
  const myReviewSearch = document.getElementById("myReviewSearch");
  const myReviewRating = document.getElementById("myReviewRating");
  const myReviewEmpty = document.getElementById("myReviewEmpty");
  const myReviewCount = document.getElementById("myReviewCount");

  function reviewCard(id, review) {
    return '<article class="card student-review-card" data-my-review="' + id + '" data-rating="' + review.rating + '" data-search="' + esc((review.scholarshipName + " " + review.universityName).toLowerCase()) + '">' +
      '<div class="student-review-head"><div><h3>' + esc(review.scholarshipName) + '</h3><p>' + esc(review.universityName) + '</p></div><span class="pill pill-approved"><span class="pill-dot"></span>Published</span></div>' +
      '<div class="student-review-rating">' + starsMarkup(review.rating, true) + '<span>' + review.rating.toFixed(1) + '</span><span>·</span><span class="student-review-date">' + esc(review.date) + '</span></div>' +
      '<p class="student-review-comment" data-review-comment>' + esc(review.comment) + '</p>' +
      '<div class="student-review-foot"><span class="student-review-date">Review ID: ' + esc(review.id) + '</span>' +
      '<div class="action-row"><button type="button" class="btn btn-secondary btn-sm" data-edit-review="' + id + '"><svg class="icon"><use href="#i-edit"></use></svg>Edit</button>' +
      '<button type="button" class="btn btn-danger btn-sm" data-delete-review="' + id + '"><svg class="icon"><use href="#i-trash"></use></svg>Delete</button></div></div></article>';
  }

  function applyReviewFilters() {
    const q = (myReviewSearch?.value || "").trim().toLowerCase();
    const rating = myReviewRating?.value || "all";
    let visible = 0;
    myReviewList?.querySelectorAll("[data-my-review]").forEach((card) => {
      const match = (!q || (card.getAttribute("data-search") || "").includes(q)) && (rating === "all" || card.getAttribute("data-rating") === rating);
      card.hidden = !match;
      if (match) visible += 1;
    });
    if (myReviewEmpty) myReviewEmpty.hidden = visible !== 0;
    if (myReviewCount) myReviewCount.textContent = "Showing " + visible + " of " + activeReviews().length + " reviews";
  }

  function renderReviews() {
    if (!myReviewList) return;
    myReviewList.innerHTML = activeReviews().map(([id, review]) => reviewCard(id, review)).join("");
    applyReviewFilters();
  }

  function refreshReviewSummary() {
    const reviews = activeReviews().map(([, r]) => r);
    const avg = reviews.length ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : "0.0";
    const avgEl = document.getElementById("myReviewAvg");
    const countEl = document.getElementById("myReviewNavCount");
    const badge = document.querySelector("[data-review-nav-badge]");
    const missingEl = document.getElementById("myReviewMissing");
    if (avgEl) avgEl.textContent = avg;
    if (countEl) countEl.textContent = reviews.length;
    if (badge) { badge.textContent = reviews.length; badge.setAttribute("aria-label", reviews.length + " reviews"); }
    if (missingEl) {
      const reviewed = new Set(reviews.map((r) => r.scholarshipName));
      const missing = activeApps().filter(([, app]) => app.applicationStatus === "completed" && !reviewed.has(app.scholarshipName)).length;
      missingEl.textContent = missing;
    }
  }

  myReviewSearch?.addEventListener("input", applyReviewFilters);
  myReviewRating?.addEventListener("change", applyReviewFilters);

  /* ---------- Edit review ---------- */
  const editReviewModal = document.getElementById("editReviewModal");
  let editReviewId = null;
  function openEditReview(id) {
    const review = REVIEWS[id];
    if (!review) return;
    editReviewId = id;
    document.getElementById("editReviewSub").textContent = review.scholarshipName + " · " + review.universityName;
    document.getElementById("editReviewComment").value = review.comment;
    setStars(document.getElementById("editReviewStars"), review.rating, document.getElementById("editReviewRatingCaption"));
    openModal(editReviewModal);
  }
  document.getElementById("saveEditReviewBtn")?.addEventListener("click", () => {
    if (!editReviewId) return;
    const review = REVIEWS[editReviewId];
    const comment = document.getElementById("editReviewComment").value.trim();
    if (!comment) { toast("Please add a comment for your review."); return; }
    review.comment = comment;
    review.rating = Number(document.getElementById("editReviewStars").dataset.rating || review.rating);
    closeModal(editReviewModal);
    renderReviews();
    refreshReviewSummary();
    toast("Preview: review updated via PATCH /reviews/:id.");
  });

  /* ---------- Delete review ---------- */
  const deleteReviewModal = document.getElementById("deleteReviewModal");
  let deleteReviewId = null;
  document.addEventListener("click", (event) => {
    const editBtn = event.target.closest("[data-edit-review]");
    if (editBtn) { openEditReview(editBtn.getAttribute("data-edit-review")); return; }
    const delBtn = event.target.closest("[data-delete-review]");
    if (delBtn) {
      deleteReviewId = delBtn.getAttribute("data-delete-review");
      const review = REVIEWS[deleteReviewId];
      document.getElementById("deleteReviewText").textContent = "Are you sure you want to remove your review of " + review.scholarshipName + "? It will also disappear from the public scholarship page.";
      openModal(deleteReviewModal);
    }
  });
  document.getElementById("confirmDeleteReviewBtn")?.addEventListener("click", () => {
    if (!deleteReviewId) return;
    const review = REVIEWS[deleteReviewId];
    delete REVIEWS[deleteReviewId];
    deleteReviewId = null;
    closeModal(deleteReviewModal);
    renderReviews();
    refreshReviewSummary();
    toast("Preview: review for " + review.scholarshipName + " deleted via DELETE /reviews/:id.");
  });

  /* ---------- Profile ---------- */
  document.getElementById("profileForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("pfName").value.trim() || "Nuruzzaman Islam";
    document.querySelectorAll("[data-profile-name]").forEach((el) => { el.textContent = name; });
    if (document.querySelector(".top-user-name")) document.querySelector(".top-user-name").textContent = name.split(" ")[0];
    closeModal(event.target.closest(".d-modal"));
    toast("Profile updated in the preview.");
  });

  /* ---------- Initial sync ---------- */
  Object.keys(APPS).forEach(syncAppUI);
  refreshStats();
  applyAppFilters();
  renderReviews();
  refreshReviewSummary();
})();
