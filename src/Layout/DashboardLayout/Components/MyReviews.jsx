import React, { useCallback, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router";
import useAuth from "../../../Hooks/useAuth";
import useAxiosSecure from "../../../Hooks/useAxiosSecure";
import LoadingDashboard from "../../../Components/LoadingDashboard";
import {
  FiClipboard,
  FiEdit2,
  FiSearch,
  FiStar,
  FiTrash2,
} from "react-icons/fi";
import {
  asList,
  formatDate,
  getAppStatus,
  Modal,
  Stars,
} from "./dashboardUtils";

const MyReviews = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const navigate = useNavigate();
  const [reviews, setReviews] = useState([]);
  const [missingCount, setMissingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [editReview, setEditReview] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchReviews = useCallback(async () => {
    if (!user?.email) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setLoadError("");
    const [reviewsResult, appsResult] = await Promise.allSettled([
      axiosSecure.get(`/reviews/${user.email}`),
      axiosSecure.get(`/applications/user/${user.email}`),
    ]);

    if (reviewsResult.status === "fulfilled") {
      const reviewList = asList(reviewsResult.value.data);
      setReviews(reviewList);
      const applications =
        appsResult.status === "fulfilled"
          ? asList(appsResult.value.data)
          : [];
      const approvedApps = applications.filter(
        (app) => getAppStatus(app) === "completed"
      );
      const reviewedKeys = new Set();
      reviewList.forEach((review) => {
        if (review.scholarshipName) reviewedKeys.add(review.scholarshipName);
        if (review.scholarshipId) reviewedKeys.add(review.scholarshipId);
      });
      const missing = approvedApps.filter((app) => {
        const byId = app.scholarshipId && reviewedKeys.has(app.scholarshipId);
        const byName =
          app.scholarshipName && reviewedKeys.has(app.scholarshipName);
        return !byId && !byName;
      }).length;
      setMissingCount(missing);
    } else {
      console.error("Failed to fetch reviews:", reviewsResult.reason);
      setLoadError("Failed to load your reviews.");
    }
    setLoading(false);
  }, [axiosSecure, user?.email]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const summary = useMemo(() => {
    const total = reviews.length;
    const avg = total
      ? (
          reviews.reduce((sum, review) => sum + (Number(review.rating) || 0), 0) /
          total
        ).toFixed(1)
      : "0.0";
    return { total, avg };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return [...reviews]
      .sort((a, b) => {
        const da = new Date(a.date || a.reviewDate || 0).getTime();
        const db = new Date(b.date || b.reviewDate || 0).getTime();
        return db - da;
      })
      .filter((review) => {
        const haystack = [
          review.scholarshipName,
          review.universityName,
          review.comment,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        const matchesSearch = !query || haystack.includes(query);
        const matchesRating =
          ratingFilter === "all" ||
          Number(review.rating) === parseInt(ratingFilter, 10);
        return matchesSearch && matchesRating;
      });
  }, [reviews, searchTerm, ratingFilter]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editReview?._id) return;
    const comment = (editReview.comment || "").trim();
    if (!comment) {
      Swal.fire({
        icon: "info",
        title: "Note",
        text: "Please add a comment for your review.",
        confirmButtonColor: "#16a34a",
      });
      return;
    }
    setSaving(true);
    try {
      const rating = parseInt(editReview.rating, 10);
      await axiosSecure.patch(`/reviews/${editReview._id}`, { comment, rating });
      setReviews((prev) =>
        prev.map((review) =>
          review._id === editReview._id
            ? { ...review, comment, rating }
            : review
        )
      );
      setEditReview(null);
      Swal.fire({
        icon: "success",
        title: "Updated!",
        text: "Your review has been updated.",
        confirmButtonColor: "#16a34a",
      });
    } catch (error) {
      console.error("Update review error:", error);
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: "Failed to update review.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget?._id) return;
    setDeleting(true);
    try {
      await axiosSecure.delete(`/reviews/${deleteTarget._id}`);
      setReviews((prev) =>
        prev.filter((review) => review._id !== deleteTarget._id)
      );
      setDeleteTarget(null);
      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "Your review has been deleted.",
        confirmButtonColor: "#16a34a",
      });
    } catch (error) {
      console.error("Delete review error:", error);
      Swal.fire({
        icon: "error",
        title: "Error!",
        text: "Failed to delete review.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingDashboard />;

  return (
    <div className="view is-active">
      <title>My Reviews | ScholarPoint</title>
      <div className="page-head">
        <div>
          <span className="eyebrow">Community</span>
          <h1>My reviews</h1>
          <p className="page-sub">
            Manage the feedback you have shared about scholarships. Reviews can
            be edited or removed at any time.
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate("/dashboard/my-applications")}
          >
            <FiClipboard className="icon" />
            Find an approved application
          </button>
        </div>
      </div>

      <div className="summary-strip" aria-label="My review summary">
        <span className="summary-item">
          <strong>{summary.avg}</strong> average rating
        </span>
        <span className="summary-item">
          <strong>{summary.total}</strong> reviews written
        </span>
        <span className="summary-item">
          <strong>{missingCount}</strong> approved application
          {missingCount === 1 ? "" : "s"} without a review yet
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
            placeholder="Search your reviews by scholarship or university..."
            aria-label="Search my reviews"
          />
        </div>
        <select
          className="select select-compact"
          value={ratingFilter}
          onChange={(e) => setRatingFilter(e.target.value)}
          aria-label="Filter my reviews by rating"
        >
          <option value="all">All ratings</option>
          {[5, 4, 3, 2, 1].map((star) => (
            <option key={star} value={String(star)}>
              {star} star
            </option>
          ))}
        </select>
      </div>

      {filteredReviews.length ? (
        <div className="review-grid">
          {filteredReviews.map((review) => (
            <article className="card student-review-card" key={review._id}>
              <div className="student-review-head">
                <div>
                  <h3>{review.scholarshipName || "Scholarship"}</h3>
                  <p>{review.universityName || "University"}</p>
                </div>
                <span className="pill pill-approved">
                  <span className="pill-dot" />
                  Published
                </span>
              </div>
              <div className="student-review-rating">
                <Stars rating={review.rating} small />
                <span>{Number(review.rating || 0).toFixed(1)}</span>
                <span>·</span>
                <span className="student-review-date">
                  {formatDate(review.date || review.reviewDate)}
                </span>
              </div>
              <p className="student-review-comment">
                {review.comment || "No comment provided."}
              </p>
              <div className="student-review-foot">
                <span
                  className="student-review-date"
                  title={review._id || undefined}
                >
                  Review ID:{" "}
                  {review._id
                    ? String(review._id).slice(-10)
                    : "—"}
                </span>
                <div className="action-row">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setEditReview({ ...review })}
                  >
                    <FiEdit2 className="icon" />
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => setDeleteTarget(review)}
                  >
                    <FiTrash2 className="icon" />
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="card table-empty" style={{ borderRadius: 14 }}>
          <strong>
            {loadError
              ? "Unable to load your reviews"
              : reviews.length
              ? "No reviews match those filters"
              : "No reviews yet"}
          </strong>
          {loadError
            ? "Refresh the page or try again."
            : reviews.length
            ? "Try another search term or rating filter."
            : "You haven't written any reviews yet. Approved applications can be reviewed from My applications."}
        </div>
      )}

      {reviews.length > 0 || loadError ? (
        <div
          className="table-foot"
          style={{
            paddingLeft: 2,
            paddingRight: 2,
            borderTop: 0,
          }}
        >
          <span>
            Showing {filteredReviews.length} of {reviews.length} reviews
          </span>
          <span>Newest first</span>
        </div>
      ) : null}

      <Modal
        open={Boolean(editReview)}
        onClose={() => {
          if (!saving) setEditReview(null);
        }}
        title="Edit review"
        subtitle={
          editReview
            ? `${editReview.scholarshipName || "Scholarship"} · ${
                editReview.universityName || "University"
              }`
            : ""
        }
        size="modal-sm"
        labelledBy="editReviewTitle"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setEditReview(null)}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="editStudentReviewForm"
              className="btn btn-primary"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save review"}
            </button>
          </>
        }
      >
        <form id="editStudentReviewForm" onSubmit={handleUpdate}>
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
                    const active = star <= Number(editReview?.rating || 0);
                    return (
                      <button
                        type="button"
                        key={star}
                        className={`star-btn ${active ? "is-on" : ""}`.trim()}
                        onClick={() =>
                          setEditReview((prev) => ({ ...prev, rating: star }))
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
                  {Number(editReview?.rating || 0)} out of 5
                </span>
              </div>
            </div>
            <div className="field" style={{ marginTop: 14 }}>
              <label htmlFor="editReviewComment">Comments</label>
              <textarea
                className="textarea"
                id="editReviewComment"
                value={editReview?.comment || ""}
                onChange={(e) =>
                  setEditReview((prev) => ({
                    ...prev,
                    comment: e.target.value,
                  }))
                }
                placeholder="Share your experience with this scholarship..."
                required
              />
            </div>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        title="Delete review?"
        subtitle="This action cannot be undone."
        size="modal-sm"
        labelledBy="deleteStudentReviewTitle"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setDeleteTarget(null)}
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
              {deleting ? "Deleting..." : "Delete review"}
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
            Are you sure you want to remove your review of{" "}
            <strong>{deleteTarget?.scholarshipName || "this scholarship"}</strong>
            ? It will also disappear from the public scholarship page.
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default MyReviews;
