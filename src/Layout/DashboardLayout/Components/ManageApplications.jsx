import React, { useCallback, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { useLocation, useNavigate } from "react-router";
import useAxiosSecure from "../../../Hooks/useAxiosSecure";
import LoadingDashboard from "../../../Components/LoadingDashboard";
import {
  FiEye,
  FiRefreshCw,
  FiSearch,
  FiSend,
} from "react-icons/fi";
import {
  asList,
  Avatar,
  formatDate,
  formatMoney,
  getAppStatus,
  Modal,
  StatusPill,
} from "./dashboardUtils";

const ManageApplications = () => {
  const axiosSecure = useAxiosSecure();
  const location = useLocation();
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedApp, setSelectedApp] = useState(null);
  const [modalStatus, setModalStatus] = useState("pending");
  const [feedback, setFeedback] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const { data } = await axiosSecure.get("/applications");
      setApplications(asList(data));
    } catch (error) {
      console.error("Error fetching applications:", error);
      setLoadError("Failed to load applications.");
      Swal.fire({
        icon: "error",
        title: "Connection Error",
        text: "Failed to load applications. Please check your connection.",
        confirmButtonColor: "#16a34a",
      });
    } finally {
      setLoading(false);
    }
  }, [axiosSecure]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  useEffect(() => {
    if (loading) return;
    const openAppId = location.state?.openAppId;
    if (!openAppId) return;
    const app = applications.find((item) => item._id === openAppId);
    if (app) {
      setSelectedApp(app);
      setModalStatus(getAppStatus(app));
      setFeedback(app.feedback || "");
    }
    navigate(location.pathname, { replace: true, state: null });
  }, [loading, applications, location.state, location.pathname, navigate]);

  const summary = useMemo(() => {
    const counts = {
      total: applications.length,
      pending: 0,
      processing: 0,
      completed: 0,
      rejected: 0,
    };
    applications.forEach((app) => {
      const status = getAppStatus(app);
      if (counts[status] !== undefined) counts[status] += 1;
    });
    return counts;
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return applications.filter((app) => {
      const haystack = [
        app.applicantName,
        app.applicantEmail,
        app.universityName,
        app.scholarshipName,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      const matchesSearch = !query || haystack.includes(query);
      const matchesStatus =
        statusFilter === "all" || getAppStatus(app) === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [applications, searchTerm, statusFilter]);

  const openReview = (app) => {
    setSelectedApp(app);
    setModalStatus(getAppStatus(app));
    setFeedback(app.feedback || "");
  };

  const closeReview = () => {
    if (saving) return;
    setSelectedApp(null);
  };

  const handleSave = async () => {
    if (!selectedApp?._id) return;
    setSaving(true);
    const trimmedFeedback = feedback.trim();
    try {
      await axiosSecure.patch(`/applications/${selectedApp._id}`, {
        applicationStatus: modalStatus,
        feedback: trimmedFeedback,
      });
      setApplications((prev) =>
        prev.map((app) =>
          app._id === selectedApp._id
            ? {
                ...app,
                applicationStatus: modalStatus,
                status: modalStatus,
                feedback: trimmedFeedback,
              }
            : app
        )
      );
      setSelectedApp(null);
      Swal.fire({
        icon: "success",
        title: "Application updated",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 1800,
      });
    } catch (error) {
      console.error("Application update error:", error);
      Swal.fire({
        icon: "error",
        title: "Failed",
        text: "Could not update application.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingDashboard />;

  return (
    <div className="view is-active">
      <title>Manage Applications | ScholarPoint</title>
      <div className="page-head">
        <div>
          <span className="eyebrow">Application review</span>
          <h1>Manage applications</h1>
          <p className="page-sub">
            Review submissions, record officer feedback, and update each
            application's workflow status.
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

      <div className="summary-strip" aria-label="Application summary">
        <span className="summary-item">
          <strong>{summary.total}</strong> total applications
        </span>
        <span className="summary-item">
          <strong>{summary.pending}</strong> pending
        </span>
        <span className="summary-item">
          <strong>{summary.processing}</strong> processing
        </span>
        <span className="summary-item">
          <strong>{summary.completed}</strong> approved
        </span>
        <span className="summary-item">
          <strong>{summary.rejected}</strong> rejected
        </span>
      </div>

      <div className="toolbar">
        <div className="search-field">
          <FiSearch className="icon" />
          <input
            className="input"
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by applicant, email, or university..."
            aria-label="Search applications"
          />
        </div>
        <select
          className="select select-compact"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter applications by status"
        >
          <option value="all">All statuses</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="completed">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <section className="card table-card" aria-label="Applications queue">
        <div className="table-scroll">
          <table className="d-table">
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Scholarship</th>
                <th>Submitted</th>
                <th>Fee</th>
                <th>Status</th>
                <th className="col-actions">Review</th>
              </tr>
            </thead>
            <tbody>
              {filteredApplications.map((app) => {
                const status = getAppStatus(app);
                const paid =
                  (app.paymentStatus || "").toLowerCase() === "paid";
                return (
                  <tr key={app._id}>
                    <td data-label="Applicant" className="col-primary">
                      <div className="cell-main">
                        <Avatar name={app.applicantName} size="avatar-sm" />
                        <div className="cell-text">
                          <span className="cell-title">
                            {app.applicantName || "Applicant"}
                          </span>
                          <span className="cell-sub">
                            {app.applicantEmail || "—"}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td data-label="Scholarship">
                      <div className="cell-text">
                        <span className="cell-title">
                          {app.scholarshipName || "Scholarship"}
                        </span>
                        <span className="cell-sub">
                          {app.universityName || "University"}
                        </span>
                      </div>
                    </td>
                    <td data-label="Submitted" className="num">
                      {formatDate(app.appliedDate || app.date)}
                    </td>
                    <td data-label="Fee">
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
                        {paid ? "Paid" : "Unpaid"}
                      </span>
                    </td>
                    <td data-label="Status">
                      <StatusPill status={status} />
                    </td>
                    <td data-label="Review" className="col-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => openReview(app)}
                      >
                        <FiEye className="icon" />
                        Review
                      </button>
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
              ? "Refresh to try loading the application queue again."
              : "Try adjusting the search term or status filter."}
          </div>
        ) : null}
        <div className="table-foot">
          <span>
            Showing {filteredApplications.length} of {applications.length}{" "}
            applications
          </span>
          <span>Statuses: pending, processing, completed, rejected</span>
        </div>
      </section>

      <Modal
        open={Boolean(selectedApp)}
        onClose={closeReview}
        title={selectedApp?.applicantName || "Application review"}
        subtitle={
          selectedApp
            ? `${selectedApp.scholarshipName || "Scholarship"} · ${
                selectedApp.universityName || "University"
              }`
            : ""
        }
        size="modal-lg"
        labelledBy="applicationReviewTitle"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={closeReview}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleSave}
              disabled={saving}
            >
              <FiSend className="icon" />
              {saving ? "Saving..." : "Save changes"}
            </button>
          </>
        }
      >
        {selectedApp ? (
          <div className="modal-body">
            <div className="detail-grid">
              <div className="detail-block">
                <p className="detail-block-label">Applicant</p>
                <p className="detail-block-value">
                  {selectedApp.applicantName || "Unspecified"}
                </p>
              </div>
              <div className="detail-block">
                <p className="detail-block-label">Email</p>
                <p className="detail-block-value">
                  {selectedApp.applicantEmail || "Unspecified"}
                </p>
              </div>
              <div className="detail-block">
                <p className="detail-block-label">Scholarship</p>
                <p className="detail-block-value">
                  {selectedApp.scholarshipName || "Unspecified"}
                </p>
              </div>
              <div className="detail-block">
                <p className="detail-block-label">University</p>
                <p className="detail-block-value">
                  {selectedApp.universityName || "Unspecified"}
                </p>
              </div>
              <div className="detail-block">
                <p className="detail-block-label">Degree</p>
                <p className="detail-block-value">
                  {selectedApp.degree || "Not specified"}
                </p>
              </div>
              <div className="detail-block">
                <p className="detail-block-label">Subject field</p>
                <p className="detail-block-value">
                  {selectedApp.subjectCategory || "General studies"}
                </p>
              </div>
              <div className="detail-block">
                <p className="detail-block-label">Campus location</p>
                <p className="detail-block-value">
                  {[
                    selectedApp.universityCity,
                    selectedApp.universityCountry,
                  ]
                    .filter(Boolean)
                    .join(", ") ||
                    selectedApp.universityAddress ||
                    "Not specified"}
                </p>
              </div>
              <div className="detail-block">
                <p className="detail-block-label">Submitted</p>
                <p className="detail-block-value">
                  {formatDate(selectedApp.appliedDate || selectedApp.date)}
                </p>
              </div>
              <div className="detail-block">
                <p className="detail-block-label">Application fee</p>
                <p className="detail-block-value">
                  ${formatMoney(selectedApp.applicationFees)}
                </p>
              </div>
              <div className="detail-block">
                <p className="detail-block-label">Payment status</p>
                <p className="detail-block-value">
                  {(selectedApp.paymentStatus || "unpaid")
                    .charAt(0)
                    .toUpperCase() +
                    (selectedApp.paymentStatus || "unpaid").slice(1)}
                </p>
              </div>
            </div>

            <div className="detail-section">
              <div className="form-grid">
                <div className="field">
                  <label htmlFor="appModalStatus">Application status</label>
                  <select
                    className="select"
                    id="appModalStatus"
                    value={modalStatus}
                    onChange={(e) => setModalStatus(e.target.value)}
                  >
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="completed">Approved (completed)</option>
                    <option value="rejected">Rejected</option>
                  </select>
                  <span className="field-hint">
                    Payment status is independent and is never changed here.
                  </span>
                </div>
                <div className="field">
                  <span className="field-label">Reference</span>
                  <div
                    className="detail-note"
                    style={{ padding: "10px 12px" }}
                  >
                    <span className="mono">{selectedApp._id}</span>
                  </div>
                </div>
                <div className="field field-full">
                  <label htmlFor="appModalFeedback">Officer feedback</label>
                  <textarea
                    className="textarea"
                    id="appModalFeedback"
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    placeholder="Share clear next steps or evaluation notes with the applicant..."
                  />
                  <span className="field-hint">
                    Feedback is shown to the student in My Applications.
                  </span>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
};

export default ManageApplications;
