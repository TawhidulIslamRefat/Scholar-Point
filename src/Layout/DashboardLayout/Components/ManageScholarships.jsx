import React, { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { useNavigate } from "react-router";
import LoadingDashboard from "../../../Components/LoadingDashboard";
import useAxiosSecure from "../../../Hooks/useAxiosSecure";
import UpdateScholarshipModal from "./UpdateScholarshipModal";
import {
  FiEdit2,
  FiPlus,
  FiSearch,
  FiTrash2,
  FiRefreshCw,
} from "react-icons/fi";
import {
  asList,
  formatDate,
  formatMoney,
  Modal,
} from "./dashboardUtils";

const KNOWN_CATEGORIES = ["Full Fund", "Partial", "Self Fund"];
const KNOWN_DEGREES = ["Bachelor", "Masters", "PhD"];

const fundingPillClass = (category) => {
  if (/full/i.test(category || "")) return "pill-approved";
  if (/partial/i.test(category || "")) return "pill-processing";
  if (/self/i.test(category || "")) return "pill-pending";
  return "pill-neutral";
};

const ManageScholarships = () => {
  const axiosSecure = useAxiosSecure();
  const navigate = useNavigate();
  const [scholarships, setScholarships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [selectedScholarship, setSelectedScholarship] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterDegree, setFilterDegree] = useState("all");

  const fetchScholarships = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const { data } = await axiosSecure.get("/top-scholarships");
      setScholarships(asList(data));
    } catch (err) {
      console.error("Failed to load scholarships:", err);
      setLoadError("Unable to load scholarships. Please try again.");
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Unable to fetch scholarships.",
        confirmButtonColor: "#16a34a",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScholarships();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [axiosSecure]);

  const summary = useMemo(() => {
    const categories = scholarships.map((item) => item.scholarshipCategory || "");
    const countries = new Set(
      scholarships
        .map((item) => (item.universityCountry || "").trim())
        .filter(Boolean)
    );
    const universities = new Set(
      scholarships
        .map((item) => (item.universityName || "").trim())
        .filter(Boolean)
    );
    return {
      total: scholarships.length,
      fullFund: categories.filter((category) => /full/i.test(category)).length,
      partial: categories.filter((category) => /partial/i.test(category)).length,
      countries: countries.size,
      universities: universities.size,
    };
  }, [scholarships]);

  const categoryOptions = useMemo(() => {
    const fromData = Array.from(
      new Set(
        scholarships
          .map((item) => (item.scholarshipCategory || "").trim())
          .filter(Boolean)
      )
    );
    return fromData.length ? fromData : KNOWN_CATEGORIES;
  }, [scholarships]);

  const degreeOptions = useMemo(() => {
    const fromData = Array.from(
      new Set(
        scholarships
          .map((item) => (item.degree || "").trim())
          .filter(Boolean)
      )
    );
    return fromData.length ? fromData : KNOWN_DEGREES;
  }, [scholarships]);

  const filteredScholarships = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return scholarships
      .filter((item) => {
        const haystack = [
          item.scholarshipName,
          item.universityName,
          item.universityCountry,
          item.universityCity,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        const matchesSearch = !query || haystack.includes(query);
        const matchesCategory =
          filterCategory === "all" || item.scholarshipCategory === filterCategory;
        const matchesDegree =
          filterDegree === "all" || item.degree === filterDegree;
        return matchesSearch && matchesCategory && matchesDegree;
      })
      .sort((a, b) => {
        const da = a.applicationDeadline
          ? new Date(a.applicationDeadline).getTime()
          : Number.MAX_SAFE_INTEGER;
        const db = b.applicationDeadline
          ? new Date(b.applicationDeadline).getTime()
          : Number.MAX_SAFE_INTEGER;
        return (Number.isNaN(da) ? Number.MAX_SAFE_INTEGER : da) -
          (Number.isNaN(db) ? Number.MAX_SAFE_INTEGER : db);
      });
  }, [scholarships, searchQuery, filterCategory, filterDegree]);

  const handleDelete = async () => {
    if (!deleteTarget?._id) return;
    setDeleting(true);
    try {
      await axiosSecure.delete(`/scholarships/${deleteTarget._id}`);
      setScholarships((prev) =>
        prev.filter((item) => item._id !== deleteTarget._id)
      );
      setDeleteTarget(null);
      Swal.fire({
        title: "Deleted!",
        text: "The record has been purged from the system.",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (err) {
      console.error("Failed to delete scholarship:", err);
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Internal system failure during deletion.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <LoadingDashboard />;

  return (
    <div className="view is-active">
      <title>Manage Scholarships | ScholarPoint</title>
      <div className="page-head">
        <div>
          <span className="eyebrow">Catalog</span>
          <h1>Manage scholarships</h1>
          <p className="page-sub">
            Search, edit, and remove published listings. Counts and categories
            mirror the live scholarship directory.
          </p>
        </div>
        <div className="page-actions">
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

      <div className="summary-strip" aria-label="Catalog summary">
        <span className="summary-item">
          <strong>{summary.total}</strong> total listings
        </span>
        <span className="summary-item">
          <strong>{summary.fullFund}</strong> Full Fund
        </span>
        <span className="summary-item">
          <strong>{summary.partial}</strong> Partial
        </span>
        <span className="summary-item">
          <strong>{summary.countries}</strong> host countries
        </span>
        <span className="summary-item">
          <strong>{summary.universities}</strong> partner universities
        </span>
      </div>

      <div className="toolbar">
        <div className="search-field">
          <FiSearch className="icon" />
          <input
            className="input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by scholarship or university..."
            aria-label="Search scholarships"
          />
        </div>
        <select
          className="select select-compact"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          aria-label="Filter by funding category"
        >
          <option value="all">All funding types</option>
          {categoryOptions.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        <select
          className="select select-compact"
          value={filterDegree}
          onChange={(e) => setFilterDegree(e.target.value)}
          aria-label="Filter by degree"
        >
          <option value="all">All degrees</option>
          {degreeOptions.map((degree) => (
            <option key={degree} value={degree}>
              {degree}
            </option>
          ))}
        </select>
      </div>

      <section className="card table-card" aria-label="Scholarship catalog">
        <div className="table-scroll">
          <table className="d-table">
            <thead>
              <tr>
                <th>Scholarship</th>
                <th>Funding</th>
                <th>Degree</th>
                <th>Deadline</th>
                <th>Total fee</th>
                <th className="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredScholarships.map((item) => {
                const totalFee =
                  (Number(item.applicationFees) || 0) +
                  (Number(item.serviceCharge) || 0);
                return (
                  <tr key={item._id}>
                    <td data-label="Scholarship" className="col-primary">
                      <div className="cell-main">
                        <span className="thumb">
                          {item.universityImage ? (
                            <img
                              src={item.universityImage}
                              alt=""
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : null}
                          {(item.scholarshipName || item.universityName || "S")
                            .charAt(0)
                            .toUpperCase()}
                        </span>
                        <div className="cell-text">
                          <span className="cell-title">
                            {item.scholarshipName || "Untitled scholarship"}
                          </span>
                          <span className="cell-sub">
                            {item.universityName || "University"}
                            {item.universityCountry
                              ? ` · ${item.universityCountry}`
                              : ""}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td data-label="Funding">
                      <span
                        className={`pill ${fundingPillClass(
                          item.scholarshipCategory
                        )}`}
                      >
                        {item.scholarshipCategory || "Unspecified"}
                      </span>
                    </td>
                    <td data-label="Degree">{item.degree || "—"}</td>
                    <td data-label="Deadline" className="num">
                      {formatDate(item.applicationDeadline)}
                    </td>
                    <td data-label="Total fee" className="num">
                      ${formatMoney(totalFee)}
                    </td>
                    <td data-label="Actions" className="col-actions">
                      <div className="action-row">
                        <button
                          type="button"
                          className="icon-btn row-action is-blue"
                          onClick={() => setSelectedScholarship(item)}
                          aria-label={`Edit ${
                            item.scholarshipName || "scholarship"
                          }`}
                          title="Edit scholarship"
                        >
                          <FiEdit2 className="icon" />
                        </button>
                        <button
                          type="button"
                          className="icon-btn row-action is-rose"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Delete ${
                            item.scholarshipName || "scholarship"
                          }`}
                          title="Delete scholarship"
                        >
                          <FiTrash2 className="icon" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {!filteredScholarships.length ? (
          <div className="table-empty">
            <strong>
              {loadError
                ? "Unable to load listings"
                : scholarships.length
                ? "No listings match those filters"
                : "No scholarships published yet"}
            </strong>
            {loadError ? (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                style={{ marginTop: 10 }}
                onClick={fetchScholarships}
              >
                <FiRefreshCw className="icon" /> Try again
              </button>
            ) : (
              "Try a different search term, funding type, or degree level."
            )}
          </div>
        ) : null}
        <div className="table-foot">
          <span>
            Showing {filteredScholarships.length} of {scholarships.length}{" "}
            listings
          </span>
          <span>Sorted by nearest deadline</span>
        </div>
      </section>

      {selectedScholarship ? (
        <UpdateScholarshipModal
          scholarship={selectedScholarship}
          onClose={() => setSelectedScholarship(null)}
          onUpdate={(updated) => {
            setScholarships((prev) =>
              prev.map((item) =>
                item._id === updated._id ? { ...item, ...updated } : item
              )
            );
          }}
        />
      ) : null}

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleting) setDeleteTarget(null);
        }}
        title="Confirm removal"
        subtitle="This action mirrors the existing delete confirmation."
        size="modal-sm"
        labelledBy="confirmDeleteScholarshipTitle"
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
            <strong>{deleteTarget?.scholarshipName || "this scholarship"}</strong>{" "}
            from the catalog? Students would no longer see this listing in the
            public directory.
          </p>
        </div>
      </Modal>
    </div>
  );
};

export default ManageScholarships;
