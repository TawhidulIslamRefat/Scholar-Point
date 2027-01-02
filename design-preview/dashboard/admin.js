/* Admin preview interactions: filtering, catalog form, users, confirmations. */
(function () {
  "use strict";
  const { toast, openModal, closeModal } = window.SPPreview;

  function filterTable(config) {
    const { search, filter, rowSelector, empty, count, onCount } = config;
    if (!search) return;
    const rows = () => Array.from(document.querySelectorAll(rowSelector));
    function apply() {
      let visible = 0;
      rows().forEach((row) => {
        const matches = filter(row);
        row.hidden = !matches;
        if (matches) visible += 1;
      });
      if (empty) empty.hidden = visible !== 0;
      if (count) count.textContent = onCount(visible);
      return visible;
    }
    search.addEventListener("input", apply);
    (config.selects || []).forEach((select) => select && select.addEventListener("change", apply));
    return apply;
  }

  /* ---------- Manage scholarships ---------- */
  const schSearch = document.getElementById("scholarshipSearch");
  const schCat = document.getElementById("scholarshipCategoryFilter");
  const schDegree = document.getElementById("scholarshipDegreeFilter");
  filterTable({
    search: schSearch,
    selects: [schCat, schDegree],
    rowSelector: "#scholarshipTable tbody tr",
    empty: document.getElementById("scholarshipEmpty"),
    count: document.getElementById("scholarshipCount"),
    filter(row) {
      const q = (schSearch.value || "").trim().toLowerCase();
      const cat = schCat.value;
      const degree = schDegree.value;
      const haystack = row.getAttribute("data-search") || "";
      return (!q || haystack.includes(q)) &&
        (cat === "all" || row.getAttribute("data-category") === cat) &&
        (degree === "all" || row.getAttribute("data-degree") === degree);
    },
    onCount: (n) => "Showing " + n + " of 29 listings · preview subset",
  });

  /* ---------- Manage users ---------- */
  const userSearch = document.getElementById("userSearch");
  const userRole = document.getElementById("userRoleFilter");
  filterTable({
    search: userSearch,
    selects: [userRole],
    rowSelector: "#userTable tbody tr",
    empty: document.getElementById("userEmpty"),
    count: document.getElementById("userCount"),
    filter(row) {
      const q = (userSearch.value || "").trim().toLowerCase();
      const role = userRole.value;
      const haystack = row.getAttribute("data-search") || "";
      return (!q || haystack.includes(q)) && (role === "all" || row.getAttribute("data-role") === role);
    },
    onCount: (n) => "Showing " + n + " of 142 accounts · preview subset",
  });

  document.querySelectorAll("[data-role-select]").forEach((select) => {
    select.addEventListener("change", () => {
      const row = select.closest("tr");
      const pill = row.querySelector("td[data-label='Current role'] .pill");
      const value = select.value;
      row.setAttribute("data-role", value);
      if (pill) {
        pill.className = "pill " + (value === "Admin" ? "pill-admin" : value === "Moderator" ? "pill-moderator" : "pill-student");
        pill.textContent = value;
      }
      const name = row.querySelector(".cell-title")?.textContent || "User";
      toast("Preview: " + name + " would be updated to " + value + " via PATCH /users/role/:id.");
    });
  });

  /* ---------- Confirm delete (shared by users & scholarships) ---------- */
  const deleteModal = document.getElementById("confirmDeleteModal");
  const deleteText = document.getElementById("confirmDeleteText");
  const deleteBtn = document.getElementById("confirmDeleteBtn");
  let pendingRow = null;

  document.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-delete-row]");
    if (!btn) return;
    pendingRow = btn.closest("tr");
    const name = btn.getAttribute("data-delete-row");
    const isUser = !!btn.closest("#userTable");
    deleteText.textContent = isUser
      ? "Remove " + name + " from ScholarPoint? Their account would be deleted through the existing user management endpoint."
      : "Remove “" + name + "” from the catalog? Students would no longer see this listing in the public directory.";
    openModal(deleteModal);
  });

  if (deleteBtn) {
    deleteBtn.addEventListener("click", () => {
      if (pendingRow) {
        const name = pendingRow.querySelector(".cell-title")?.textContent || "Item";
        const isUser = !!pendingRow.closest("#userTable");
        pendingRow.remove();
        pendingRow = null;
        closeModal(deleteModal);
        if (!isUser) {
          const remaining = document.querySelectorAll("#scholarshipTable tbody tr").length;
          const empty = document.getElementById("scholarshipEmpty");
          if (empty) empty.hidden = remaining !== 0;
          const count = document.getElementById("scholarshipCount");
          if (count) count.textContent = "Showing " + remaining + " of 29 listings · preview subset";
        } else {
          const remaining = document.querySelectorAll("#userTable tbody tr").length;
          const empty = document.getElementById("userEmpty");
          if (empty) empty.hidden = remaining !== 0;
          const count = document.getElementById("userCount");
          if (count) count.textContent = "Showing " + remaining + " of 142 accounts · preview subset";
        }
        toast("Preview: “" + name + "” removed. Production calls the existing DELETE endpoint.");
      }
    });
  }

  /* ---------- Add scholarship form ---------- */
  const addForm = document.getElementById("addScholarshipForm");
  if (addForm) {
    const deadline = document.getElementById("asDeadline");
    if (deadline) {
      const future = new Date();
      future.setDate(future.getDate() + 45);
      const iso = future.toISOString().slice(0, 10);
      deadline.min = new Date().toISOString().slice(0, 10);
      deadline.value = iso;
    }
    const bindPreview = (inputId, previewId, format) => {
      const input = document.getElementById(inputId);
      const preview = document.getElementById(previewId);
      if (!input || !preview) return;
      input.addEventListener("input", () => {
        preview.textContent = input.value.trim() ? format(input.value.trim()) : format(input.defaultValue || "");
      });
      input.addEventListener("change", () => input.dispatchEvent(new Event("input")));
    };
    bindPreview("asName", "asPreviewName", (v) => v || "Scholarship name");
    const previewUni = document.getElementById("asPreviewUni");
    const syncUni = () => {
      const uni = document.getElementById("asUniversity")?.value.trim() || "University name";
      const country = document.getElementById("asCountry")?.value.trim() || "Country";
      if (previewUni) previewUni.textContent = uni + " · " + country;
    };
    ["asUniversity", "asCountry"].forEach((id) => document.getElementById(id)?.addEventListener("input", syncUni));
    bindPreview("asFunding", "asPreviewFunding", (v) => v || "Funding");
    bindPreview("asDegree", "asPreviewDegree", (v) => v || "Degree");
    const syncFee = () => {
      const app = Number(document.getElementById("asAppFee")?.value || 0);
      const service = Number(document.getElementById("asService")?.value || 0);
      const fee = document.getElementById("asPreviewFee");
      if (fee) fee.textContent = "$" + (app + service) + " total fee";
    };
    ["asAppFee", "asService"].forEach((id) => document.getElementById(id)?.addEventListener("input", syncFee));
    const imageInput = document.getElementById("asImage");
    const imagePreview = document.getElementById("asPreviewImage");
    imageInput?.addEventListener("change", () => {
      if (imageInput.value.trim() && imagePreview) {
        imagePreview.src = imageInput.value.trim();
        imagePreview.onerror = () => { imagePreview.src = "assets/edinburgh.jpg"; };
      }
    });
    document.getElementById("addScholarshipReset")?.addEventListener("click", () => {
      addForm.reset();
      syncUni();
      syncFee();
      toast("Fields reset.");
    });
    addForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!addForm.checkValidity()) {
        addForm.reportValidity();
        return;
      }
      const name = document.getElementById("asName")?.value.trim() || "Scholarship";
      toast("Preview: “" + name + "” passed validation and would be published via POST /scholarships.");
      addForm.reset();
      syncUni();
      syncFee();
    });
  }

  /* ---------- Edit scholarship modal ---------- */
  const editScholarshipModal = document.getElementById("editScholarshipModal");
  document.querySelectorAll("[data-edit-scholarship]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const row = btn.closest("tr");
      const name = btn.getAttribute("data-edit-scholarship");
      document.getElementById("editScholarshipSub").textContent = "Editing “" + name + "”.";
      document.getElementById("esName").value = name;
      document.getElementById("esFunding").value = row.getAttribute("data-category") || "Full Fund";
      document.getElementById("esDegree").value = row.getAttribute("data-degree") || "Masters";
      document.getElementById("esDeadline").value = "2026-02-15";
      document.getElementById("esFee").value = 75;
      openModal(editScholarshipModal);
    });
  });
  document.getElementById("editScholarshipForm")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const modal = event.target.closest(".d-modal");
    closeModal(modal);
    toast("Preview: scholarship updates saved through the existing update endpoint.");
  });

  /* ---------- Profile modal ---------- */
  const profileForm = document.getElementById("profileForm");
  profileForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("pfName").value.trim() || "Ayesha Rahman";
    document.querySelectorAll("[data-profile-name]").forEach((el) => { el.textContent = name; });
    if (document.querySelector(".top-user-name")) document.querySelector(".top-user-name").textContent = name.split(" ")[0];
    closeModal(event.target.closest(".d-modal"));
    toast("Profile updated in the preview.");
  });
})();
