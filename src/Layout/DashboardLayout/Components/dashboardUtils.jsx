/* eslint-disable react-refresh/only-export-components */
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { FiStar, FiX } from "react-icons/fi";

export const normalizeRole = (role) =>
  (role || "student").toLowerCase().replace(/"/g, "").trim();

export const roleLabel = (role) => {
  const r = normalizeRole(role);
  return r.charAt(0).toUpperCase() + r.slice(1);
};

export const initials = (name) => {
  const parts = (name || "User").trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "U";
  return parts
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");
};

export const asList = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.result)) return data.result;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

export const getAppStatus = (record) => {
  const raw = (record?.applicationStatus || record?.status || "pending")
    .toString()
    .toLowerCase();
  if (raw === "approved") return "completed";
  if (["pending", "processing", "completed", "rejected"].includes(raw)) return raw;
  return "pending";
};

export const statusMeta = (status) => {
  const key = getAppStatus({ applicationStatus: status });
  switch (key) {
    case "processing":
      return { key, label: "Processing", pill: "pill-processing", color: "#2563eb" };
    case "completed":
      return { key, label: "Approved", pill: "pill-approved", color: "#16a34a" };
    case "rejected":
      return { key, label: "Rejected", pill: "pill-rejected", color: "#dc2626" };
    default:
      return { key: "pending", label: "Pending", pill: "pill-pending", color: "#f5b301" };
  }
};

export const StatusPill = ({ status }) => {
  const meta = statusMeta(status);
  return (
    <span className={`pill ${meta.pill}`}>
      <span className="pill-dot" />
      {meta.label}
    </span>
  );
};

export const PaymentPill = ({ status }) => {
  const paid = (status || "").toLowerCase() === "paid";
  return (
    <span className={`pill ${paid ? "pill-approved" : "pill-pending"}`}>
      <span className="pill-dot" />
      {paid ? "Paid" : "Unpaid"}
    </span>
  );
};

export const RolePill = ({ role }) => {
  const r = normalizeRole(role);
  return <span className={`pill pill-${r === "admin" ? "admin" : r === "moderator" ? "moderator" : "student"}`}>{roleLabel(role)}</span>;
};

export const formatDate = (value, fallback = "—") => {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return typeof value === "string" ? value : fallback;
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

export const formatDateLong = (value, fallback = "—") => {
  if (!value) return fallback;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return typeof value === "string" ? value : fallback;
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
};

export const formatMoney = (value, fallback = "0") => {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return num.toLocaleString("en-US", { maximumFractionDigits: 2 });
};

export const relativeTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const diff = Date.now() - date.getTime();
  const days = Math.floor(diff / 86400000);
  if (days <= 0) return "Today";
  if (days === 1) return "1 day ago";
  return `${days} days ago`;
};

export const Avatar = ({ name, photo, size = "", className = "" }) => {
  const [failedPhoto, setFailedPhoto] = useState(null);
  return (
    <span className={`avatar ${size} ${className}`.trim()} aria-hidden="true">
      {photo && failedPhoto !== photo ? (
        <img src={photo} alt="" onError={() => setFailedPhoto(photo)} />
      ) : (
        initials(name)
      )}
    </span>
  );
};

export const Stars = ({ rating = 0, small = false }) => {
  const value = Math.round(Number(rating) || 0);
  return (
    <span
      className={`stars ${small ? "stars-sm" : ""}`.trim()}
      aria-label={`${value} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <FiStar key={star} className={`icon ${star <= value ? "is-on" : ""}`} />
      ))}
    </span>
  );
};

export const Modal = ({
  open,
  onClose,
  title,
  subtitle,
  size = "",
  children,
  footer,
  labelledBy,
}) => {
  useEffect(() => {
    if (!open) return undefined;
    document.body.classList.add("dashboard-modal-open");
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (!document.querySelector(".d-modal.is-open")) {
        document.body.classList.remove("dashboard-modal-open");
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  const modal = (
    <div
      className="d-modal is-open"
      role="dialog"
      aria-modal="true"
      aria-hidden="false"
      aria-labelledby={labelledBy}
    >
      <div className="d-modal-backdrop" onClick={onClose} />
      <div className={`modal-panel ${size}`.trim()}>
        <div className="modal-head">
          <div>
            <h2 id={labelledBy}>{title}</h2>
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <FiX className="icon" />
          </button>
        </div>
        {children}
        {footer ? <div className="modal-foot">{footer}</div> : null}
      </div>
    </div>
  );

  const host = document.querySelector(".dashboard-root .app");
  return host ? createPortal(modal, host) : modal;
};
