import React, { useState } from "react";
import { useNavigate } from "react-router";
import Swal from "sweetalert2";
import useAuth from "../../../Hooks/useAuth";
import useAxiosSecure from "../../../Hooks/useAxiosSecure";
import {
  FiBook,
  FiMapPin,
  FiDollarSign,
  FiCheckCircle,
  FiInfo,
  FiShield,
  FiRefreshCw,
  FiImage,
} from "react-icons/fi";
import { formatMoney } from "./dashboardUtils";
import previewBanner from "../../../assets/scholarship-banner.jpg";

const today = () => new Date().toISOString().slice(0, 10);

const AddScholarship = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const createInitialFormState = () => ({
    scholarshipName: "",
    universityName: "",
    universityImage: "",
    universityCountry: "",
    universityCity: "",
    universityWorldRank: "",
    subjectCategory: "",
    scholarshipCategory: "",
    degree: "",
    tuitionFees: "",
    applicationFees: "",
    serviceCharge: "",
    applicationDeadline: "",
    postDate: today(),
    postedUserEmail: user?.email || "",
  });

  const [formData, setFormData] = useState(createInitialFormState);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleReset = () => {
    setFormData(createInitialFormState());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axiosSecure.post("/scholarships", {
        ...formData,
        postDate: formData.postDate || today(),
        postedUserEmail: formData.postedUserEmail || user?.email || "",
      });
      Swal.fire({
        icon: "success",
        title: "Scholarship Added",
        text: "The new scholarship has been successfully published to the portal.",
        background: "#ffffff",
        confirmButtonColor: "#16a34a",
        timer: 3000,
      });
      setFormData(createInitialFormState());
    } catch (err) {
      console.error(err);
      Swal.fire({
        icon: "error",
        title: "Submission Error",
        text: "We couldn't add the scholarship. Please check your connection and try again.",
        confirmButtonColor: "#EF4444",
      });
    } finally {
      setLoading(false);
    }
  };

  const totalFee =
    (Number(formData.applicationFees) || 0) + (Number(formData.serviceCharge) || 0);
  const previewImage = formData.universityImage || previewBanner;

  return (
    <div className="view is-active">
      <title>Add New Scholarship | ScholarPoint</title>
      <div className="page-head">
        <div>
          <span className="eyebrow">Catalog</span>
          <h1>Add a scholarship</h1>
          <p className="page-sub">
            Publish a new opportunity to the public directory. All fields map
            directly to the existing scholarship record.
          </p>
        </div>
        <div className="page-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate("/dashboard/manage-scholarships")}
          >
            <FiBook className="icon" />
            Back to catalog
          </button>
        </div>
      </div>

      <div className="form-layout">
        <form className="card form-card" onSubmit={handleSubmit}>
          <div className="form-section">
            <div className="form-section-head">
              <span className="form-section-icon">
                <FiBook className="icon" />
              </span>
              <div>
                <h3>1. Scholarship information</h3>
                <p>Name, field of study, funding type, and degree level</p>
              </div>
            </div>
            <div className="form-grid">
              <div className="field field-full">
                <label htmlFor="asName">
                  Scholarship name <span style={{ color: "var(--rose)" }}>*</span>
                </label>
                <input
                  className="input"
                  id="asName"
                  name="scholarshipName"
                  value={formData.scholarshipName}
                  onChange={handleChange}
                  placeholder="e.g. Global Futures Scholarship"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="asSubject">
                  Subject / field <span style={{ color: "var(--rose)" }}>*</span>
                </label>
                <input
                  className="input"
                  id="asSubject"
                  name="subjectCategory"
                  value={formData.subjectCategory}
                  onChange={handleChange}
                  placeholder="e.g. Computer Science"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="asFunding">
                  Funding category <span style={{ color: "var(--rose)" }}>*</span>
                </label>
                <input
                  className="input"
                  id="asFunding"
                  name="scholarshipCategory"
                  value={formData.scholarshipCategory}
                  onChange={handleChange}
                  list="funding-options"
                  placeholder="Select or type funding type"
                  required
                />
                <datalist id="funding-options">
                  <option value="Full Fund" />
                  <option value="Partial" />
                  <option value="Self Fund" />
                  <option value="Full Tuition" />
                </datalist>
              </div>
              <div className="field">
                <label htmlFor="asDegree">
                  Degree level <span style={{ color: "var(--rose)" }}>*</span>
                </label>
                <input
                  className="input"
                  id="asDegree"
                  name="degree"
                  value={formData.degree}
                  onChange={handleChange}
                  list="degree-options"
                  placeholder="Select or type degree"
                  required
                />
                <datalist id="degree-options">
                  <option value="Bachelor" />
                  <option value="Masters" />
                  <option value="PhD" />
                </datalist>
              </div>
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-head">
              <span className="form-section-icon">
                <FiMapPin className="icon" />
              </span>
              <div>
                <h3>2. University details</h3>
                <p>Institution, location, global rank, and cover image</p>
              </div>
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="asUniversity">
                  University name <span style={{ color: "var(--rose)" }}>*</span>
                </label>
                <input
                  className="input"
                  id="asUniversity"
                  name="universityName"
                  value={formData.universityName}
                  onChange={handleChange}
                  placeholder="e.g. University of Edinburgh"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="asImage">University logo / cover URL</label>
                <input
                  className="input"
                  id="asImage"
                  name="universityImage"
                  value={formData.universityImage}
                  onChange={handleChange}
                  placeholder="https://..."
                />
              </div>
              <div className="field">
                <label htmlFor="asCountry">
                  Country <span style={{ color: "var(--rose)" }}>*</span>
                </label>
                <input
                  className="input"
                  id="asCountry"
                  name="universityCountry"
                  value={formData.universityCountry}
                  onChange={handleChange}
                  placeholder="e.g. UK"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="asCity">City</label>
                <input
                  className="input"
                  id="asCity"
                  name="universityCity"
                  value={formData.universityCity}
                  onChange={handleChange}
                  placeholder="e.g. Edinburgh"
                />
              </div>
              <div className="field">
                <label htmlFor="asRank">Global rank</label>
                <input
                  className="input"
                  id="asRank"
                  name="universityWorldRank"
                  type="number"
                  min="1"
                  value={formData.universityWorldRank}
                  onChange={handleChange}
                  placeholder="e.g. 27"
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <div className="form-section-head">
              <span className="form-section-icon">
                <FiDollarSign className="icon" />
              </span>
              <div>
                <h3>3. Fees &amp; deadline</h3>
                <p>
                  Amounts in USD; the student pays application fee + service
                  charge
                </p>
              </div>
            </div>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="asTuition">
                  Tuition fees <span className="field-hint">(optional)</span>
                </label>
                <input
                  className="input"
                  id="asTuition"
                  name="tuitionFees"
                  type="number"
                  min="0"
                  value={formData.tuitionFees}
                  onChange={handleChange}
                  placeholder="Yearly USD"
                />
              </div>
              <div className="field">
                <label htmlFor="asDeadline">
                  Application deadline <span style={{ color: "var(--rose)" }}>*</span>
                </label>
                <input
                  className="input"
                  id="asDeadline"
                  name="applicationDeadline"
                  type="date"
                  min={today()}
                  value={formData.applicationDeadline}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="asAppFee">
                  Application fee (USD){" "}
                  <span style={{ color: "var(--rose)" }}>*</span>
                </label>
                <input
                  className="input"
                  id="asAppFee"
                  name="applicationFees"
                  type="number"
                  min="0"
                  value={formData.applicationFees}
                  onChange={handleChange}
                  placeholder="e.g. 75"
                  required
                />
              </div>
              <div className="field">
                <label htmlFor="asService">
                  Service charge (USD){" "}
                  <span style={{ color: "var(--rose)" }}>*</span>
                </label>
                <input
                  className="input"
                  id="asService"
                  name="serviceCharge"
                  type="number"
                  min="0"
                  value={formData.serviceCharge}
                  onChange={handleChange}
                  placeholder="e.g. 10"
                  required
                />
              </div>
              <div className="field field-full">
                <span className="field-label">Created by</span>
                <div
                  className="detail-note"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "10px 12px",
                  }}
                >
                  <FiShield
                    className="icon"
                    style={{ color: "var(--emerald-600)" }}
                  />
                  <span>
                    <strong style={{ color: "var(--ink)", fontWeight: 500 }}>
                      {formData.postedUserEmail || user?.email}
                    </strong>{" "}
                    · taken from the signed-in account
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div
            className="form-actions"
            style={{ borderTop: "1px solid var(--border)", paddingTop: 16 }}
          >
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleReset}
              disabled={loading}
            >
              Reset fields
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? (
                <FiRefreshCw className="icon animate-spin" />
              ) : (
                <FiCheckCircle className="icon" />
              )}
              {loading ? "Publishing..." : "Publish scholarship"}
            </button>
          </div>
        </form>

        <aside className="form-aside">
          <section className="card listing-preview">
            <div className="listing-cover">
              <span className="listing-cover-tag">Live card preview</span>
              {previewImage ? (
                <img
                  src={previewImage}
                  alt=""
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              ) : (
                <div
                  style={{
                    width: "100%",
                    height: "100%",
                    display: "grid",
                    placeItems: "center",
                    color: "var(--muted)",
                  }}
                >
                  <FiImage className="icon" />
                </div>
              )}
            </div>
            <div className="listing-body">
              <h3>{formData.scholarshipName || "Scholarship name preview"}</h3>
              <p>
                {formData.universityName || "University name"} ·{" "}
                {formData.universityCountry || "Country"}
              </p>
              <div className="listing-meta">
                <span className="pill pill-approved">
                  {formData.scholarshipCategory || "Funding type"}
                </span>
                <span className="pill pill-neutral">
                  {formData.degree || "Degree"}
                </span>
                <span className="pill pill-neutral">
                  ${formatMoney(totalFee)} total fee
                </span>
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Before publishing</h2>
                <p className="card-sub">Checks used by the public details page</p>
              </div>
            </div>
            <div className="card-body">
              <div className="check-list">
                <div className="check-item">
                  <FiCheckCircle className="icon" />
                  <span>Deadline must be a future date.</span>
                </div>
                <div className="check-item">
                  <FiCheckCircle className="icon" />
                  <span>Total fee displays as application fee + service charge.</span>
                </div>
                <div className="check-item">
                  <FiCheckCircle className="icon" />
                  <span>Name, university, country, and fees are required.</span>
                </div>
                <div className="check-item is-muted">
                  <FiInfo className="icon" />
                  <span>
                    New listings appear immediately in the catalog and public
                    directory.
                  </span>
                </div>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};

export default AddScholarship;
