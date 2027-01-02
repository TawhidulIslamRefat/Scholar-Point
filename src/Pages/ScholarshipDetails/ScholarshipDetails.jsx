import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import Swal from "sweetalert2";
import {
  FiArrowRight,
  FiAward,
  FiBook,
  FiBookOpen,
  FiCalendar,
  FiCheckCircle,
  FiChevronRight,
  FiClock,
  FiCreditCard,
  FiDollarSign,
  FiEdit3,
  FiEye,
  FiHome,
  FiLayers,
  FiLock,
  FiMapPin,
  FiMessageCircle,
  FiSend,
  FiShield,
  FiUser,
  FiZap,
} from "react-icons/fi";
import { FaUniversity } from "react-icons/fa";
import {
  BsShieldCheck,
  BsStar,
  BsStarFill,
  BsStarHalf,
  BsTrophy,
} from "react-icons/bs";
import useAuth from "../../Hooks/useAuth";
import useRole from "../../Hooks/useRole";
import Loading from "../../Components/Loading";
import useAxiosSecure from "../../Hooks/useAxiosSecure";
import TopScholarshipCard from "../Home/TopScholarships/TopScholarshipCard/TopScholarshipCard";
import "./ScholarshipDetails.css";

const DAY_MS = 24 * 60 * 60 * 1000;
const STAR_VALUES = [1, 2, 3, 4, 5];
const RATING_CAPTIONS = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very good",
  5: "Excellent",
};

const SECTIONS = [
  {
    id: "overview",
    label: "Overview",
    icon: <FiBook className="sdp-icon" aria-hidden="true" />,
  },
  {
    id: "funding",
    label: "Funding",
    icon: <FiCreditCard className="sdp-icon" aria-hidden="true" />,
  },
  {
    id: "details",
    label: "Key details",
    icon: <FiLayers className="sdp-icon" aria-hidden="true" />,
  },
  {
    id: "reviews",
    label: "Reviews",
    icon: <FiMessageCircle className="sdp-icon" aria-hidden="true" />,
  },
];

const parseDate = (value) => {
  if (!value) return null;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value === "string") {
    const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
    if (dateOnlyMatch) {
      const [, year, month, day] = dateOnlyMatch;
      const localDate = new Date(Number(year), Number(month) - 1, Number(day));
      return Number.isNaN(localDate.getTime()) ? null : localDate;
    }
  }

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const formatDate = (value, options, fallback = "Not specified") => {
  const date = parseDate(value);
  if (!date) return fallback;
  return date.toLocaleDateString("en-US", options);
};

const formatCurrency = (value) => {
  if (value === null || value === undefined || value === "") return "Not specified";
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "Not specified";
  return `$${amount.toLocaleString("en-US")}`;
};

const getFundingLabel = (category) => {
  if (!category) return "Funding information";
  const normalized = String(category).trim();

  if (/funding$/i.test(normalized)) return normalized;
  if (/fund$/i.test(normalized)) return normalized.replace(/fund$/i, "funding");
  if (/^partial$/i.test(normalized)) return "Partial funding";
  if (/^full$/i.test(normalized)) return "Full funding";
  return `${normalized} funding`;
};

const getDeadlineInfo = (deadlineValue) => {
  const date = parseDate(deadlineValue);
  if (!date) {
    return {
      value: "Not specified",
      label: "Deadline not specified",
      tone: "closed",
    };
  }

  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const deadlineStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const daysLeft = Math.round((deadlineStart.getTime() - todayStart.getTime()) / DAY_MS);
  const value = date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  if (daysLeft < 0) {
    return { value, label: "Deadline passed", tone: "closed" };
  }

  if (daysLeft === 0) {
    return { value, label: "Closes today", tone: "warning" };
  }

  if (daysLeft <= 7) {
    return {
      value,
      label: `Closes in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`,
      tone: "warning",
    };
  }

  return {
    value,
    label: `${daysLeft} day${daysLeft === 1 ? "" : "s"} left`,
    tone: "open",
  };
};

const getInitials = (name) => {
  if (!name) return "SP";
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SP";
  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
};

const ReviewAvatar = ({ src, name }) => {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || failedSrc === src) {
    return (
      <span className="sdp-avatar sdp-avatar-fallback" aria-hidden="true">
        {getInitials(name)}
      </span>
    );
  }

  return (
    <img
      className="sdp-avatar"
      src={src}
      alt=""
      width="42"
      height="42"
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
    />
  );
};

const ScholarshipDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { role, roleLoading } = useRole();
  const axiosSecure = useAxiosSecure();

  const [scholarship, setScholarship] = useState({});
  const [review, setReview] = useState([]);
  const [relatedScholarships, setRelatedScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState("overview");

  const [isReviewFormOpen, setIsReviewFormOpen] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewHover, setReviewHover] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const pageRef = useRef(null);
  const reviewFormRef = useRef(null);
  const reviewCommentRef = useRef(null);

  const isViewOnlyMode = role === "Admin" || role === "Moderator";
  const canApplyAndReview = Boolean(user) && !isViewOnlyMode;

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      setLoading(true);
      setScholarship({});
      setReview([]);
      setRelatedScholarships([]);
      setIsReviewFormOpen(false);
      setReviewComment("");
      setReviewRating(5);
      setReviewHover(0);
      setIsSubmittingReview(false);
      setActiveSection("overview");
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });

      try {
        const scholarshipRes = await axiosSecure.get(`/scholarships/${id}`);
        const scholarshipData = scholarshipRes.data;

        if (cancelled) return;
        setScholarship(scholarshipData || {});

        const [reviewResult, relatedResult] = await Promise.allSettled([
          axiosSecure.get(
            `/reviewsByName/${encodeURIComponent(scholarshipData.scholarshipName || "")}`
          ),
          axiosSecure.get(
            `/scholarships?scholarshipCategory=${encodeURIComponent(
              scholarshipData.scholarshipCategory || ""
            )}&limit=5`
          ),
        ]);

        if (cancelled) return;

        if (reviewResult.status === "fulfilled") {
          setReview(
            Array.isArray(reviewResult.value.data) ? reviewResult.value.data : []
          );
        } else {
          console.error("Failed to load reviews:", reviewResult.reason);
          setReview([]);
        }

        let relatedItems = [];
        if (relatedResult.status === "fulfilled") {
          const results = relatedResult.value.data?.result;
          relatedItems = Array.isArray(results)
            ? results.filter((item) => item._id !== id)
            : [];
        } else {
          console.error("Failed to load related scholarships:", relatedResult.reason);
        }

        if (relatedItems.length < 3 && !cancelled) {
          try {
            const fallbackRes = await axiosSecure.get("/scholarships?limit=100");
            const fallbackResults = fallbackRes.data?.result;
            if (Array.isArray(fallbackResults)) {
              const seenIds = new Set([id, ...relatedItems.map((item) => item._id)]);
              for (const item of fallbackResults) {
                if (relatedItems.length >= 3) break;
                if (!seenIds.has(item._id)) {
                  relatedItems.push(item);
                  seenIds.add(item._id);
                }
              }
            }
          } catch (fallbackErr) {
            console.error("Failed to load fallback related scholarships:", fallbackErr);
          }
        }

        if (cancelled) return;

        setRelatedScholarships(relatedItems.slice(0, 3));
      } catch (err) {
        if (!cancelled) {
          console.error(err);
          Swal.fire("Failed to load scholarship details", err.message);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [id, axiosSecure]);

  useEffect(() => {
    if (!canApplyAndReview) setIsReviewFormOpen(false);
  }, [canApplyAndReview]);

  useEffect(() => {
    if (loading || roleLoading) return undefined;

    const root = pageRef.current;
    if (!root) return undefined;

    const sections = SECTIONS.map((section) => root.querySelector(`#${section.id}`)).filter(
      Boolean
    );
    if (sections.length === 0) return undefined;

    let ticking = false;

    const updateActiveSection = () => {
      const activationOffset = 64 + 84;
      let currentId = sections[0].id;

      sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= activationOffset) {
          currentId = section.id;
        }
      });

      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) currentId = sections[sections.length - 1].id;

      setActiveSection((previous) => (previous === currentId ? previous : currentId));
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        updateActiveSection();
        ticking = false;
      });
    };

    updateActiveSection();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateActiveSection);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, [loading, roleLoading, scholarship._id]);

  useEffect(() => {
    if (!isReviewFormOpen) return undefined;

    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const frame = window.requestAnimationFrame(() => {
      reviewFormRef.current?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "nearest",
      });
      reviewCommentRef.current?.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [isReviewFormOpen]);

  const averageRating = useMemo(() => {
    if (review.length === 0) return "0.0";
    const total = review.reduce((sum, item) => sum + (Number(item.rating) || 0), 0);
    return (total / review.length).toFixed(1);
  }, [review]);

  const ratingCounts = useMemo(() => {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    review.forEach((item) => {
      const value = Number(item.rating);
      if (!Number.isFinite(value) || value <= 0) return;
      const bucket = Math.min(5, Math.max(1, Math.floor(value)));
      counts[bucket] += 1;
    });
    return counts;
  }, [review]);

  const deadlineInfo = useMemo(
    () => getDeadlineInfo(scholarship.applicationDeadline),
    [scholarship.applicationDeadline]
  );

  const renderStars = (rating) => {
    const safeRating = Math.max(0, Math.min(5, Number(rating) || 0));
    const fullStars = Math.floor(safeRating);
    const hasHalfStar = safeRating - fullStars >= 0.5;

    return Array.from({ length: 5 }, (_, index) => {
      if (index < fullStars) {
        return (
          <BsStarFill key={index} className="sdp-icon sdp-star" aria-hidden="true" />
        );
      }
      if (index === fullStars && hasHalfStar) {
        return (
          <BsStarHalf key={index} className="sdp-icon sdp-star" aria-hidden="true" />
        );
      }
      return (
        <BsStar
          key={index}
          className="sdp-icon sdp-star is-empty"
          aria-hidden="true"
        />
      );
    });
  };

  const scrollToSection = (event, sectionId) => {
    event.preventDefault();
    const target = pageRef.current?.querySelector(`#${sectionId}`);
    if (!target) return;

    const prefersReducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    target.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "start",
    });
    setActiveSection(sectionId);
  };

  const handleAddRating = async (event) => {
    event.preventDefault();

    const comment = reviewComment.trim();
    if (comment.length < 10) {
      Swal.fire(
        "Review too short",
        "Please add a short review (at least 10 characters).",
        "warning"
      );
      reviewCommentRef.current?.focus();
      return;
    }

    const reviewInfo = {
      scholarshipId: scholarship._id,
      scholarshipName: scholarship.scholarshipName,
      universityName: scholarship.universityName,
      userName: user?.displayName,
      userEmail: user?.email,
      userPhoto: user?.photoURL,
      rating: String(reviewRating),
      comment,
      date: new Date().toISOString(),
    };

    setIsSubmittingReview(true);

    try {
      await axiosSecure.post("/reviews", reviewInfo);
      setReview((previous) => [...previous, reviewInfo]);
      Swal.fire("Review Added ✅", "Thanks for your feedback!", "success");
      setReviewComment("");
      setReviewRating(5);
      setReviewHover(0);
      setIsReviewFormOpen(false);
    } catch (err) {
      console.error(err);
      Swal.fire("Error ❌", "Failed to add review", "error");
    } finally {
      setIsSubmittingReview(false);
    }
  };

  if (loading || roleLoading) {
    return <Loading />;
  }

  const fundingLabel = getFundingLabel(scholarship.scholarshipCategory);
  const locationText =
    [scholarship.universityCity, scholarship.universityCountry]
      .filter(Boolean)
      .join(", ") || "Location not specified";
  const rankNumber = Number(scholarship.universityWorldRank);
  const hasWorldRank = Number.isFinite(rankNumber) && rankNumber > 0;
  const totalPayable =
    (Number(scholarship.applicationFees) || 0) +
    (Number(scholarship.serviceCharge) || 0);

  const detailItems = [
    {
      label: "Degree",
      value: scholarship.degree || "Not specified",
      icon: <FiBookOpen className="sdp-icon" aria-hidden="true" />,
    },
    {
      label: "Subject",
      value: scholarship.subjectCategory || "Not specified",
      icon: <FiBook className="sdp-icon" aria-hidden="true" />,
    },
    {
      label: "Award type",
      value: scholarship.scholarshipCategory || "Not specified",
      icon: <FiAward className="sdp-icon" aria-hidden="true" />,
    },
    {
      label: "Tuition fees",
      value: formatCurrency(scholarship.tuitionFees),
      icon: <FiDollarSign className="sdp-icon" aria-hidden="true" />,
    },
    {
      label: "World university rank",
      value: hasWorldRank ? `#${rankNumber}` : "Not ranked",
      icon: <BsTrophy className="sdp-icon" aria-hidden="true" />,
    },
    {
      label: "Date posted",
      value: formatDate(scholarship.scholarshipPostDate, {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      icon: <FiCalendar className="sdp-icon" aria-hidden="true" />,
    },
  ];

  const relatedSubtitle = scholarship.scholarshipCategory
    ? `More ${fundingLabel.toLowerCase()} opportunities you may be eligible for.`
    : "Other scholarship opportunities you may be eligible for.";

  return (
    <div className="sdp-page" ref={pageRef}>
      <title>
        {scholarship.scholarshipName
          ? `${scholarship.scholarshipName} - Scholarship Details`
          : "Scholarship Details"}
      </title>

      {isViewOnlyMode && (
        <div className="sdp-admin-banner" role="status">
          <div className="site-container sdp-admin-banner-inner">
            <div className="sdp-admin-banner-copy">
              <span className="sdp-admin-banner-icon">
                <FiShield className="sdp-icon" aria-hidden="true" />
              </span>
              <strong>{role === "Admin" ? "Administrator view" : "Moderator view"}</strong>
              <span className="sdp-admin-sep" aria-hidden="true"></span>
              <span>Read-only access — applying and reviewing are disabled.</span>
            </div>
            <Link className="sdp-admin-banner-link" to="/dashboard/overview">
              Back to dashboard
              <FiArrowRight className="sdp-icon" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      <div className="sdp-page-top">
        <div className="site-container">
          <nav className="sdp-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">
              <FiHome className="sdp-icon" aria-hidden="true" />
              <span>Home</span>
            </Link>
            <FiChevronRight className="sdp-icon sdp-crumb-sep" aria-hidden="true" />
            <Link to="/all-scholarship">Scholarships</Link>
            <FiChevronRight className="sdp-icon sdp-crumb-sep" aria-hidden="true" />
            <span
              className="sdp-current"
              aria-current="page"
              title={scholarship.scholarshipName}
            >
              {scholarship.scholarshipName || "Scholarship details"}
            </span>
          </nav>

          <section className="sdp-hero" aria-labelledby="scholarshipTitle">
            <div className="sdp-hero-inner">
              <div className="sdp-hero-copy">
                <div className="sdp-hero-badges">
                  <span className="sdp-hero-pill sdp-hero-pill-funding">
                    <FiCreditCard className="sdp-icon" aria-hidden="true" />
                    {fundingLabel}
                  </span>
                  <span className="sdp-hero-pill sdp-hero-pill-verified">
                    <BsShieldCheck className="sdp-icon" aria-hidden="true" />
                    Verified listing
                  </span>
                </div>

                <h1 id="scholarshipTitle" className="sdp-hero-title">
                  {scholarship.scholarshipName || "Scholarship details"}
                </h1>

                <div className="sdp-hero-university">
                  <span className="sdp-hero-uni-icon">
                    <FaUniversity className="sdp-icon" aria-hidden="true" />
                  </span>
                  <strong>{scholarship.universityName || "University"}</strong>
                  <span className="sdp-hero-dot" aria-hidden="true"></span>
                  <span className="sdp-hero-location">
                    <FiMapPin className="sdp-icon" aria-hidden="true" />
                    {locationText}
                  </span>
                </div>

                <div className="sdp-hero-meta">
                  <div className="sdp-hero-rating">
                    <span className="sdp-stars" aria-hidden="true">
                      {renderStars(Number(averageRating))}
                    </span>
                    <span className="sdp-hero-rating-value">{averageRating}</span>
                    <a
                      className="sdp-hero-review-link"
                      href="#reviews"
                      onClick={(event) => scrollToSection(event, "reviews")}
                    >
                      {review.length > 0
                        ? `${review.length} review${review.length === 1 ? "" : "s"}`
                        : "No reviews yet"}
                    </a>
                  </div>

                  {hasWorldRank && (
                    <>
                      <span className="sdp-hero-meta-sep" aria-hidden="true"></span>
                      <span className="sdp-hero-rank">
                        <BsTrophy className="sdp-icon" aria-hidden="true" />
                        World rank <strong>#{rankNumber}</strong>
                      </span>
                    </>
                  )}
                </div>

                <div className="sdp-hero-facts">
                  <div className="sdp-hero-fact">
                    <span className="sdp-hero-fact-label">Degree</span>
                    <span className="sdp-hero-fact-value">
                      {scholarship.degree || "Not specified"}
                    </span>
                  </div>
                  <div className="sdp-hero-fact">
                    <span className="sdp-hero-fact-label">Subject</span>
                    <span className="sdp-hero-fact-value">
                      {scholarship.subjectCategory || "Not specified"}
                    </span>
                  </div>
                  <div className="sdp-hero-fact">
                    <span className="sdp-hero-fact-label">Award</span>
                    <span className="sdp-hero-fact-value">
                      {scholarship.scholarshipCategory || "Not specified"}
                    </span>
                  </div>
                </div>
              </div>

              <figure className="sdp-hero-media">
                {scholarship.universityImage && (
                  <img
                    src={scholarship.universityImage}
                    alt={
                      scholarship.universityName
                        ? `${scholarship.universityName} campus`
                        : "University campus"
                    }
                    width="1000"
                    height="750"
                    loading="eager"
                    decoding="async"
                  />
                )}
                <figcaption className="sdp-hero-media-caption">
                  <FiMapPin className="sdp-icon" aria-hidden="true" />
                  {locationText}
                </figcaption>
              </figure>
            </div>
          </section>
        </div>
      </div>

      <div className="site-container sdp-content-layout">
        <div className="sdp-content-main">
          <nav className="sdp-section-nav" aria-label="On this page">
            {SECTIONS.map(({ id: sectionId, label, icon }) => {
              const isActive = activeSection === sectionId;
              return (
                <a
                  key={sectionId}
                  href={`#${sectionId}`}
                  className={`sdp-section-link${isActive ? " is-active" : ""}`}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(event) => scrollToSection(event, sectionId)}
                >
                  {icon}
                  {label}
                  {sectionId === "reviews" && (
                    <span className="sdp-nav-count">{review.length}</span>
                  )}
                </a>
              );
            })}
          </nav>

          <section id="overview" className="sdp-panel" aria-labelledby="overviewTitle">
            <div className="sdp-panel-head">
              <div>
                <p className="sdp-kicker">Overview</p>
                <h2 id="overviewTitle" className="sdp-panel-title">
                  About this scholarship
                </h2>
              </div>
            </div>
            <p className="sdp-lead-copy">
              {scholarship.scholarshipDescription ||
                "No description is available for this scholarship."}
            </p>
          </section>

          <section
            id="funding"
            className="sdp-panel sdp-coverage-panel"
            aria-labelledby="fundingTitle"
          >
            <div className="sdp-coverage-head">
              <span className="sdp-coverage-icon">
                <FiCreditCard className="sdp-icon" aria-hidden="true" />
              </span>
              <div className="sdp-coverage-title">
                <p className="sdp-kicker">Funding</p>
                <h2 id="fundingTitle" className="sdp-panel-title">
                  Stipend &amp; coverage
                </h2>
              </div>
              <span className="sdp-coverage-badge">
                <FiAward className="sdp-icon" aria-hidden="true" />
                {fundingLabel}
              </span>
            </div>
            <p className="sdp-coverage-copy">
              {scholarship.stipendCoverage ||
                "Stipend and coverage details are not available for this scholarship."}
            </p>
          </section>

          <section id="details" className="sdp-panel" aria-labelledby="detailsTitle">
            <div className="sdp-panel-head">
              <div>
                <p className="sdp-kicker">At a glance</p>
                <h2 id="detailsTitle" className="sdp-panel-title">
                  Key details
                </h2>
                <p className="sdp-panel-sub">
                  Program, tuition and recognition information for this scholarship.
                </p>
              </div>
            </div>

            <div className="sdp-details-grid">
              {detailItems.map(({ label, value, icon }) => (
                <div className="sdp-detail-tile" key={label}>
                  <span className="sdp-detail-icon">{icon}</span>
                  <div>
                    <p className="sdp-detail-label">{label}</p>
                    <p className="sdp-detail-value">{value}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section id="reviews" className="sdp-panel" aria-labelledby="reviewsTitle">
            <div className="sdp-panel-head">
              <div>
                <p className="sdp-kicker">Community</p>
                <h2 id="reviewsTitle" className="sdp-panel-title">
                  Student reviews
                </h2>
                <p className="sdp-panel-sub">
                  Real experiences from students who explored this opportunity.
                </p>
              </div>

              {!isViewOnlyMode && !user && (
                <Link className="sdp-btn-text" to="/login">
                  <FiEdit3 className="sdp-icon" aria-hidden="true" />
                  Log in to review
                </Link>
              )}

              {canApplyAndReview && (
                <button
                  type="button"
                  className="sdp-btn-text"
                  onClick={() => setIsReviewFormOpen((open) => !open)}
                  aria-expanded={isReviewFormOpen}
                  aria-controls="reviewFormWrap"
                >
                  <FiEdit3 className="sdp-icon" aria-hidden="true" />
                  {isReviewFormOpen ? "Close review form" : "Write a review"}
                </button>
              )}
            </div>

            <div className="sdp-rating-summary">
              <div className="sdp-rating-score">
                <div className="sdp-rating-big">{averageRating}</div>
                <div className="sdp-stars" aria-hidden="true">
                  {renderStars(Number(averageRating))}
                </div>
                <p>
                  Based on {review.length} review{review.length === 1 ? "" : "s"}
                </p>
              </div>

              <div className="sdp-rating-bars">
                {[5, 4, 3, 2, 1].map((number) => {
                  const count = ratingCounts[number] || 0;
                  const percent =
                    review.length > 0 ? Math.round((count / review.length) * 100) : 0;
                  return (
                    <div className="sdp-rating-bar-row" key={number}>
                      <span>{number}</span>
                      <BsStarFill
                        className="sdp-icon sdp-star"
                        aria-hidden="true"
                      />
                      <span className="sdp-bar" aria-hidden="true">
                        <span
                          className="sdp-bar-fill"
                          style={{ width: `${percent}%` }}
                        />
                      </span>
                      <span className="sdp-bar-pct">{percent}%</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="sdp-review-list">
              {review.map((item, index) => {
                const numericRating = Number(item.rating);
                const safeRating = Number.isFinite(numericRating)
                  ? Math.max(0, Math.min(5, numericRating))
                  : 0;
                return (
                  <article
                    className="sdp-review-card"
                    key={item._id || `${item.userEmail || "review"}-${index}`}
                  >
                    <div className="sdp-review-top">
                      <ReviewAvatar src={item.userPhoto} name={item.userName} />
                      <div className="sdp-review-meta">
                        <h3 className="sdp-review-name">
                          {item.userName || "ScholarPoint student"}
                        </h3>
                        <p className="sdp-review-date">
                          {formatDate(
                            item.date,
                            { month: "long", day: "numeric", year: "numeric" },
                            "Recently"
                          )}
                        </p>
                      </div>
                      <span
                        className="sdp-review-score"
                        aria-label={`Rated ${safeRating.toFixed(1)} out of 5`}
                      >
                        <BsStarFill className="sdp-icon" aria-hidden="true" />
                        {safeRating.toFixed(1)}
                      </span>
                    </div>
                    <p className="sdp-review-body">
                      {item.comment || "No comment provided."}
                    </p>
                  </article>
                );
              })}

              {review.length === 0 && (
                <div className="sdp-empty-reviews">
                  <div className="sdp-empty-icon">
                    <FiMessageCircle className="sdp-icon" aria-hidden="true" />
                  </div>
                  <h3>No reviews yet</h3>
                  <p>Be the first to share your experience!</p>
                </div>
              )}
            </div>

            {canApplyAndReview && isReviewFormOpen && (
              <div className="sdp-review-form-wrap" id="reviewFormWrap" ref={reviewFormRef}>
                <form className="sdp-review-form" onSubmit={handleAddRating}>
                  <div className="sdp-form-head">
                    <h3>Share your experience</h3>
                    <p>Help other students understand the application process.</p>
                  </div>

                  <fieldset className="sdp-star-field">
                    <legend>Your rating</legend>
                    <div className="sdp-star-input-row">
                      <div className="sdp-star-input">
                        {STAR_VALUES.map((value) => {
                          const highlightedValue = reviewHover || reviewRating;
                          return (
                            <label
                              key={value}
                              className={`sdp-star-input-label${
                                value <= highlightedValue ? " is-on" : ""
                              }`}
                              onMouseEnter={() => setReviewHover(value)}
                              onMouseLeave={() => setReviewHover(0)}
                            >
                              <input
                                type="radio"
                                name="rating"
                                value={value}
                                checked={reviewRating === value}
                                onChange={() => setReviewRating(value)}
                              />
                              <BsStarFill
                                className="sdp-icon sdp-star-input-icon"
                                aria-hidden="true"
                              />
                              <span className="sdp-sr-only">
                                {value} star{value > 1 ? "s" : ""}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                      <span className="sdp-star-caption">
                        {RATING_CAPTIONS[reviewHover || reviewRating]}
                      </span>
                    </div>
                  </fieldset>

                  <div className="sdp-form-field">
                    <label htmlFor="reviewComment">Your experience</label>
                    <textarea
                      id="reviewComment"
                      name="comment"
                      rows="4"
                      placeholder="Tell us about the scholarship application process..."
                      required
                      minLength={10}
                      value={reviewComment}
                      onChange={(event) => setReviewComment(event.target.value)}
                      ref={reviewCommentRef}
                    />
                  </div>

                  <div className="sdp-form-actions">
                    <button
                      type="submit"
                      className="sdp-btn sdp-btn-primary"
                      disabled={isSubmittingReview}
                    >
                      <FiSend className="sdp-icon" aria-hidden="true" />
                      {isSubmittingReview ? "Submitting..." : "Submit review"}
                    </button>
                    <p className="sdp-form-hint">
                      Posting as {user?.displayName || user?.email || "Student"}. Your review
                      will appear on this page.
                    </p>
                  </div>
                </form>
              </div>
            )}
          </section>
        </div>

        <aside className="sdp-apply-rail" aria-label="Application summary">
          <div className="sdp-apply-card">
            <div className="sdp-apply-body">
              <div className="sdp-apply-fees">
                <div className="sdp-apply-head">
                  <span className="sdp-eyebrow">Application summary</span>
                  <span className="sdp-verified-chip">
                    <BsShieldCheck className="sdp-icon" aria-hidden="true" />
                    Verified
                  </span>
                </div>

                <div className="sdp-fee-row">
                  <span>Application fee</span>
                  <strong>{formatCurrency(scholarship.applicationFees ?? 0)}</strong>
                </div>
                <div className="sdp-fee-row">
                  <span>Service charge</span>
                  <strong>{formatCurrency(scholarship.serviceCharge ?? 0)}</strong>
                </div>
                <div className="sdp-fee-divider"></div>
                <div className="sdp-fee-total">
                  <span>Total payable</span>
                  <span className="sdp-amount">{formatCurrency(totalPayable)}</span>
                </div>
              </div>

              <div className="sdp-apply-action">
                <div className={`sdp-deadline-box is-${deadlineInfo.tone}`}>
                  <span className="sdp-deadline-icon">
                    <FiCalendar className="sdp-icon" aria-hidden="true" />
                  </span>
                  <div className="sdp-deadline-copy">
                    <p className="sdp-deadline-label">Application deadline</p>
                    <p className="sdp-deadline-value">{deadlineInfo.value}</p>
                    <span className="sdp-deadline-chip">
                      <FiClock className="sdp-icon" aria-hidden="true" />
                      {deadlineInfo.label}
                    </span>
                  </div>
                </div>

                {isViewOnlyMode ? (
                  <div className="sdp-admin-view">
                    <FiEye className="sdp-icon" aria-hidden="true" />
                    <p>
                      <strong>Read-only view.</strong> Applications and reviews are
                      disabled while you are in the {role.toLowerCase()} dashboard.
                    </p>
                  </div>
                ) : !user ? (
                  <>
                    <Link className="sdp-btn sdp-btn-primary" to="/login">
                      <FiUser className="sdp-icon" aria-hidden="true" />
                      Log in to apply
                      <FiArrowRight
                        className="sdp-icon sdp-btn-arrow"
                        aria-hidden="true"
                      />
                    </Link>
                    <p className="sdp-apply-helper">
                      New to ScholarPoint? <Link to="/register">Create an account</Link>
                    </p>
                  </>
                ) : (
                  <>
                    <Link className="sdp-btn sdp-btn-primary" to={`/checkout/${id}`}>
                      <FiZap className="sdp-icon" aria-hidden="true" />
                      Apply now
                      <FiArrowRight
                        className="sdp-icon sdp-btn-arrow"
                        aria-hidden="true"
                      />
                    </Link>
                    <p className="sdp-apply-helper">
                      You&apos;ll confirm your details on the next step.
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="sdp-apply-trust">
              <div className="sdp-trust-item">
                <FiCheckCircle className="sdp-icon" aria-hidden="true" />
                <span>Verified scholarship listing</span>
              </div>
              <div className="sdp-trust-item">
                <FiLock className="sdp-icon" aria-hidden="true" />
                <span>Secure application checkout</span>
              </div>
              <div className="sdp-trust-item">
                <FiMessageCircle className="sdp-icon" aria-hidden="true" />
                <span>
                  Questions? <Link to="/feedback">Visit Help &amp; Feedback</Link>
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <section className="sdp-related-section" aria-labelledby="relatedTitle">
        <div className="site-container">
          <div className="sdp-related-head">
            <div className="sdp-related-title-wrap">
              <span className="sdp-related-icon">
                <FiLayers className="sdp-icon" aria-hidden="true" />
              </span>
              <div>
                <p className="sdp-kicker">Explore more</p>
                <h2 id="relatedTitle" className="sdp-related-heading">
                  Similar scholarships
                </h2>
                <p className="sdp-related-sub">{relatedSubtitle}</p>
              </div>
            </div>
            <Link className="sdp-view-all" to="/all-scholarship">
              View all scholarships
              <FiArrowRight className="sdp-icon" aria-hidden="true" />
            </Link>
          </div>

          {relatedScholarships.length > 0 ? (
            <div className="sdp-related-grid">
              {relatedScholarships.map((item) => (
                <div className="sdp-related-card" key={item._id}>
                  <TopScholarshipCard scholarship={item} />
                </div>
              ))}
            </div>
          ) : (
            <p className="sdp-related-empty">
              No related scholarships found at this time.
            </p>
          )}
        </div>
      </section>
    </div>
  );
};

export default ScholarshipDetails;
