import React, { useState } from "react";
import Swal from "sweetalert2";
import useAxiosSecure from "../../../Hooks/useAxiosSecure";
import { FiRefreshCw, FiSave, FiShield } from "react-icons/fi";
import { Modal } from "./dashboardUtils";

const UpdateScholarshipModal = ({ scholarship, onClose, onUpdate }) => {
  const [saving, setSaving] = useState(false);
  const axiosSecure = useAxiosSecure();

  const { _id, ...restData } = scholarship;
  const [formData, setFormData] = useState(restData);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSaving(true);

    axiosSecure
      .patch(`/scholarships/${_id}`, formData)
      .then(() => {
        Swal.fire({
          title: "Update Successful",
          text: "The scholarship records have been updated in the core system.",
          icon: "success",
          confirmButtonColor: "#16a34a",
          background: "#ffffff",
          timer: 2500,
        });
        onUpdate({ _id, ...formData });
        onClose();
      })
      .catch((error) => {
        console.error("Update error:", error);
        Swal.fire({
          title: "System Error",
          text:
            error.response?.data?.message ||
            error.message ||
            "Unable to sync updates.",
          icon: "error",
          confirmButtonColor: "#EF4444",
        });
      })
      .finally(() => setSaving(false));
  };

  return (
    <Modal
      open
      onClose={onClose}
      title="Edit scholarship"
      subtitle={`${scholarship.scholarshipName || "Update listing details"} · update and save to the catalog.`}
      labelledBy="editScholarshipTitle"
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            form="editScholarshipForm"
            className="btn btn-primary"
            disabled={saving}
          >
            {saving ? (
              <FiRefreshCw className="icon animate-spin" />
            ) : (
              <FiSave className="icon" />
            )}
            {saving ? "Saving..." : "Save changes"}
          </button>
        </>
      }
    >
      <form id="editScholarshipForm" onSubmit={handleSubmit}>
        <div className="modal-body">
          <div className="form-grid">
            <div className="field field-full">
              <label htmlFor="esName">Scholarship name</label>
              <input
                className="input"
                id="esName"
                name="scholarshipName"
                value={formData.scholarshipName || ""}
                onChange={handleChange}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="esSubject">Subject / field</label>
              <input
                className="input"
                id="esSubject"
                name="subjectCategory"
                value={formData.subjectCategory || ""}
                onChange={handleChange}
                placeholder="e.g. Computer Science"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="esFunding">Funding category</label>
              <input
                className="input"
                id="esFunding"
                name="scholarshipCategory"
                value={formData.scholarshipCategory || ""}
                onChange={handleChange}
                list="edit-funding-options"
                placeholder="e.g. Full Fund"
              />
              <datalist id="edit-funding-options">
                <option value="Full Fund" />
                <option value="Partial" />
                <option value="Self Fund" />
                <option value="Full Tuition" />
              </datalist>
            </div>
            <div className="field">
              <label htmlFor="esDegree">Degree level</label>
              <input
                className="input"
                id="esDegree"
                name="degree"
                value={formData.degree || ""}
                onChange={handleChange}
                list="edit-degree-options"
                placeholder="e.g. Masters"
              />
              <datalist id="edit-degree-options">
                <option value="Bachelor" />
                <option value="Masters" />
                <option value="PhD" />
              </datalist>
            </div>
            <div className="field">
              <label htmlFor="esUniversity">University name</label>
              <input
                className="input"
                id="esUniversity"
                name="universityName"
                value={formData.universityName || ""}
                onChange={handleChange}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="esImage">University image URL</label>
              <input
                className="input"
                id="esImage"
                name="universityImage"
                value={formData.universityImage || ""}
                onChange={handleChange}
                placeholder="https://..."
              />
            </div>
            <div className="field">
              <label htmlFor="esCountry">Country</label>
              <input
                className="input"
                id="esCountry"
                name="universityCountry"
                value={formData.universityCountry || ""}
                onChange={handleChange}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="esCity">City</label>
              <input
                className="input"
                id="esCity"
                name="universityCity"
                value={formData.universityCity || ""}
                onChange={handleChange}
              />
            </div>
            <div className="field">
              <label htmlFor="esRank">Global rank</label>
              <input
                className="input"
                id="esRank"
                name="universityWorldRank"
                type="number"
                min="1"
                value={formData.universityWorldRank || ""}
                onChange={handleChange}
              />
            </div>
            <div className="field">
              <label htmlFor="esTuition">Tuition fees (USD)</label>
              <input
                className="input"
                id="esTuition"
                name="tuitionFees"
                type="number"
                min="0"
                value={formData.tuitionFees || ""}
                onChange={handleChange}
              />
            </div>
            <div className="field">
              <label htmlFor="esFee">Application fee (USD)</label>
              <input
                className="input"
                id="esFee"
                name="applicationFees"
                type="number"
                min="0"
                value={formData.applicationFees || ""}
                onChange={handleChange}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="esService">Service charge (USD)</label>
              <input
                className="input"
                id="esService"
                name="serviceCharge"
                type="number"
                min="0"
                value={formData.serviceCharge || ""}
                onChange={handleChange}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="esDeadline">Application deadline</label>
              <input
                className="input"
                id="esDeadline"
                name="applicationDeadline"
                type="date"
                value={formData.applicationDeadline || ""}
                onChange={handleChange}
                required
              />
            </div>
            <div className="field">
              <span className="field-label">Created by</span>
              <div
                className="detail-note"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 12px",
                  minHeight: 37,
                }}
              >
                <FiShield
                  className="icon"
                  style={{ color: "var(--emerald-600)" }}
                />
                <span className="mono" style={{ overflowWrap: "anywhere" }}>
                  {formData.postedUserEmail || "Unknown account"}
                </span>
              </div>
            </div>
          </div>
          <p className="detail-note" style={{ marginTop: 14 }}>
            Post date: {formData.postDate || "—"} · Entry ID: {_id}
          </p>
        </div>
      </form>
    </Modal>
  );
};

export default UpdateScholarshipModal;
