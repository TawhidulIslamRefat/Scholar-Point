import React, { useCallback, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { useLocation, useNavigate } from "react-router";
import useAuth from "../../../Hooks/useAuth";
import useAxiosSecure from "../../../Hooks/useAxiosSecure";
import LoadingDashboard from "../../../Components/LoadingDashboard";
import {
  FiAlertTriangle,
  FiCheckCircle,
  FiClipboard,
  FiClock,
  FiCreditCard,
  FiEdit2,
  FiEye,
  FiRefreshCw,
  FiSearch,
  FiShield,
  FiStar,
  FiTrash2,
} from "react-icons/fi";
import {
  asList,
  formatDate,
  formatMoney,
  getAppStatus,
  Modal,
  StatusPill,
} from "./dashboardUtils";

const isPaid = (app) => (app?.paymentStatus || "").toLowerCase() === "paid";

const MyApplications = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const location = useLocation();
  const navigate = useNavigate();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);

  const [editSubject, setEditSubject] = useState("");
  const [reviewData, setReviewData] = useState({ rating: 5, comment: "" });
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [paying, setPaying] = useState(false);

  const fetchApplications = useCallback(async () => {
    if (!user?.email) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError("");
    try {
      const { data } = await axiosSecure.get(
        `/applications/user/${user.email}`
      );
      setApplications(asList(data));
    } catch (error) {
      console.error("Error fetching applications:", error);
      setLoadError("Failed to load applications.");
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to load applications",
        confirmButtonColor: "#16a34a",
      });
    } finally {
      setLoading(false);
    }
  }, [axiosSecure, user?.email]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  useEffect(() => {
    if (loading) return;
    const openAppId = location.state?.openAppId;
    if (!openAppId) return;
    const app = applications.find((item) => item._id === openAppId);
    if (app) {
      setSelectedApplication(app);
      setShowDetailsModal(true);
    }
    navigate(location.pathname, { replace: true, state: null });
  }, [loading, applications, location.state, location.pathname, navigate]);

  const stats = useMemo(() => {
    return {
      total: applications.length,
      pending: applications.filter((app) => getAppStatus(app) === "pending")
        .length,
      approved: applications.filter((app) => getAppStatus(app) === "completed")
        .length,
      paid: applications.filter(isPaid).length,
    };
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return applications.filter((app) => {
      const haystack = [app.scholarshipName, app.universityName, app.subjectCategory]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      const matchesSearch = !query || haystack.includes(query);
      const matchesStatus =
        statusFilter === "all" || getAppStatus(app) === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [applications, searchTerm, statusFilter]);

  const openDetails = (app) => {
    setSelectedApplication(app);
    setShowDetailsModal(true);
  };

  const openEdit = (app) => {
    if (getAppStatus(app) !== "pending") return;
    setSelectedApplication(app);
    setEditSubject(app.subjectCategory || "");
    setShowDetailsModal(false);
    setShowEditModal(true);
  };

  const openPayment = (app) => {
    if (isPaid(app)) return;
    setSelectedApplication(app);
    setShowDetailsModal(false);
    setShowPaymentModal(true);
  };

  const openReview = (app) => {
    if (getAppStatus(app) !== "completed") return;
    setSelectedApplication(app);
    setReviewData({ rating: 5, comment: "" });
    setShowDetailsModal(false);
    setShowReviewModal(true);
  };

  const handlePayment = async () => {
    if (!selectedApplication?._id) return;
    setPaying(true);
    const paymentInfo = {
      applicationFees: selectedApplication.applicationFees,
      applicationId: selectedApplication._id,
      applicantEmail: selectedApplication.applicantEmail || user?.email || "",
      scholarshipName: selectedApplication.scholarshipName,
      universityName: selectedApplication.universityName,
    };
    try {
      const res = await axiosSecure.post(
        "/create-checkout-session",
        paymentInfo
      );
      if (res.data?.url) {
        window.location.assign(res.data.url);
      } else {
        throw new Error("Checkout URL missing from response.");
      }
    } catch (error) {
      console.error("Payment error:", error.response?.data || error.message);
      Swal.fire({
        icon: "error",
        title: "Payment Notice",
        text: "Encountered an issue redirecting to payment gateway.",
        confirmButtonColor: "#dc2626",
      });
      setPaying(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedApplication?._id) return;
    if (getAppStatus(selectedApplication) !== "pending") return;
    const subjectCategory = editSubject.trim();
    if (!subjectCategory) {
      Swal.fire({
        icon: "info",
        title: "Note",
        text: "Please enter a subject field.",
        confirmButtonColor: "#16a34a",
      });
      return;
    }
    setSavingEdit(true);
    try {
      await axiosSecure.patch(`/applications/${selectedApplication._id}`, {
        subjectCategory,
      });
      setApplications((prev) =>
        prev.map((app) =>
          app._id === selectedApplication._id
            ? { ...app, subjectCategory }
            : app
        )
      );
      setShowEditModal(false);
      Swal.fire({
        icon: "success",
        title: "Success",
        text: "Application updated successfully",
        confirmButtonColor: "#16a34a",
      });
    } catch (error) {
      console.error("Edit application error:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to update application",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedApplication?._id) return;
    if (getAppStatus(selectedApplication) !== "pending") return;
    setDeleting(true);
    try {
      await axiosSecure.delete(`/applications/${selectedApplication._id}`);
      setApplications((prev) =>
        prev.filter((app) => app._id !== selectedApplication._id)
      );
      setShowDeleteModal(false);
      setSelectedApplication(null);
      Swal.fire({
        icon: "success",
        title: "Removed",
        text: "Application has been deleted successfully.",
        confirmButtonColor: "#16a34a",
      });
    } catch (error) {
      console.error("Delete application error:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to delete application",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setDeleting(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!selectedApplication?._id) return;
    if (getAppStatus(selectedApplication) !== "completed") return;
    const comment = reviewData.comment.trim();
    if (!comment) {
      Swal.fire({
        icon: "info",
        title: "Note",
        text: "Please provide a comment for your review.",
        confirmButtonColor: "#16a34a",
      });
      return;
    }
    setSubmittingReview(true);
    const reviewPayload = {
      scholarshipId: selectedApplication.scholarshipId,
      scholarshipName: selectedApplication.scholarshipName,
      universityName: selectedApplication.universityName,
      reviewerName: user?.displayName || "Student",
      reviewerEmail: user?.email || "",
      rating: reviewData.rating,
      comment,
      reviewDate: new Date().toISOString(),
    };
    try {
      await axiosSecure.post("/reviews", reviewPayload);
      setShowReviewModal(false);
      setReviewData({ rating: 5, comment: "" });
      await fetchApplications();
      Swal.fire({
        icon: "success",
        title: "Thank You",
        text: "Your feedback has been submitted.",
        confirmButtonColor: "#16a34a",
      });
    } catch (error) {
      console.error("Submit review error:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to submit review",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <LoadingDashboard />;

  const selectedStatus = selectedApplication
    ? getAppStatus(selectedApplication)
    : "pending";
  const selectedPaid = selectedApplication ? isPaid(selectedApplication) : false;
  const detailsHasExtra =
    selectedStatus === "pending" ||
    selectedStatus === "completed" ||
    !selectedPaid;
  const campusLocation = selectedApplication
    ? [
        selectedApplication.universityCity,
        selectedApplication.universityCountry,
      ]
        .filter(Boolean)
        .join(", ") ||
      selectedApplication.universityAddress ||
      "Not provided"
    : "Not provided";

  return (
    <div className="view is-active">
      <title>My Applications | ScholarPoint</title>
      <div className="page-head">
        <div>
          <span className="eyebrow">Applications</span>
          <h1>My applications</h1>
          <p className="page-sub">
            Track each submission, complete outstanding payments, and act on
            pending or approved applications.
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={fetchApplications}
          >
            <FiRefreshCw className="icon" />
            Refresh
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Total applied</span>
            <span className="stat-icon is-navy">
              <FiClipboard className="icon" />
            </span>
          </div>
          <div className="stat-value">{stats.total}</div>
          <div className="stat-sub">Scholarship applications submitted</div>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Pending review</span>
            <span className="stat-icon is-amber">
              <FiClock className="icon" />
            </span>
          </div>
          <div className="stat-value">{stats.pending}</div>
          <div className="stat-sub">Waiting for moderator review</div>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Approved items</span>
            <span className="stat-icon">
              <FiCheckCircle className="icon" />
            </span>
          </div>
          <div className="stat-value">{stats.approved}</div>
          <div className="stat-sub">Ready for a scholarship review</div>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Fees settled</span>
            <span className="stat-icon is-blue">
              <FiCreditCard className="icon" />
            </span>
          </div>
          <div className="stat-value">{stats.paid}</div>
          <div className="stat-sub">Payments confirmed</div>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-field">
          <FiSearch className="icon" />
          <input
            className="input"
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by program or university..."
            aria-label="Search my applications"
          />
        </div>
        <select
          className="select select-compact"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter my applications by status"
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="completed">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <section className="card table-card" aria-label="My applications">
        <div className="table-scroll">
          <table className="d-table">
            <thead>
              <tr>
                <th>Institution &amp; program</th>
                <th>Subject</th>
                <th>Financials</th>
                <th>Status</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredApplications.map((app) => {
                const status = getAppStatus(app);
                const paid = isPaid(app);
                return (
                  <tr key={app._id}>
                    <td
                      data-label="Institution & program"
                      className="col-primary"
                    >
                      <div className="cell-main">
                        <span className="thumb">
                          {app.universityImage ? (
                            <img
                              src={app.universityImage}
                              alt=""
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : null}
                          {(app.scholarshipName || app.universityName || "S")
                            .charAt(0)
                            .toUpperCase()}
                        </span>
                        <div className="cell-text">
                          <span className="cell-title">
                            {app.scholarshipName || "Scholarship"}
                          </span>
                          <span className="cell-sub">
                            {app.universityName || "University"} · Applied{" "}
                            {formatDate(app.appliedDate || app.date)}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td data-label="Subject">
                      {app.subjectCategory || "General"}
                    </td>
                    <td data-label="Financials">
                      <span className="cell-title num">
                        ${formatMoney(app.applicationFees)}
                      </span>
                      <span
                        className="cell-sub"
                        style={
                          paid
                            ? undefined
                            : { color: "#b45309", fontWeight: 500 }
                        }
                      >
                        {paid ? "Payment confirmed" : "Awaiting fees"}
                      </span>
                    </td>
                    <td data-label="Status">
                      <StatusPill status={status} />
                    </td>
                    <td data-label="Actions" className="col-actions">
                      <div className="action-row">
                        <button
                          type="button"
                          className="icon-btn row-action is-blue"
                          onClick={() => openDetails(app)}
                          aria-label={`View ${
                            app.scholarshipName || "application"
                          } application`}
                          title="View details"
                        >
                          <FiEye className="icon" />
                        </button>
                        {!paid ? (
                          <button
                            type="button"
                            className="icon-btn row-action is-emerald"
                            onClick={() => openPayment(app)}
                            aria-label={`Pay fee for ${
                              app.scholarshipName || "application"
                            }`}
                            title="Pay application fee"
                          >
                            <FiCreditCard className="icon" />
                          </button>
                        ) : null}
                        {status === "pending" ? (
                          <>
                            <button
                              type="button"
                              className="icon-btn row-action is-amber"
                              onClick={() => openEdit(app)}
                              aria-label={`Edit ${
                                app.scholarshipName || "application"
                              } application`}
                              title="Edit application"
                            >
                              <FiEdit2 className="icon" />
                            </button>
                            <button
                              type="button"
                              className="icon-btn row-action is-rose"
                              onClick={() => {
                                setSelectedApplication(app);
                                setShowDeleteModal(true);
                              }}
                              aria-label={`Delete ${
                                app.scholarshipName || "application"
                              } application`}
                              title="Remove application"
                            >
                              <FiTrash2 className="icon" />
                            </button>
                          </>
                        ) : null}
                        {status === "completed" ? (
                          <button
                            type="button"
                            className="icon-btn row-action is-emerald"
                            onClick={() => openReview(app)}
                            aria-label={`Write a review for ${
                              app.scholarshipName || "application"
                            }`}
                            title="Write a review"
                          >
                            <FiStar className="icon" />
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!filteredApplications.length ? (
          <div className="table-empty">
            <strong>
              {loadError
                ? "Unable to load applications"
                : applications.length
                ? "No applications found"
                : "No applications yet"}
            </strong>
            {loadError
              ? "Refresh the page or try again."
              : applications.length
              ? "Try a different search term or status filter."
              : "Browse scholarships and submit your first application."}
          </div>
        ) : null}
        <div className="table-foot">
          <span>
            Showing {filteredApplications.length} of {applications.length}{" "}
            applications
          </span>
          <span>Payments redirect to secure Stripe checkout</span>
        </div>
      </section>

      <Modal
        open={showDetailsModal}
        onClose={() => setShowDetailsModal(false)}
        title="Application overview"
        subtitle={
          selectedApplication
            ? `Ref ID: ${selectedApplication._id} · ${
                selectedApplication.scholarshipName || "Scholarship"
              }`
            : ""
        }
        size="modal-lg"
        labelledBy="appDetailsTitle"
        footer={
          selectedApplication ? (
            <>
              {!selectedPaid ? (
                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  onClick={() => openPayment(selectedApplication)}
                >
                  <FiCreditCard className="icon" />
                  Pay ${formatMoney(selectedApplication.applicationFees)} now
                </button>
              ) : selectedStatus === "pending" ? (
                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  onClick={() => openEdit(selectedApplication)}
                >
                  <FiEdit2 className="icon" />
                  Edit application
                </button>
              ) : selectedStatus === "completed" ? (
                <button
                  type="button"
                  className="btn btn-primary btn-block"
                  onClick={() => openReview(selectedApplication)}
                >
                  <FiStar className="icon" />
                  Write a review
                </button>
              ) : null}
              <button
                type="button"
                className={`btn ${
                  detailsHasExtra ? "btn-secondary" : "btn-primary"
                } btn-block`}
                onClick={() => setShowDetailsModal(false)}
              >
                Done viewing
              </button>
            </>
          ) : null
        }
      >
        {selectedApplication ? (
          <div className="modal-body">
            <div className="detail-grid">
              <div className="detail-block">
                <p className="detail-block-label">University name</p>
                <p className="detail-block-value">
                  {selectedApplication.universityName || "Not provided"}
                </p>
              </div>
              <div className="detail-block">
                <p className="detail-block-label">Scholarship program</p>
                <p className="detail-block-value">
                  {selectedApplication.scholarshipName || "Not provided"}
                </p>
              </div>
              <div className="detail-block">
                <p className="detail-block-label">Subject field</p>
                <p className="detail-block-value">
                  {selectedApplication.subjectCategory || "General"}
                </p>
              </div>
              <div className="detail-block">
                <p className="detail-block-label">Campus location</p>
                <p className="detail-block-value">{campusLocation}</p>
              </div>
              <div className="detail-block">
                <p className="detail-block-label">Submission date</p>
                <p className="detail-block-value">
                  {formatDate(
                    selectedApplication.appliedDate || selectedApplication.date
                  )}
                </p>
              </div>
              <div className="detail-block">
                <p className="detail-block-label">Application fees</p>
                <p className="detail-block-value">
                  ${formatMoney(selectedApplication.applicationFees)}
                </p>
              </div>
              <div className="detail-block">
                <p className="detail-block-label">Payment status</p>
                <p className="detail-block-value">
                  {selectedPaid ? "Paid" : "Unpaid"}
                </p>
              </div>
              <div className="detail-block">
                <p className="detail-block-label">Application status</p>
                <div className="detail-block-value">
                  <StatusPill status={selectedStatus} />
                </div>
              </div>
            </div>
            <div className="detail-section">
              <p className="detail-block-label" style={{ marginBottom: 7 }}>
                Officer feedback
              </p>
              <p
                className="detail-note"
                style={{ margin: 0, fontStyle: "italic" }}
              >
                {selectedApplication.feedback
                  ? `"${selectedApplication.feedback}"`
                  : "No administrative notes yet. Status will be updated as review progresses."}
              </p>
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={showEditModal}
        onClose={() => {
          if (!savingEdit) setShowEditModal(false);
        }}
        title="Edit application details"
        subtitle={
          selectedApplication
            ? `${selectedApplication.scholarshipName || "Scholarship"} · ${
                selectedApplication.universityName || "University"
              }`
            : ""
        }
        size="modal-sm"
        labelledBy="editAppTitle"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowEditModal(false)}
              disabled={savingEdit}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="editStudentApplicationForm"
              className="btn btn-primary"
              disabled={savingEdit}
            >
              {savingEdit ? "Updating..." : "Update record"}
            </button>
          </>
        }
      >
        <form id="editStudentApplicationForm" onSubmit={handleEditSubmit}>
          <div className="modal-body">
            <div className="field">
              <label htmlFor="editSubject">Primary subject field</label>
              <input
                className="input"
                id="editSubject"
                value={editSubject}
                onChange={(e) => setEditSubject(e.target.value)}
                placeholder="e.g. Computer Science & Engineering"
                required
              />
            </div>
            <p
              className="detail-note"
              style={{
                marginTop: 12,
                display: "flex",
                gap: 8,
                alignItems: "flex-start",
              }}
            >
              <FiAlertTriangle
                className="icon"
                style={{
                  width: 15,
                  height: 15,
                  color: "#b45309",
                  flex: "none",
                  marginTop: 2,
                }}
              />
              <span>
                Changes are allowed only while an application is pending.
                Saving may reset the officer review timestamp.
              </span>
            </p>
          </div>
        </form>
      </Modal>

      <Modal
        open={showDeleteModal}
        onClose={() => {
          if (!deleting) setShowDeleteModal(false);
        }}
        title="Remove application?"
        subtitle="Only pending applications can be deleted."
        size="modal-sm"
        labelledBy="deleteAppTitle"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowDeleteModal(false)}
              disabled={deleting}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "Removing..." : "Yes, remove"}
            </button>
          </>
        }
      >
        <div className="modal-body">
          <p
            style={{
              margin: 0,
              color: "var(--text)",
              fontSize: 12,
              lineHeight: 1.7,
            }}
          >
            Are you sure you want to remove your application for{" "}
            <strong>{selectedApplication?.scholarshipName || "this scholarship"}</strong>{" "}
            at{" "}
            <strong>{selectedApplication?.universityName || "this university"}</strong>
            ? This cannot be undone.
          </p>
        </div>
      </Modal>

      <Modal
        open={showPaymentModal}
        onClose={() => {
          if (!paying) setShowPaymentModal(false);
        }}
        title="Pay application fee"
        subtitle="Secure checkout for your scholarship application."
        size="modal-sm"
        labelledBy="paymentTitle"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowPaymentModal(false)}
              disabled={paying}
            >
              Not now
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handlePayment}
              disabled={paying}
            >
              <FiCreditCard className="icon" />
              {paying ? "Redirecting..." : "Continue to checkout"}
            </button>
          </>
        }
      >
        {selectedApplication ? (
          <div className="modal-body">
            <div className="card" style={{ boxShadow: "none", borderRadius: 12 }}>
              <div className="detail-list">
                <div className="detail-row">
                  <span className="detail-key">Scholarship</span>
                  <span className="detail-val">
                    {selectedApplication.scholarshipName || "—"}
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-key">University</span>
                  <span className="detail-val">
                    {selectedApplication.universityName || "—"}
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-key">Applicant</span>
                  <span className="detail-val">
                    {selectedApplication.applicantName ||
                      user?.displayName ||
                      user?.email ||
                      "Student"}
                  </span>
                </div>
                <div className="detail-row">
                  <span className="detail-key">Amount due</span>
                  <span
                    className="detail-val"
                    style={{ fontSize: 16, fontWeight: 600 }}
                  >
                    ${formatMoney(selectedApplication.applicationFees)}
                  </span>
                </div>
              </div>
            </div>
            <p
              className="detail-note"
              style={{
                marginTop: 13,
                display: "flex",
                gap: 8,
                alignItems: "flex-start",
              }}
            >
              <FiShield
                className="icon"
                style={{
                  width: 15,
                  height: 15,
                  color: "var(--emerald-600)",
                  flex: "none",
                  marginTop: 2,
                }}
              />
              <span>
                Continuing sends you to the existing Stripe Checkout session
                created by <span className="mono">POST /create-checkout-session</span>.
              </span>
            </p>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={showReviewModal}
        onClose={() => {
          if (!submittingReview) setShowReviewModal(false);
        }}
        title="Share your experience"
        subtitle={
          selectedApplication
            ? `Draft a review for ${
                selectedApplication.scholarshipName || "this scholarship"
              } · ${selectedApplication.universityName || "University"}`
            : ""
        }
        size="modal-sm"
        labelledBy="writeReviewTitle"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowReviewModal(false)}
              disabled={submittingReview}
            >
              Discard
            </button>
            <button
              type="submit"
              form="writeStudentReviewForm"
              className="btn btn-primary"
              disabled={submittingReview}
            >
              {submittingReview ? "Submitting..." : "Submit review"}
            </button>
          </>
        }
      >
        <form id="writeStudentReviewForm" onSubmit={handleReviewSubmit}>
          <div className="modal-body">
            <div className="field">
              <span className="field-label">Your rating</span>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginTop: 3,
                }}
              >
                <div
                  className="review-form-stars"
                  role="group"
                  aria-label="Choose a star rating"
                >
                  {[1, 2, 3, 4, 5].map((star) => {
                    const active = star <= reviewData.rating;
                    return (
                      <button
                        type="button"
                        key={star}
                        className={`star-btn ${active ? "is-on" : ""}`.trim()}
                        onClick={() =>
                          setReviewData((prev) => ({ ...prev, rating: star }))
                        }
                        aria-label={`${star} star${star === 1 ? "" : "s"}`}
                        aria-pressed={active}
                      >
                        <FiStar className="icon" />
                      </button>
                    );
                  })}
                </div>
                <span className="field-hint">
                  {reviewData.rating} out of 5
                </span>
              </div>
            </div>
            <div className="field" style={{ marginTop: 14 }}>
              <label htmlFor="writeReviewComment">Comments</label>
              <textarea
                className="textarea"
                id="writeReviewComment"
                value={reviewData.comment}
                onChange={(e) =>
                  setReviewData((prev) => ({
                    ...prev,
                    comment: e.target.value,
                  }))
                }
                placeholder="Describe the application process or campus experience..."
                required
              />
              <span className="field-hint">
                Your display name and email are attached automatically.
              </span>
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MyApplications;
