import React, { useCallback, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import useAuth from "../../../Hooks/useAuth";
import useAxiosSecure from "../../../Hooks/useAxiosSecure";
import LoadingDashboard from "../../../Components/LoadingDashboard";
import {
  FiUsers,
  FiUser,
  FiClipboard,
  FiShield,
  FiSearch,
  FiRefreshCw,
  FiTrash2,
} from "react-icons/fi";
import {
  asList,
  Avatar,
  Modal,
  normalizeRole,
  RolePill,
  roleLabel,
} from "./dashboardUtils";

const ROLE_OPTIONS = ["Admin", "Moderator", "Student"];

const ManageUsers = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const { data } = await axiosSecure.get("/users");
      setUsers(asList(data));
    } catch (error) {
      console.error("Fetch users error:", error);
      setLoadError("Failed to load system users.");
      Swal.fire({
        icon: "error",
        title: "Connection Error",
        text: "Failed to load system users.",
        confirmButtonColor: "#16a34a",
      });
    } finally {
      setLoading(false);
    }
  }, [axiosSecure]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const stats = useMemo(() => {
    const count = (target) =>
      users.filter((u) => normalizeRole(u.role) === target).length;
    return {
      total: users.length,
      admin: count("admin"),
      moderator: count("moderator"),
      student: count("student"),
    };
  }, [users]);

  const filteredUsers = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return users.filter((u) => {
      const matchesSearch =
        !query ||
        (u.name || "").toLowerCase().includes(query) ||
        (u.email || "").toLowerCase().includes(query);
      const matchesRole =
        filterRole === "all" || normalizeRole(u.role) === filterRole;
      return matchesSearch && matchesRole;
    });
  }, [users, searchTerm, filterRole]);

  const handleRoleChange = (targetUser, newRole) => {
    if (!targetUser?._id) return;
    if (targetUser.email === user?.email) return;
    if (roleLabel(targetUser.role) === newRole) return;

    Swal.fire({
      title: "Confirm Role Update",
      text: `Are you sure you want to change this user's role to ${newRole}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#16a34a",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, update role",
    }).then(async (result) => {
      if (!result.isConfirmed) {
        // Re-sync the controlled select with the unchanged state.
        setUsers((prev) => [...prev]);
        return;
      }
      try {
        await axiosSecure.patch(
          `/users/role/${targetUser._id}`,
          { role: newRole },
          { headers: { "x-user-email": user?.email || "" } }
        );
        setUsers((prev) =>
          prev.map((u) =>
            u._id === targetUser._id ? { ...u, role: newRole } : u
          )
        );
        Swal.fire({
          icon: "success",
          title: "Access Updated",
          toast: true,
          position: "top-end",
          showConfirmButton: false,
          timer: 2000,
        });
      } catch (error) {
        console.error("Role update error:", error);
        setUsers((prev) => [...prev]);
        Swal.fire({
          icon: "error",
          title: "Error",
          text: "Could not update user privileges.",
          confirmButtonColor: "#dc2626",
        });
      }
    });
  };

  const handleDelete = async () => {
    if (!deleteTarget?._id) return;
    if (deleteTarget.email === user?.email) return;
    setDeleting(true);
    try {
      await axiosSecure.delete(`/users/${deleteTarget._id}`);
      setUsers((prev) => prev.filter((u) => u._id !== deleteTarget._id));
      setDeleteTarget(null);
      Swal.fire({
        icon: "success",
        title: "Account Removed",
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 2000,
      });
    } catch (error) {
      console.error("Delete user error:", error);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to remove account.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setDeleting(false);
    }
  };

  const roleDescriptor = (role) => {
    const normalized = normalizeRole(role);
    if (normalized === "admin") return "Administrator account";
    if (normalized === "moderator") return "Review team";
    return "Applicant";
  };

  if (loading) return <LoadingDashboard />;

  return (
    <div className="view is-active">
      <title>Manage Users | ScholarPoint</title>
      <div className="page-head">
        <div>
          <span className="eyebrow">Administration</span>
          <h1>Manage users</h1>
          <p className="page-sub">
            Search accounts, promote or change roles, and remove users. Role
            changes take effect the next time the user loads a dashboard.
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={fetchUsers}
          >
            <FiRefreshCw className="icon" />
            Refresh
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Total accounts</span>
            <span className="stat-icon is-navy">
              <FiUsers className="icon" />
            </span>
          </div>
          <div className="stat-value">{stats.total}</div>
          <div className="stat-sub">All registered users</div>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Students</span>
            <span className="stat-icon">
              <FiUser className="icon" />
            </span>
          </div>
          <div className="stat-value">{stats.student}</div>
          <div className="stat-sub">Default role on sign-up</div>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Moderators</span>
            <span className="stat-icon is-blue">
              <FiClipboard className="icon" />
            </span>
          </div>
          <div className="stat-value">{stats.moderator}</div>
          <div className="stat-sub">Application reviewers</div>
        </div>
        <div className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Administrators</span>
            <span className="stat-icon is-amber">
              <FiShield className="icon" />
            </span>
          </div>
          <div className="stat-value">{stats.admin}</div>
          <div className="stat-sub">Full console access</div>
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
            placeholder="Search accounts by name or email..."
            aria-label="Search users"
          />
        </div>
        <select
          className="select select-compact"
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          aria-label="Filter by role"
        >
          <option value="all">All roles</option>
          <option value="admin">Admin</option>
          <option value="moderator">Moderator</option>
          <option value="student">Student</option>
        </select>
      </div>

      <section className="card table-card" aria-label="User accounts">
        <div className="table-scroll">
          <table className="d-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Current role</th>
                <th>Change role</th>
                <th className="col-actions">Account</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => {
                const isSelf = u.email === user?.email;
                const currentRole = roleLabel(u.role);
                return (
                  <tr key={u._id || u.email}>
                    <td data-label="User" className="col-primary">
                      <div className="cell-main">
                        <Avatar name={u.name} photo={u.photo} size="avatar-sm" />
                        <div className="cell-text">
                          <span className="cell-title">
                            {u.name || "Unnamed user"}
                          </span>
                          <span className="cell-sub">
                            {isSelf ? "You · signed in" : roleDescriptor(u.role)}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td data-label="Email">{u.email}</td>
                    <td data-label="Current role">
                      <RolePill role={u.role} />
                    </td>
                    <td data-label="Change role">
                      <select
                        className="select inline-status"
                        value={currentRole}
                        onChange={(e) =>
                          handleRoleChange(u, e.target.value)
                        }
                        disabled={isSelf}
                        aria-label={`Change role for ${
                          u.name || u.email || "user"
                        }`}
                        title={
                          isSelf
                            ? "You cannot change your own role"
                            : undefined
                        }
                      >
                        {ROLE_OPTIONS.map((role) => (
                          <option key={role} value={role}>
                            {role}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td data-label="Account" className="col-actions">
                      {isSelf ? (
                        <span className="cell-sub">Protected account</span>
                      ) : (
                        <div className="action-row">
                          <button
                            type="button"
                            className="icon-btn row-action is-rose"
                            onClick={() => setDeleteTarget(u)}
                            aria-label={`Delete ${
                              u.name || u.email || "user"
                            }`}
                            title="Delete account"
                          >
                            <FiTrash2 className="icon" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!filteredUsers.length ? (
          <div className="table-empty">
            <strong>
              {loadError
                ? "Unable to load accounts"
                : users.length
                ? "No accounts match those filters"
                : "No accounts found"}
            </strong>
            {loadError
              ? "Refresh the page or try again."
              : "Try a different name, email, or role."}
          </div>
        ) : null}
        <div className="table-foot">
          <span>
            Showing {filteredUsers.length} of {users.length} accounts
          </span>
          <span>Role changes save through PATCH /users/role/:id</span>
        </div>
      </section>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        title="Confirm removal"
        subtitle="This action mirrors the existing delete confirmation."
        size="modal-sm"
        labelledBy="confirmDeleteUserTitle"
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
            Remove{" "}
            <strong>{deleteTarget?.name || deleteTarget?.email || "this user"}</strong>{" "}
            from ScholarPoint? Their account will be deleted through the
            existing user management endpoint.
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default ManageUsers;
