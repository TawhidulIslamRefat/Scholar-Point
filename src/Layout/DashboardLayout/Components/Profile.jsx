import React, { useEffect, useState } from "react";
import Swal from "sweetalert2";
import useAuth from "../../../Hooks/useAuth";
import useRole from "../../../Hooks/useRole";
import LoadingDashboard from "../../../Components/LoadingDashboard";
import useAxiosSecure from "../../../Hooks/useAxiosSecure";
import {
  FiEdit2,
  FiMail,
  FiCheckCircle,
  FiCheck,
  FiShield,
  FiBook,
} from "react-icons/fi";
import {
  Avatar,
  formatDateLong,
  Modal,
  normalizeRole,
} from "./dashboardUtils";

const ROLE_COPY = {
  admin: {
    sub: "Your administrator identity, contact details, and the access level attached to your account.",
    status: [
      "Role confirmed by the platform user directory.",
      "Sign-in protected by Firebase Authentication.",
    ],
    cardTitle: "Administrator access",
    cardSub: "Capabilities tied to this role",
    capabilities: [
      "Publish new scholarship listings",
      "Edit and remove catalog entries",
      "Assign roles and remove user accounts",
      "Review platform-wide analytics",
    ],
  },
  moderator: {
    sub: "Your moderator identity and the review permissions granted to this account.",
    status: [
      "Role confirmed as Moderator in the user directory.",
      "Access limited to review workspaces only.",
    ],
    cardTitle: "Moderator access",
    cardSub: "Capabilities tied to this role",
    capabilities: [
      "View every student scholarship application",
      "Move applications through pending, processing, approved, and rejected",
      "Write officer feedback for applicants",
      "Moderate and remove community reviews",
    ],
  },
  student: {
    sub: "Your personal details and the access attached to your student account.",
    status: [
      "Student role confirmed in the user directory.",
      "Only your own applications and reviews are visible here.",
    ],
    cardTitle: "What you can do",
    cardSub: "Student workspace access",
    capabilities: [
      "Track every scholarship application you submit",
      "Pay application fees through secure checkout",
      "Edit or remove an application while it is pending",
      "Review approved scholarships and manage your reviews",
    ],
  },
};

const Profile = () => {
  const { user, updateUser, setUser } = useAuth();
  const { role, roleLoading } = useRole();
  const axiosSecure = useAxiosSecure();
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    displayName: "",
    photoURL: "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        displayName: user.displayName || "",
        photoURL: user.photoURL || "",
      });
    }
  }, [user]);

  if (roleLoading) {
    return <LoadingDashboard />;
  }

  const userRole = normalizeRole(role);
  const copy = ROLE_COPY[userRole] || ROLE_COPY.student;
  const displayName = user?.displayName || "User";
  const memberSince = user?.metadata?.creationTime
    ? formatDateLong(user.metadata.creationTime)
    : "2024";
  const lastSignIn = user?.metadata?.lastSignInTime
    ? formatDateLong(user.metadata.lastSignInTime)
    : "Today";

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await updateUser({
        displayName: formData.displayName,
        photoURL: formData.photoURL,
      });

      const updatedUser = {
        ...user,
        displayName: formData.displayName,
        photoURL: formData.photoURL,
      };
      setUser(updatedUser);
      try {
        await axiosSecure.patch(`/users/${user.email}`, {
          name: formData.displayName,
          photo: formData.photoURL,
        });
      } catch (backendErr) {
        console.warn("Backend update failed or endpoint not found:", backendErr);
      }

      Swal.fire({
        icon: "success",
        title: "Profile Updated",
        text: "Your profile information has been updated successfully.",
        timer: 1500,
        showConfirmButton: false,
      });
      setIsEditing(false);
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: error.message || "Failed to update profile.",
      });
    } finally {
      setLoading(false);
    }
  };

  const roleIcon =
    userRole === "admin" ? (
      <FiShield className="icon" style={{ width: 11, height: 11 }} />
    ) : userRole === "moderator" ? (
      <FiShield className="icon" style={{ width: 11, height: 11 }} />
    ) : (
      <FiBook className="icon" style={{ width: 11, height: 11 }} />
    );

  return (
    <div className="view is-active">
      <title>Profile | {displayName}</title>
      <div className="page-head">
        <div>
          <span className="eyebrow">Account</span>
          <h1>My profile</h1>
          <p className="page-sub">{copy.sub}</p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setIsEditing(true)}
          >
            <FiEdit2 className="icon" />
            Edit profile
          </button>
        </div>
      </div>

      <div className="profile-grid">
        <div className="stack">
          <section className="card">
            <div className="profile-hero">
              <Avatar
                name={displayName}
                photo={user?.photoURL}
                className="avatar-lg"
              />
              <div className="profile-identity">
                <h2>{displayName}</h2>
                <span className="profile-email">
                  <FiMail className="icon" />
                  <span>{user?.email}</span>
                </span>
                <div className="profile-badges">
                  <span
                    className={`pill pill-${
                      userRole === "admin"
                        ? "admin"
                        : userRole === "moderator"
                        ? "moderator"
                        : "student"
                    }`}
                  >
                    {roleIcon}
                    {userRole === "admin"
                      ? "Administrator"
                      : userRole === "moderator"
                      ? "Moderator"
                      : "Student"}
                  </span>
                  <span className="pill pill-approved">
                    <span className="pill-dot" />
                    Verified account
                  </span>
                </div>
              </div>
            </div>
            <div className="detail-list">
              <div className="detail-row">
                <span className="detail-key">Full name</span>
                <span className="detail-val">{displayName}</span>
              </div>
              <div className="detail-row">
                <span className="detail-key">Email address</span>
                <span className="detail-val">{user?.email}</span>
              </div>
              <div className="detail-row">
                <span className="detail-key">Unique ID</span>
                <span className="detail-val mono">{user?.uid || "—"}</span>
              </div>
              <div className="detail-row">
                <span className="detail-key">Member since</span>
                <span className="detail-val">{memberSince}</span>
              </div>
              <div className="detail-row">
                <span className="detail-key">Last sign in</span>
                <span className="detail-val">{lastSignIn}</span>
              </div>
            </div>
          </section>
        </div>

        <div className="profile-side-stack">
          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Account status</h2>
                <p className="card-sub">Access and verification</p>
              </div>
              <span className="status-dot-label" style={{ fontSize: 10.5 }}>
                Active
              </span>
            </div>
            <div className="card-body">
              <div className="permission-list">
                {copy.status.map((line) => (
                  <div className="permission-item" key={line}>
                    <FiCheckCircle className="icon" />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">{copy.cardTitle}</h2>
                <p className="card-sub">{copy.cardSub}</p>
              </div>
            </div>
            <div className="card-body">
              <div className="permission-list">
                {copy.capabilities.map((line) => (
                  <div className="permission-item" key={line}>
                    <FiCheck className="icon" />
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>

      <Modal
        open={isEditing}
        onClose={() => setIsEditing(false)}
        title="Edit profile"
        subtitle="Updates your display name and profile photo in Firebase and the user directory."
        size="modal-sm"
        labelledBy="editProfileTitle"
      >
        <form onSubmit={handleUpdateProfile}>
          <div className="modal-body">
            <div className="form-grid">
              <div className="field field-full">
                <label htmlFor="pfName">Display name</label>
                <input
                  className="input"
                  id="pfName"
                  type="text"
                  value={formData.displayName}
                  onChange={(e) =>
                    setFormData({ ...formData, displayName: e.target.value })
                  }
                  placeholder="Enter your full name"
                  required
                />
              </div>
              <div className="field field-full">
                <label htmlFor="pfEmail">Email address</label>
                <input
                  className="input"
                  id="pfEmail"
                  type="email"
                  value={user?.email || ""}
                  disabled
                />
                <span className="field-hint">
                  Email is managed by Firebase Authentication and cannot be
                  changed here.
                </span>
              </div>
              <div className="field field-full">
                <label htmlFor="pfPhoto">Photo URL</label>
                <input
                  className="input"
                  id="pfPhoto"
                  type="url"
                  value={formData.photoURL}
                  onChange={(e) =>
                    setFormData({ ...formData, photoURL: e.target.value })
                  }
                  placeholder="https://..."
                />
                <span className="field-hint">
                  Paste a public image URL for your avatar.
                </span>
              </div>
            </div>
          </div>
          <div className="modal-foot">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Profile;
