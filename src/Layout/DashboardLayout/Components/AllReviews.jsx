import React, { useCallback, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import LoadingDashboard from "../../../Components/LoadingDashboard";
import useAxiosSecure from "../../../Hooks/useAxiosSecure";
import {
  FiBook,
  FiRefreshCw,
  FiSearch,
  FiTrash2,
} from "react-icons/fi";
import {
  asList,
  Avatar,
  formatDate,
  Modal,
  Stars,
} from "./dashboardUtils";

const AllReviews = () => {
  const axiosSecure = useAxiosSecure();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const { data } = await axiosSecure.get("/reviews");
      setReviews(asList(data));
    } catch (error) {
      console.error("Failed to fetch reviews:", error);
      setLoadError("Could not load reviews.");
      Swal.fire({
        icon: "error",
        title: "Connection Error",
        text: "Could not load reviews. Please check your network.",
        confirmButtonColor: "#16a34a",
      });
    } finally {
      setLoading(false);
    }
  }, [axiosSecure]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const sortedReviews = useMemo(
    () =>
      [...reviews].sort((a, b) => {
        const da = new Date(a.date || a.reviewDate || 0).getTime();
        const db = new Date(b.date || b.reviewDate || 0).getTime();
        return db - da;
      }),
    [reviews]
  );

  const ratingSummary = useMemo(() => {
    const total = reviews.length;
    const counts = [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: reviews.filter((review) => Number(review.rating) === star).length,
    }));
    const avg = total
      ? (
          reviews.reduce((sum, review) => sum + (Number(review.rating) || 0), 0) /
          total
        ).toFixed(1)
      : "0.0";
    const positive = reviews.filter((review) => Number(review.rating) >= 4).length;
    return { total, counts, avg, positive };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return sortedReviews.filter((review) => {
      const haystack = [
        review.userName,
        review.userEmail,
        review.universityName,
        review.scholarshipName,
        review.comment,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      const matchesSearch = !query || haystack.includes(query);
      const matchesRating =
        ratingFilter === "all" || Number(review.rating) === parseInt(ratingFilter, 10);
      return matchesSearch && matchesRating;
    });
  }, [sortedReviews, searchTerm, ratingFilter]);

  const handleDelete = async () => {
    if (!deleteTarget?._id) return;
    setDeleting(true);
    try {
      await axiosSecure.delete(`/reviews/${deleteTarget._id}`);
      setReviews((prev) => prev.filter((review) => review._id !== deleteTarget._id));
      setDeleteTarget(null);
      Swal.fire({
        icon: "success",
        title: "Review Removed",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 2400,
      });
    } catch (error) {
      console.error("Failed to delete review:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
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
      <title>All Reviews | ScholarPoint</title>
      <div className="page-head">
        <div>
          <span className="eyebrow">Community</span>
          <h1>All reviews</h1>
          <p className="page-sub">
            Read and moderate scholarship reviews submitted by students. Search
            by reviewer or target, then filter by rating.
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={fetchReviews}
          >
            <FiRefreshCw className="icon" />
            Refresh
          </button>
        </div>
      </div>

      <div className="moderator-reviews-layout">
        <aside className="stack" style={{ position: "sticky", top: 78 }}>
          <section className="card" aria-labelledby="ratingSummaryTitle">
            <div className="card-header">
              <div>
                <h2 className="card-title" id="ratingSummaryTitle">
                  Rating summary
                </h2>
                <p className="card-sub">Across all published reviews</p>
              </div>
            </div>
            <div className="card-body">
              <div
                className="rating-big"
                style={{
                  display: "flex",
                  alignItems: "baseline",
                  gap: 8,
                  textAlign: "left",
                  marginBottom: 12,
                }}
              >
                <strong>{ratingSummary.avg}</strong>
                <div>
                  <Stars rating={Math.round(Number(ratingSummary.avg))} />
                  <span style={{ display: "block", marginTop: 1 }}>
                    {ratingSummary.total} review
                    {ratingSummary.total === 1 ? "" : "s"}
                  </span>
                </div>
              </div>
              <div className="rating-bars">
                {ratingSummary.counts.map(({ star, count }) => {
                  const width = ratingSummary.total
                    ? (count / ratingSummary.total) * 100
                    : 0;
                  return (
                    <div className="rating-row" key={star}>
                      <span>{star} star</span>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{
                            width: `${width}%`,
                            "--bar": count > 0 ? "#f5b301" : "#cbd5e1",
                          }}
                        />
                      </div>
                      <span className="bar-row-val">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="card-footer">
              {ratingSummary.total
                ? `${ratingSummary.positive} of ${ratingSummary.total} reviews are 4 stars or higher.`
                : "Ratings are 1-5 and appear as students share their experiences."}
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Moderation note</h2>
              </div>
            </div>
            <div className="card-body">
              <p className="detail-note" style={{ margin: 0 }}>
                Moderators can remove a review after confirming. Deleting a
                review is permanent and updates the public rating summary
                immediately.
              </p>
            </div>
          </section>
        </aside>

        <div style={{ minWidth: 0 }}>
          <div className="toolbar">
            <div className="search-field">
              <FiSearch className="icon" />
              <input
                className="input"
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by reviewer, email, scholarship, or university..."
                aria-label="Search reviews"
              />
            </div>
          </div>

          <div
            className="filter-chips"
            style={{ marginBottom: 14 }}
            role="group"
            aria-label="Filter reviews by rating"
          >
            <button
              type="button"
              className={`chip ${ratingFilter === "all" ? "is-active" : ""}`.trim()}
              onClick={() => setRatingFilter("all")}
              aria-pressed={ratingFilter === "all"}
            >
              All ratings
            </button>
            {[5, 4, 3, 2, 1].map((star) => (
              <button
                type="button"
                key={star}
                className={`chip ${
                  ratingFilter === String(star) ? "is-active" : ""
                }`.trim()}
                onClick={() => setRatingFilter(String(star))}
                aria-pressed={ratingFilter === String(star)}
              >
                {star} star
              </button>
            ))}
          </div>

          <div className="review-mod-list">
            {filteredReviews.map((review) => (
              <article className="card review-mod-card" key={review._id}>
                <div className="review-mod-top">
                  <div className="review-mod-who">
                    <Avatar
                      name={review.userName}
                      photo={review.userPhoto}
                      size="avatar-sm"
                    />
                    <div>
                      <strong>{review.userName || "Student reviewer"}</strong>
                      <span>{review.userEmail || "No email available"}</span>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <Stars rating={review.rating} small />
                    <button
                      type="button"
                      className="icon-btn row-action is-rose"
                      onClick={() => setDeleteTarget(review)}
                      aria-label={`Delete review by ${
                        review.userName || "student"
                      }`}
                      title="Delete review"
                    >
                      <FiTrash2 className="icon" />
                    </button>
                  </div>
                </div>
                <p className="review-mod-body">
                  {review.comment || "No comment provided."}
                </p>
                <div className="review-mod-foot">
                  <span className="review-mod-target">
                    <FiBook
                      className="icon"
                      style={{
                        width: 12,
                        height: 12,
                        color: "var(--muted-2)",
                      }}
                    />
                    <strong>
                      {review.scholarshipName || "Scholarship review"}
                    </strong>{" "}
                    · {review.universityName || "University"}
                  </span>
                  <span className="review-mod-target">
                    {formatDate(review.date || review.reviewDate)}
                  </span>
                </div>
              </article>
            ))}
          </div>

          {!filteredReviews.length ? (
            <div
              className="card table-empty"
              style={{ borderRadius: 14 }}
            >
              <strong>
                {loadError
                  ? "Unable to load reviews"
                  : reviews.length
                  ? "No reviews match those filters"
                  : "No reviews yet"}
              </strong>
              {loadError
                ? "Refresh the page or try again."
                : "Try another search term or rating filter."}
            </div>
          ) : null}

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
        </div>
      </div>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        title="Delete review?"
        subtitle="This mirrors the existing moderator review deletion."
        size="modal-sm"
        labelledBy="deleteModeratorReviewTitle"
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
            Are you sure you want to remove the review by{" "}
            <strong>{deleteTarget?.userName || "this student"}</strong>? It will
            disappear from this list and from the public scholarship page.
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default AllReviews;
