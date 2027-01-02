import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import Swal from "sweetalert2";
import useAuth from "../../../Hooks/useAuth";
import useRole from "../../../Hooks/useRole";
import LoadingDashboard from "../../../Components/LoadingDashboard";
import useAxiosSecure from "../../../Hooks/useAxiosSecure";
import {
  FiUsers,
  FiBook,
  FiGlobe,
  FiDollarSign,
  FiArrowRight,
  FiRefreshCw,
  FiClipboard,
  FiClock,
  FiCheckCircle,
  FiAlertTriangle,
  FiCreditCard,
  FiChevronRight,
  FiStar,
  FiPlus,
  FiActivity,
  FiAlertCircle,
} from "react-icons/fi";
import {
  asList,
  Avatar,
  formatDate,
  formatMoney,
  getAppStatus,
  normalizeRole,
  Stars,
  statusMeta,
  StatusPill,
  PaymentPill,
  relativeTime,
} from "./dashboardUtils";

const FUNDING_COLORS = {
  "Full Fund": "#16a34a",
  "Full Tuition": "#16a34a",
  Partial: "#60a5fa",
  "Self Fund": "#f5b301",
};

const buildDonutSegments = (entries, total) => {
  if (!total) return "#e3ece9 0 100%";
  let cursor = 0;
  return entries
    .map((entry) => {
      const start = cursor;
      const pct = (entry.count / total) * 100;
      cursor += pct;
      return `${entry.color} ${start.toFixed(2)}% ${Math.min(cursor, 100).toFixed(2)}%`;
    })
    .join(", ");
};

const EmptyRow = ({ colSpan, title, text }) => (
  <tr>
    <td colSpan={colSpan}>
      <div className="table-empty">
        <strong>{title}</strong>
        {text}
      </div>
    </td>
  </tr>
);

const Overview = () => {
  const { user } = useAuth();
  const { role, roleLoading } = useRole();
  const axiosSecure = useAxiosSecure();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [data, setData] = useState({
    users: [],
    scholarships: [],
    applications: [],
    reviews: [],
    analytics: {},
  });

  const userRole = normalizeRole(role);
  const userEmail = user?.email || "";
  const firstName = (user?.displayName || "Student").split(" ")[0];

  const fetchData = useCallback(async () => {
    if (!userRole) return;
    if (userRole === "student" && !userEmail) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      if (userRole === "admin") {
        const [usersRes, scholarshipsRes, analyticsRes] = await Promise.all([
          axiosSecure.get("/users"),
          axiosSecure.get("/scholarships"),
          axiosSecure.get("/analytics"),
        ]);
        setData({
          users: asList(usersRes.data),
          scholarships: asList(scholarshipsRes.data),
          analytics: analyticsRes.data || {},
          applications: [],
          reviews: [],
        });
      } else if (userRole === "moderator") {
        const [applicationsRes, reviewsRes] = await Promise.all([
          axiosSecure.get("/applications"),
          axiosSecure.get("/reviews"),
        ]);
        setData({
          applications: asList(applicationsRes.data),
          reviews: asList(reviewsRes.data),
          users: [],
          scholarships: [],
          analytics: {},
        });
      } else if (userRole === "student") {
        const [myApplicationsRes, myReviewsRes] = await Promise.all([
          axiosSecure.get(`/applications/user/${userEmail}`),
          axiosSecure.get(`/reviews/${userEmail}`),
        ]);
        setData({
          applications: asList(myApplicationsRes.data),
          reviews: asList(myReviewsRes.data),
          users: [],
          scholarships: [],
          analytics: {},
        });
      }
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
      setError("We couldn't load your dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [axiosSecure, userEmail, userRole]);

  useEffect(() => {
    if (!roleLoading && userRole) {
      fetchData();
    }
  }, [fetchData, roleLoading, userRole]);

  const adminStats = useMemo(() => {
    const users = data.users;
    const scholarships = data.scholarships;
    const countRole = (target) =>
      users.filter((u) => normalizeRole(u.role) === target).length;
    const students = countRole("student");
    const moderators = countRole("moderator");
    const admins = countRole("admin");

    const fullFund = scholarships.filter((s) =>
      /full/i.test(s.scholarshipCategory || "")
    ).length;
    const partial = scholarships.filter((s) =>
      /partial/i.test(s.scholarshipCategory || "")
    ).length;
    const other = scholarships.length - fullFund - partial;

    const countries = new Set(
      scholarships.map((s) => (s.universityCountry || "").trim()).filter(Boolean)
    );
    const universities = new Set(
      scholarships.map((s) => (s.universityName || "").trim()).filter(Boolean)
    );

    const fees =
      data.analytics?.totalFeesCollected ??
      data.analytics?.totalFees ??
      data.analytics?.totalRevenue ??
      0;

    return {
      students,
      moderators,
      admins,
      fullFund,
      partial,
      other,
      countries: countries.size,
      universities: universities.size,
      fees,
    };
  }, [data]);

  const adminFunding = useMemo(() => {
    const counts = data.scholarships.reduce((acc, item) => {
      const key = item.scholarshipCategory || "Other";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    const ordered = Object.entries(counts)
      .map(([name, count]) => ({
        name,
        count,
        color: FUNDING_COLORS[name] || "#cbd5e1",
      }))
      .sort((a, b) => b.count - a.count);
    return { ordered, segments: buildDonutSegments(ordered, data.scholarships.length) };
  }, [data.scholarships]);

  const adminRegions = useMemo(() => {
    const counts = data.scholarships.reduce((acc, item) => {
      const key = (item.universityCountry || "").trim() || "Other";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    const sorted = Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
    const top = sorted.slice(0, 4);
    const rest = sorted.slice(4).reduce((sum, item) => sum + item.count, 0);
    if (rest > 0) top.push({ name: "Other", count: rest });
    const max = Math.max(1, ...top.map((item) => item.count));
    const colors = ["#16a34a", "#60a5fa", "#f5b301", "#0a2540", "#cbd5e1"];
    return top.map((item, index) => ({
      ...item,
      color: colors[index % colors.length],
      width: (item.count / max) * 100,
    }));
  }, [data.scholarships]);

  const adminRoles = useMemo(() => {
    const total = data.users.length;
    const rows = [
      { key: "admin", label: "Administrators", count: adminStats.admins, color: "#0a2540" },
      { key: "moderator", label: "Moderators", count: adminStats.moderators, color: "#2563eb" },
      { key: "student", label: "Students", count: adminStats.students, color: "#16a34a" },
    ];
    const max = Math.max(1, ...rows.map((row) => row.count));
    return {
      total,
      rows: rows.map((row) => ({
        ...row,
        pct: total ? Math.round((row.count / total) * 100) : 0,
        width: (row.count / max) * 100,
      })),
    };
  }, [adminStats, data.users.length]);

  const deadlineWatch = useMemo(() => {
    const withDates = data.scholarships
      .map((item) => ({
        ...item,
        deadlineDate: item.applicationDeadline
          ? new Date(item.applicationDeadline)
          : null,
      }))
      .filter((item) => item.deadlineDate && !Number.isNaN(item.deadlineDate.getTime()));
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const upcoming = withDates.filter((item) => item.deadlineDate >= now);
    const pool = upcoming.length ? upcoming : withDates;
    return [...pool]
      .sort((a, b) => a.deadlineDate - b.deadlineDate)
      .slice(0, 4);
  }, [data.scholarships]);

  const recentUsers = useMemo(() => data.users.slice(0, 4), [data.users]);

  const moderatorStats = useMemo(() => {
    const apps = data.applications;
    const count = (status) =>
      apps.filter((app) => getAppStatus(app) === status).length;
    const total = apps.length;
    const counts = {
      pending: count("pending"),
      processing: count("processing"),
      completed: count("completed"),
      rejected: count("rejected"),
    };
    return { total, ...counts };
  }, [data.applications]);

  const pendingApplications = useMemo(
    () =>
      data.applications
        .filter((app) => getAppStatus(app) === "pending")
        .sort((a, b) => {
          const da = new Date(a.appliedDate || a.date || 0).getTime();
          const db = new Date(b.appliedDate || b.date || 0).getTime();
          return da - db;
        }),
    [data.applications]
  );

  const recentApplications = useMemo(
    () =>
      [...data.applications]
        .sort((a, b) => {
          const da = new Date(a.appliedDate || a.date || 0).getTime();
          const db = new Date(b.appliedDate || b.date || 0).getTime();
          return db - da;
        })
        .slice(0, 5),
    [data.applications]
  );

  const reviewSummary = useMemo(() => {
    const total = data.reviews.length;
    const counts = [1, 2, 3, 4, 5].map((star) => ({
      star,
      count: data.reviews.filter((review) => Number(review.rating) === star).length,
    }));
    const avg = total
      ? (data.reviews.reduce((sum, review) => sum + (Number(review.rating) || 0), 0) / total).toFixed(1)
      : "0.0";
    return { total, counts, avg };
  }, [data.reviews]);

  const studentStats = useMemo(() => {
    const apps = data.applications;
    const pending = apps.filter((app) => getAppStatus(app) === "pending").length;
    const approved = apps.filter((app) => getAppStatus(app) === "completed").length;
    const paid = apps.filter(
      (app) => (app.paymentStatus || "").toLowerCase() === "paid"
    ).length;
    const unpaidApps = apps.filter(
      (app) => (app.paymentStatus || "").toLowerCase() !== "paid"
    );
    const statusCounts = ["pending", "processing", "completed", "rejected"]
      .map((key) => ({
        key,
        count: apps.filter((app) => getAppStatus(app) === key).length,
        label: statusMeta(key).label,
        color: statusMeta(key).color,
      }))
      .filter((item) => item.count > 0);
    return {
      total: apps.length,
      pending,
      approved,
      paid,
      unpaidApps,
      statusCounts,
      donutSegments: buildDonutSegments(statusCounts, apps.length),
    };
  }, [data.applications]);

  const latestStudentReviews = useMemo(
    () =>
      [...data.reviews]
        .sort((a, b) => {
          const da = new Date(a.date || a.reviewDate || 0).getTime();
          const db = new Date(b.date || b.reviewDate || 0).getTime();
          return db - da;
        })
        .slice(0, 3),
    [data.reviews]
  );

  const handlePay = async (application) => {
    const paymentInfo = {
      applicationFees: application.applicationFees,
      applicationId: application._id,
      applicantEmail: application.applicantEmail || userEmail,
      scholarshipName: application.scholarshipName,
      universityName: application.universityName,
    };
    try {
      const res = await axiosSecure.post("/create-checkout-session", paymentInfo);
      window.location.assign(res.data.url);
    } catch (err) {
      console.error("Payment error:", err.response?.data || err.message);
      Swal.fire(
        "Payment Notice",
        "Encountered an issue redirecting to payment gateway.",
        "error"
      );
    }
  };

  const openApplication = (id) =>
    navigate("/dashboard/manage-applications", { state: { openAppId: id } });

  if (roleLoading || loading) {
    return <LoadingDashboard />;
  }

  const errorState = (
    <div className="page-head">
      <div>
        <span className="eyebrow">Dashboard</span>
        <h1>Something went wrong</h1>
        <p className="page-sub">{error}</p>
      </div>
      <div className="page-actions">
        <button type="button" className="btn btn-primary" onClick={fetchData}>
          <FiRefreshCw className="icon" /> Try again
        </button>
      </div>
    </div>
  );

  if (error) {
    return <>{errorState}</>;
  }

  const renderAdmin = () => (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Administration</span>
          <h1>Platform overview</h1>
          <p className="page-sub">
            Monitor the scholarship catalog, community growth, and application
            revenue from one operational view.
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate("/dashboard/manage-users")}
          >
            <FiUsers className="icon" />
            Manage users
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => navigate("/dashboard/add-scholarship")}
          >
            <FiPlus className="icon" />
            Add scholarship
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Total users</span>
            <span className="stat-icon">
              <FiUsers className="icon" />
            </span>
          </div>
          <div className="stat-value">{data.users.length}</div>
          <div className="stat-sub">
            {adminStats.students} students · {adminStats.moderators} moderators ·{" "}
            {adminStats.admins} admins
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Published scholarships</span>
            <span className="stat-icon is-navy">
              <FiBook className="icon" />
            </span>
          </div>
          <div className="stat-value">{data.scholarships.length}</div>
          <div className="stat-sub">
            {adminStats.fullFund} full fund · {adminStats.partial} partial ·{" "}
            {adminStats.other} other
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Host countries</span>
            <span className="stat-icon is-blue">
              <FiGlobe className="icon" />
            </span>
          </div>
          <div className="stat-value">{adminStats.countries}</div>
          <div className="stat-sub">
            {adminStats.universities} partner universities worldwide
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Fees collected</span>
            <span className="stat-icon">
              <FiDollarSign className="icon" />
            </span>
          </div>
          <div className="stat-value">${formatMoney(adminStats.fees)}</div>
          <div className="stat-sub">Application fees from paid submissions</div>
        </div>
      </div>

      <div className="grid-12">
        <section className="card span-8" aria-labelledby="portfolioTitle">
          <div className="card-header">
            <div>
              <h2 className="card-title" id="portfolioTitle">
                Scholarship portfolio
              </h2>
              <p className="card-sub">
                {data.scholarships.length} published listings across{" "}
                {adminStats.countries} countries
              </p>
            </div>
            <button
              type="button"
              className="card-link"
              onClick={() => navigate("/dashboard/manage-scholarships")}
            >
              View catalog <FiArrowRight className="icon" />
            </button>
          </div>
          <div className="card-body">
            <div className="portfolio-split">
              <div className="portfolio-col">
                <h3 className="sub-heading">By funding type</h3>
                {adminFunding.ordered.length ? (
                  <div className="donut-layout">
                    <div
                      className="donut"
                      style={{ "--segments": adminFunding.segments }}
                      role="img"
                      aria-label="Scholarship funding distribution"
                    >
                      <div className="donut-center">
                        <strong>{data.scholarships.length}</strong>
                        <span>Listings</span>
                      </div>
                    </div>
                    <div className="legend-list">
                      {adminFunding.ordered.map((entry) => (
                        <div className="legend-row" key={entry.name}>
                          <span
                            className="legend-dot"
                            style={{ "--dot": entry.color }}
                          />
                          <span className="legend-label">{entry.name}</span>
                          <span className="legend-value">{entry.count}</span>
                          <span className="legend-pct">
                            {data.scholarships.length
                              ? Math.round((entry.count / data.scholarships.length) * 100)
                              : 0}
                            %
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="page-sub">No scholarships published yet.</p>
                )}
              </div>
              <div className="portfolio-col">
                <h3 className="sub-heading">Top host regions</h3>
                {adminRegions.length ? (
                  <div className="bar-list">
                    {adminRegions.map((region) => (
                      <div className="bar-row" key={region.name}>
                        <span className="bar-row-label">{region.name}</span>
                        <div className="bar-track">
                          <div
                            className="bar-fill"
                            style={{ width: `${region.width}%`, "--bar": region.color }}
                          />
                        </div>
                        <span className="bar-row-val">{region.count}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="page-sub">No host regions yet.</p>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className="card span-4" aria-labelledby="roleMixTitle">
          <div className="card-header">
            <div>
              <h2 className="card-title" id="roleMixTitle">
                User roles
              </h2>
              <p className="card-sub">Account distribution</p>
            </div>
            <button
              type="button"
              className="card-link"
              onClick={() => navigate("/dashboard/manage-users")}
            >
              Manage
            </button>
          </div>
          <div className="card-body">
            <div className="role-mix-total">
              <strong>{adminRoles.total}</strong>
              <span>total accounts</span>
            </div>
            <div className="role-mix-list">
              {adminRoles.rows.map((row) => (
                <div className="role-mix-row" key={row.key}>
                  <span
                    className="legend-dot"
                    style={{ "--dot": row.color }}
                  />
                  <span className="legend-label">
                    {row.label} <span>{row.pct}%</span>
                  </span>
                  <span className="legend-value">{row.count}</span>
                  <div className="role-mix-track">
                    <div
                      className="role-mix-fill"
                      style={{ width: `${row.width}%`, "--bar": row.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="card-footer">Roles are assigned from Manage users.</div>
        </section>

        <section
          className="card span-8 table-card"
          aria-labelledby="recentUsersTitle"
        >
          <div className="card-header with-border">
            <div>
              <h2 className="card-title" id="recentUsersTitle">
                Recent users
              </h2>
              <p className="card-sub">Newest accounts in the community</p>
            </div>
            <button
              type="button"
              className="card-link"
              onClick={() => navigate("/dashboard/manage-users")}
            >
              View all <FiArrowRight className="icon" />
            </button>
          </div>
          <div className="table-scroll">
            <table className="d-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Email</th>
                  <th className="col-actions">View</th>
                </tr>
              </thead>
              <tbody>
                {recentUsers.length ? (
                  recentUsers.map((u) => {
                    const r = normalizeRole(u.role);
                    return (
                      <tr key={u._id || u.email}>
                        <td data-label="User" className="col-primary">
                          <div className="cell-main">
                            <Avatar name={u.name} photo={u.photo} size="avatar-sm" />
                            <div className="cell-text">
                              <span className="cell-title">{u.name || "Unnamed user"}</span>
                              <span className="cell-sub">
                                {r === "admin"
                                  ? "Administrator account"
                                  : r === "moderator"
                                  ? "Moderator account"
                                  : "Student account"}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td data-label="Role">
                          <span className={`pill pill-${r === "admin" ? "admin" : r === "moderator" ? "moderator" : "student"}`}>
                            <span className="pill-dot" />
                            {r === "admin" ? "Admin" : r === "moderator" ? "Moderator" : "Student"}
                          </span>
                        </td>
                        <td data-label="Email">{u.email}</td>
                        <td data-label="View" className="col-actions">
                          <button
                            type="button"
                            className="icon-btn row-action is-blue"
                            onClick={() => navigate("/dashboard/manage-users")}
                            aria-label={`View ${u.name || u.email}`}
                          >
                            <FiArrowRight className="icon" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <EmptyRow
                    colSpan={4}
                    title="No users yet"
                    text="New accounts will appear here."
                  />
                )}
              </tbody>
            </table>
          </div>
          <div className="card-footer">
            Showing {recentUsers.length} of {data.users.length} accounts
          </div>
        </section>

        <section className="card span-4" aria-labelledby="deadlinesTitle">
          <div className="card-header">
            <div>
              <h2 className="card-title" id="deadlinesTitle">
                Deadline watch
              </h2>
              <p className="card-sub">Next published deadlines</p>
            </div>
            <button
              type="button"
              className="card-link"
              onClick={() => navigate("/dashboard/manage-scholarships")}
            >
              Catalog
            </button>
          </div>
          {deadlineWatch.length ? (
            <div className="deadline-list">
              {deadlineWatch.map((item) => {
                const day = item.deadlineDate.toLocaleDateString("en-GB", {
                  day: "2-digit",
                });
                const month = item.deadlineDate.toLocaleDateString("en-GB", {
                  month: "short",
                });
                return (
                  <div className="deadline-row" key={item._id || item.scholarshipName}>
                    <div className="date-tile">
                      <strong>{day}</strong>
                      <span>{month}</span>
                    </div>
                    <div className="deadline-main">
                      <strong>{item.scholarshipName}</strong>
                      <span>
                        {item.universityName}
                        {item.universityCountry ? ` · ${item.universityCountry}` : ""}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="table-empty">
              <strong>No deadlines yet</strong>
              Published scholarship deadlines will appear here.
            </div>
          )}
          <div className="card-footer">Dates come from the published catalog.</div>
        </section>
      </div>
    </>
  );

  const renderModerator = () => {
    const totalApps = moderatorStats.total;
    const pipeline = [
      { key: "pending", label: "Pending", count: moderatorStats.pending, color: "#f5b301" },
      { key: "processing", label: "Processing", count: moderatorStats.processing, color: "#2563eb" },
      { key: "completed", label: "Approved", count: moderatorStats.completed, color: "#16a34a" },
      { key: "rejected", label: "Rejected", count: moderatorStats.rejected, color: "#dc2626" },
    ];
    return (
      <>
        <div className="page-head">
          <div>
            <span className="eyebrow">Moderation</span>
            <h1>Review workspace</h1>
            <p className="page-sub">
              Triage incoming applications, move candidates through review, and
              keep the community's reviews healthy.
            </p>
          </div>
          <div className="page-actions">
            <button type="button" className="btn btn-secondary" onClick={fetchData}>
              <FiRefreshCw className="icon" />
              Refresh data
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate("/dashboard/manage-applications")}
            >
              <FiClipboard className="icon" />
              Open queue
            </button>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-label">Total applications</span>
              <span className="stat-icon is-blue">
                <FiBook className="icon" />
              </span>
            </div>
            <div className="stat-value">{moderatorStats.total}</div>
            <div className="stat-sub">Across all scholarship programs</div>
          </div>
          <div className="stat-card is-warn">
            <div className="stat-top">
              <span className="stat-label">Pending review</span>
              <span className="stat-icon is-amber">
                <FiClock className="icon" />
              </span>
            </div>
            <div className="stat-value">{moderatorStats.pending}</div>
            <div className="stat-sub">Waiting for a first decision</div>
          </div>
          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-label">In processing</span>
              <span className="stat-icon is-blue">
                <FiRefreshCw className="icon" />
              </span>
            </div>
            <div className="stat-value">{moderatorStats.processing}</div>
            <div className="stat-sub">Currently being evaluated</div>
          </div>
          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-label">Approved</span>
              <span className="stat-icon">
                <FiCheckCircle className="icon" />
              </span>
            </div>
            <div className="stat-value">{moderatorStats.completed}</div>
            <div className="stat-sub">Completed with a positive outcome</div>
          </div>
        </div>

        <div className="mod-overview-grid">
          <section className="card" aria-labelledby="queueTitle">
            <div className="card-header with-border">
              <div>
                <h2 className="card-title" id="queueTitle">
                  Needs attention
                </h2>
                <p className="card-sub">Oldest pending applications in the queue</p>
              </div>
              <button
                type="button"
                className="card-link"
                onClick={() => navigate("/dashboard/manage-applications")}
              >
                View all <FiArrowRight className="icon" />
              </button>
            </div>
            {pendingApplications.length ? (
              <div className="queue-list">
                {pendingApplications.slice(0, 5).map((app) => (
                  <div className="queue-item" key={app._id || app.applicantEmail}>
                    <Avatar name={app.applicantName} size="avatar-sm" />
                    <div className="queue-main">
                      <strong>{app.applicantName || "Applicant"}</strong>
                      <span>
                        {app.scholarshipName}
                        {app.universityName ? ` · ${app.universityName}` : ""}
                      </span>
                    </div>
                    <span className="queue-date">
                      {relativeTime(app.appliedDate || app.date)}
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => openApplication(app._id)}
                    >
                      Review
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="table-empty">
                <strong>Queue is clear</strong>
                No pending applications need attention right now.
              </div>
            )}
            <div className="card-footer">
              <span>
                {Math.min(5, pendingApplications.length)} of{" "}
                {pendingApplications.length} pending applications shown
              </span>
              <span>Payment is tracked separately from review status</span>
            </div>
          </section>

          <div className="stack">
            <section className="card" aria-labelledby="pipelineTitle">
              <div className="card-header">
                <div>
                  <h2 className="card-title" id="pipelineTitle">
                    Application pipeline
                  </h2>
                  <p className="card-sub">
                    Status distribution across {totalApps} applications
                  </p>
                </div>
                <span className="pill pill-moderator">Live view</span>
              </div>
              <div className="card-body">
                <div
                  className="pipeline-bar"
                  role="img"
                  aria-label="Application pipeline status distribution"
                >
                  {pipeline
                    .filter((item) => item.count > 0)
                    .map((item) => (
                      <span
                        key={item.key}
                        className="pipeline-seg"
                        style={{
                          width: `${totalApps ? (item.count / totalApps) * 100 : 0}%`,
                          "--seg": item.color,
                        }}
                      />
                    ))}
                </div>
                <div className="pipeline-legend">
                  {pipeline.map((item) => (
                    <div className="pipeline-stat" key={item.key}>
                      <span className="pipeline-stat-top">
                        <span
                          className="legend-dot"
                          style={{ "--dot": item.color }}
                        />
                        {item.label}
                      </span>
                      <strong>{item.count}</strong>
                      <span>
                        {totalApps ? ((item.count / totalApps) * 100).toFixed(0) : 0}% of total
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="card-footer">
                <span>Moderators update status per application.</span>
                <button
                  type="button"
                  className="card-link"
                  onClick={() => navigate("/dashboard/manage-applications")}
                >
                  Manage
                </button>
              </div>
            </section>

            <section className="card" aria-labelledby="reviewsHealthTitle">
              <div className="card-header">
                <div>
                  <h2 className="card-title" id="reviewsHealthTitle">
                    Review quality
                  </h2>
                  <p className="card-sub">
                    Community feedback across {reviewSummary.total} reviews
                  </p>
                </div>
                <button
                  type="button"
                  className="card-link"
                  onClick={() => navigate("/dashboard/all-reviews")}
                >
                  All reviews
                </button>
              </div>
              <div className="card-body">
                <div
                  className="review-rating-summary"
                  style={{ paddingBottom: 0, marginBottom: 0, borderBottom: 0 }}
                >
                  <div className="rating-big">
                    <strong>{reviewSummary.avg}</strong>
                    <span>
                      {reviewSummary.total} review{reviewSummary.total === 1 ? "" : "s"}
                    </span>
                  </div>
                  <div className="rating-bars">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count =
                        reviewSummary.counts.find((c) => c.star === star)?.count || 0;
                      const width = reviewSummary.total
                        ? (count / reviewSummary.total) * 100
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
              </div>
            </section>
          </div>
        </div>

        <section
          className="card table-card"
          style={{ marginTop: 15 }}
          aria-labelledby="recentDecisionsTitle"
        >
          <div className="card-header with-border">
            <div>
              <h2 className="card-title" id="recentDecisionsTitle">
                Recently updated applications
              </h2>
              <p className="card-sub">The latest status movements in the queue</p>
            </div>
            <button
              type="button"
              className="card-link"
              onClick={() => navigate("/dashboard/manage-applications")}
            >
              Manage applications <FiArrowRight className="icon" />
            </button>
          </div>
          <div className="table-scroll">
            <table className="d-table">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Scholarship</th>
                  <th>Payment</th>
                  <th>Status</th>
                  <th className="col-actions">Open</th>
                </tr>
              </thead>
              <tbody>
                {recentApplications.length ? (
                  recentApplications.map((app) => (
                    <tr key={app._id || app.applicantEmail}>
                      <td data-label="Applicant" className="col-primary">
                        <div className="cell-main">
                          <Avatar name={app.applicantName} size="avatar-sm" />
                          <div className="cell-text">
                            <span className="cell-title">
                              {app.applicantName || "Applicant"}
                            </span>
                            <span className="cell-sub">
                              Applied {formatDate(app.appliedDate || app.date)}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td data-label="Scholarship">
                        <div className="cell-text">
                          <span className="cell-title">{app.scholarshipName}</span>
                          <span className="cell-sub">{app.universityName}</span>
                        </div>
                      </td>
                      <td data-label="Payment">
                        <PaymentPill status={app.paymentStatus} />
                      </td>
                      <td data-label="Status">
                        <StatusPill status={getAppStatus(app)} />
                      </td>
                      <td data-label="Open" className="col-actions">
                        <button
                          type="button"
                          className="icon-btn row-action is-blue"
                          onClick={() => openApplication(app._id)}
                          aria-label={`Open ${app.applicantName || "application"}`}
                        >
                          <FiArrowRight className="icon" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <EmptyRow
                    colSpan={5}
                    title="No applications yet"
                    text="New student submissions will appear here."
                  />
                )}
              </tbody>
            </table>
          </div>
        </section>
      </>
    );
  };

  const renderStudent = () => {
    const { unpaidApps } = studentStats;
    const firstUnpaid = unpaidApps[0];
    return (
      <>
        <div className="page-head">
          <div>
            <span className="eyebrow">Student hub</span>
            <h1>Welcome back, {firstName}</h1>
            <p className="page-sub">
              Keep track of every application, settle outstanding fees, and
              share reviews once a decision arrives.
            </p>
          </div>
          <div className="page-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => navigate("/dashboard/my-reviews")}
            >
              <FiStar className="icon" />
              My reviews
            </button>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => navigate("/dashboard/my-applications")}
            >
              <FiClipboard className="icon" />
              My applications
            </button>
          </div>
        </div>

        {firstUnpaid ? (
          <div className="callout">
            <span className="callout-icon">
              <FiAlertTriangle className="icon" />
            </span>
            <div className="callout-main">
              <strong>
                {unpaidApps.length} application{unpaidApps.length === 1 ? " is" : "s are"}{" "}
                waiting for {unpaidApps.length === 1 ? "its fee" : "their fees"}
              </strong>
              <span>
                {firstUnpaid.scholarshipName} needs a $
                {formatMoney(firstUnpaid.applicationFees)} payment before the review
                team can continue.
              </span>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => handlePay(firstUnpaid)}
            >
              <FiCreditCard className="icon" />
              Pay ${formatMoney(firstUnpaid.applicationFees)}
            </button>
          </div>
        ) : null}

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-label">Total applied</span>
              <span className="stat-icon is-navy">
                <FiClipboard className="icon" />
              </span>
            </div>
            <div className="stat-value">{studentStats.total}</div>
            <div className="stat-sub">Scholarship applications submitted</div>
          </div>
          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-label">Pending review</span>
              <span className="stat-icon is-amber">
                <FiClock className="icon" />
              </span>
            </div>
            <div className="stat-value">{studentStats.pending}</div>
            <div className="stat-sub">
              {unpaidApps.length
                ? `${unpaidApps.length} still need${unpaidApps.length === 1 ? "s" : ""} a fee payment`
                : "Waiting for moderator review"}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-label">Approved</span>
              <span className="stat-icon">
                <FiCheckCircle className="icon" />
              </span>
            </div>
            <div className="stat-value">{studentStats.approved}</div>
            <div className="stat-sub">You can leave a review for approved items</div>
          </div>
          <div className="stat-card">
            <div className="stat-top">
              <span className="stat-label">Fees settled</span>
              <span className="stat-icon is-blue">
                <FiCreditCard className="icon" />
              </span>
            </div>
            <div className="stat-value">{studentStats.paid}</div>
            <div className="stat-sub">
              Payments confirmed for {studentStats.paid} of {studentStats.total}{" "}
              applications
            </div>
          </div>
        </div>

        <div className="grid-12">
          <section className="card span-8" aria-labelledby="myAppsOverviewTitle">
            <div className="card-header with-border">
              <div>
                <h2 className="card-title" id="myAppsOverviewTitle">
                  My applications
                </h2>
                <p className="card-sub">Latest submissions and their current stage</p>
              </div>
              <button
                type="button"
                className="card-link"
                onClick={() => navigate("/dashboard/my-applications")}
              >
                View all <FiArrowRight className="icon" />
              </button>
            </div>
            {data.applications.length ? (
              <div className="app-list">
                {data.applications.slice(0, 4).map((app) => {
                  const paid = (app.paymentStatus || "").toLowerCase() === "paid";
                  return (
                    <button
                      type="button"
                      className="app-row"
                      key={app._id}
                      onClick={() =>
                        navigate("/dashboard/my-applications", {
                          state: { openAppId: app._id },
                        })
                      }
                    >
                      <span className="app-row-main">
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
                        <span className="cell-text">
                          <span className="cell-title">{app.scholarshipName}</span>
                          <span className="cell-sub">
                            {app.universityName}
                            {app.subjectCategory ? ` · ${app.subjectCategory}` : ""}
                          </span>
                        </span>
                      </span>
                      <StatusPill status={getAppStatus(app)} />
                      <span className="app-row-fee">
                        ${formatMoney(app.applicationFees)}
                        <span className={paid ? "" : "is-unpaid"}>
                          {paid ? "Payment confirmed" : "Awaiting fee"}
                        </span>
                      </span>
                      <FiChevronRight className="icon app-row-chevron" />
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="table-empty">
                <strong>No applications yet</strong>
                Browse scholarships and submit your first application.
              </div>
            )}
            <div className="card-footer">
              <span>{data.applications.length} applications in total</span>
              <button
                type="button"
                className="card-link"
                onClick={() => navigate("/dashboard/my-applications")}
              >
                Manage applications
              </button>
            </div>
          </section>

          <div className="stack span-4">
            <section className="card student-status-card" aria-labelledby="studentStatusTitle">
              <div className="card-header">
                <div>
                  <h2 className="card-title" id="studentStatusTitle">
                    Application status
                  </h2>
                  <p className="card-sub">
                    Where your {studentStats.total} submission
                    {studentStats.total === 1 ? "" : "s"} stand
                  </p>
                </div>
              </div>
              <div className="card-body">
                {studentStats.statusCounts.length ? (
                  <div className="donut-layout donut-layout-student">
                    <div
                      className="donut donut-sm"
                      style={{ "--segments": studentStats.donutSegments }}
                      role="img"
                      aria-label="Application status breakdown"
                    >
                      <div className="donut-center">
                        <strong>{studentStats.total}</strong>
                        <span>Total</span>
                      </div>
                    </div>
                    <div className="legend-list">
                      {studentStats.statusCounts.map((item) => (
                        <div className="legend-row" key={item.key}>
                          <span
                            className="legend-dot"
                            style={{ "--dot": item.color }}
                          />
                          <span className="legend-label">{item.label}</span>
                          <span className="legend-value">{item.count}</span>
                          <span className="legend-pct">
                            {Math.round((item.count / studentStats.total) * 100)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="table-empty">
                    <strong>No status data yet</strong>
                    Your application stages will appear here.
                  </div>
                )}
              </div>
              <div className="card-footer">
                Statuses update as moderators review applications.
              </div>
            </section>

            <section className="card" aria-labelledby="studentRecentReviewsTitle">
              <div className="card-header">
                <div>
                  <h2 className="card-title" id="studentRecentReviewsTitle">
                    My latest reviews
                  </h2>
                  <p className="card-sub">Feedback you shared with other students</p>
                </div>
                <button
                  type="button"
                  className="card-link"
                  onClick={() => navigate("/dashboard/my-reviews")}
                >
                  View all
                </button>
              </div>
              {latestStudentReviews.length ? (
                <div className="review-stack">
                  {latestStudentReviews.map((review) => (
                    <div className="review-stack-item" key={review._id}>
                      <div className="review-stack-top">
                        <p className="review-stack-title">
                          {review.scholarshipName}
                        </p>
                        <Stars rating={review.rating} small />
                      </div>
                      <p className="review-stack-uni">
                        {review.universityName} ·{" "}
                        {formatDate(review.date || review.reviewDate)}
                      </p>
                      <p className="review-stack-comment">{review.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="table-empty">
                  <strong>No reviews yet</strong>
                  Approved applications can be reviewed from My applications.
                </div>
              )}
            </section>
          </div>
        </div>
      </>
    );
  };

  return (
    <div className="view is-active">
      <title>Overview | {role} Dashboard</title>
      {userRole === "admin" && renderAdmin()}
      {userRole === "moderator" && renderModerator()}
      {userRole === "student" && renderStudent()}
      {!["admin", "moderator", "student"].includes(userRole) && (
        <div className="page-head">
          <div>
            <span className="eyebrow">Dashboard</span>
            <h1>Welcome</h1>
            <p className="page-sub">Your dashboard is ready.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Overview;
