import React, { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import useAuth from "../../Hooks/useAuth";
import useRole from "../../Hooks/useRole";
import useAxiosSecure from "../../Hooks/useAxiosSecure";
import LoadingDashboard from "../../Components/LoadingDashboard";
import logo from "../../assets/scholarpoint-logo.svg";
import Swal from "sweetalert2";
import {
  FiHome,
  FiUser,
  FiPlus,
  FiBook,
  FiUsers,
  FiClipboard,
  FiStar,
  FiMenu,
  FiX,
  FiLogOut,
  FiChevronRight,
  FiGlobe,
} from "react-icons/fi";
import "./dashboard.css";
import { asList, Avatar, normalizeRole, roleLabel } from "./Components/dashboardUtils";

const PAGE_TITLES = {
  "/dashboard": "Overview",
  "/dashboard/overview": "Overview",
  "/dashboard/profile": "My Profile",
  "/dashboard/add-scholarship": "Add Scholarship",
  "/dashboard/manage-scholarships": "Manage Scholarships",
  "/dashboard/manage-users": "Manage Users",
  "/dashboard/manage-applications": "Manage Applications",
  "/dashboard/all-reviews": "All Reviews",
  "/dashboard/my-applications": "My Applications",
  "/dashboard/my-reviews": "My Reviews",
};

const ROLE_META = {
  admin: {
    workspace: "Admin console",
    breadcrumb: "Admin console",
    nav: [
      {
        label: "Workspace",
        items: [
          { name: "Overview", path: "/dashboard/overview", icon: FiHome },
          { name: "Profile", path: "/dashboard/profile", icon: FiUser },
        ],
      },
      {
        label: "Administration",
        items: [
          { name: "Add Scholarship", path: "/dashboard/add-scholarship", icon: FiPlus },
          { name: "Manage Scholarships", path: "/dashboard/manage-scholarships", icon: FiBook },
          { name: "Manage Users", path: "/dashboard/manage-users", icon: FiUsers },
        ],
      },
    ],
  },
  moderator: {
    workspace: "Review desk",
    breadcrumb: "Review desk",
    nav: [
      {
        label: "Workspace",
        items: [
          { name: "Overview", path: "/dashboard/overview", icon: FiHome },
          { name: "My Profile", path: "/dashboard/profile", icon: FiUser },
        ],
      },
      {
        label: "Moderation",
        items: [
          { name: "Manage Applications", path: "/dashboard/manage-applications", icon: FiClipboard, badge: "applications" },
          { name: "All Reviews", path: "/dashboard/all-reviews", icon: FiStar, badge: "reviews" },
        ],
      },
    ],
  },
  student: {
    workspace: "Student hub",
    breadcrumb: "Student hub",
    nav: [
      {
        label: "Your space",
        items: [
          { name: "Overview", path: "/dashboard/overview", icon: FiHome },
          { name: "My Profile", path: "/dashboard/profile", icon: FiUser },
        ],
      },
      {
        label: "Applications",
        items: [
          { name: "My Applications", path: "/dashboard/my-applications", icon: FiClipboard, badge: "applications" },
          { name: "My Reviews", path: "/dashboard/my-reviews", icon: FiStar, badge: "reviews" },
        ],
      },
    ],
  },
};

const DashboardLayout = () => {
  const { user, logOut } = useAuth();
  const { role, roleLoading } = useRole();
  const axiosSecure = useAxiosSecure();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [badges, setBadges] = useState({ applications: 0, reviews: 0 });

  const userRole = normalizeRole(role);
  const roleMeta = ROLE_META[userRole] || ROLE_META.student;
  const currentTitle =
    PAGE_TITLES[location.pathname] ||
    (location.pathname.startsWith("/dashboard/payment")
      ? "Payment"
      : "Overview");

  useEffect(() => {
    let cancelled = false;
    const loadBadges = async () => {
      if (!roleLoading && userRole === "moderator") {
        const [appsRes, reviewsRes] = await Promise.allSettled([
          axiosSecure.get("/applications"),
          axiosSecure.get("/reviews"),
        ]);
        if (cancelled) return;
        const applications =
          appsRes.status === "fulfilled" ? asList(appsRes.value.data) : [];
        const reviews =
          reviewsRes.status === "fulfilled" ? asList(reviewsRes.value.data) : [];
        const pending = applications.filter((app) => {
          const st = (app.applicationStatus || app.status || "pending").toLowerCase();
          return st === "pending";
        }).length;
        setBadges({ applications: pending, reviews: reviews.length });
      } else if (!roleLoading && userRole === "student" && user?.email) {
        const [appsRes, reviewsRes] = await Promise.allSettled([
          axiosSecure.get(`/applications/user/${user.email}`),
          axiosSecure.get(`/reviews/${user.email}`),
        ]);
        if (cancelled) return;
        const applications =
          appsRes.status === "fulfilled" ? asList(appsRes.value.data) : [];
        const reviews =
          reviewsRes.status === "fulfilled" ? asList(reviewsRes.value.data) : [];
        setBadges({ applications: applications.length, reviews: reviews.length });
      } else if (!user?.email || (!roleLoading && userRole === "admin")) {
        setBadges({ applications: 0, reviews: 0 });
      }
    };
    loadBadges();
    return () => {
      cancelled = true;
    };
  }, [axiosSecure, roleLoading, user?.email, userRole]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const userName = user?.displayName || "User";
  const userEmail = user?.email || "";

  const topLink = useMemo(() => {
    if (userRole === "student") {
      return { to: "/all-scholarship", label: "Find scholarships", icon: FiBook };
    }
    return { to: "/", label: "Public site", icon: FiGlobe };
  }, [userRole]);

  if (roleLoading) {
    return <LoadingDashboard />;
  }

  const handleLogout = () => {
    Swal.fire({
      title: "Are you sure?",
      text: "You will be logged out of your account",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#008000",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, log me out!",
    }).then((result) => {
      if (result.isConfirmed) {
        logOut()
          .then(() => {
            Swal.fire({
              title: "Logged Out!",
              text: "You have been logged out successfully.",
              icon: "success",
              timer: 1500,
              showConfirmButton: false,
            });
            navigate("/");
          })
          .catch((error) => console.log(error));
      }
    });
  };

  const isNavActive = (path, isActive) =>
    isActive ||
    (path === "/dashboard/overview" &&
      (location.pathname === "/dashboard" || location.pathname === "/dashboard/"));

  const TopLinkIcon = topLink.icon;

  return (
    <div className="dashboard-root">
      <div className={`app role-${userRole}`}>
        <aside
          className={`sidebar ${sidebarOpen ? "is-open" : ""}`.trim()}
          id="dashboard-sidebar"
          aria-label={`${roleLabel(userRole)} navigation`}
        >
          <div className="sidebar-head">
            <Link
              className="brand"
              to="/"
              aria-label="ScholarPoint home"
              onClick={() => setSidebarOpen(false)}
            >
              <img src={logo} alt="" />
              <span className="brand-word">
                Scholar<span className="brand-accent">Point</span>
              </span>
            </Link>
            <button
              type="button"
              className="icon-btn sidebar-close"
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation"
            >
              <FiX className="icon" />
            </button>
            <div className="workspace-chip">
              <span className="workspace-dot" />
              {roleMeta.workspace}
              <span className="role-mini">{roleLabel(userRole)}</span>
            </div>
          </div>

          <nav className="side-nav" aria-label="Dashboard sections">
            {roleMeta.nav.map((group) => (
              <div className="nav-group" key={group.label}>
                <span className="nav-label">{group.label}</span>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const badgeCount = item.badge ? badges[item.badge] : 0;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setSidebarOpen(false)}
                      className={({ isActive }) =>
                        `nav-item ${isNavActive(item.path, isActive) ? "is-active" : ""}`.trim()
                      }
                    >
                      <Icon className="icon" />
                      <span>{item.name}</span>
                      {item.badge && badgeCount > 0 ? (
                        <span
                          className="nav-badge"
                          aria-label={`${badgeCount} ${item.name.toLowerCase()}`}
                        >
                          {badgeCount}
                        </span>
                      ) : null}
                    </NavLink>
                  );
                })}
              </div>
            ))}
          </nav>

          <div className="sidebar-foot">
            <div className="user-card">
              <Avatar name={userName} photo={user?.photoURL} />
              <div className="user-meta">
                <strong>{userName}</strong>
                <span>{userEmail}</span>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={handleLogout}
                aria-label="Log out"
                title="Log out"
              >
                <FiLogOut className="icon" />
              </button>
            </div>
          </div>
        </aside>

        <div
          className={`sidebar-scrim ${sidebarOpen ? "is-open" : ""}`.trim()}
          id="dashboard-sidebar-scrim"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />

        <div className="main">
          <header className="topbar">
            <div className="topbar-left">
              <button
                type="button"
                className="icon-btn menu-btn"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation"
                aria-expanded={sidebarOpen}
                aria-controls="dashboard-sidebar"
              >
                <FiMenu className="icon" />
              </button>
              <div className="breadcrumb" aria-label="Breadcrumb">
                <span>{roleMeta.breadcrumb}</span>
                <FiChevronRight className="icon" />
                <strong>{currentTitle}</strong>
              </div>
            </div>
            <div className="topbar-right">
              <Link className="top-link" to={topLink.to}>
                <TopLinkIcon className="icon" />
                <span>{topLink.label}</span>
              </Link>
              <span className="top-divider" aria-hidden="true" />
              <div className="top-user">
                <Avatar name={userName} photo={user?.photoURL} size="avatar-sm" />
                <span className="top-user-name">
                  {(userName || "").split(" ")[0]}
                </span>
              </div>
            </div>
          </header>

          <main className="content">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
