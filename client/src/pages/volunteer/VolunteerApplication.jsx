
import { useEffect, useState } from "react";
import {
  getVolunteerDistricts,
  getMyVolunteerApplication,
  submitVolunteerApplication,
} from "../../services/volunteerService";
import "./VolunteerManagement.css";

function VolunteerApplication() {
  const [districts, setDistricts] = useState([]);
  const [application, setApplication] = useState(null);
  const [form, setForm] = useState({
    districtId: "",
    motivation: "",
    skills: "",
    availability: "flexible",
    experience: "",
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const loadPage = async () => {
      try {
        const [districtData, applicationData] = await Promise.all([
          getVolunteerDistricts(),
          getMyVolunteerApplication(),
        ]);

        setDistricts(districtData.districts || []);
        setApplication(applicationData.application || null);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load volunteer information."
        );
      } finally {
        setLoading(false);
      }
    };

    loadPage();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (form.motivation.trim().length < 50) {
      setError("Please write at least 50 characters about your motivation.");
      return;
    }

    const skills = form.skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);

    if (skills.length > 10) {
      setError("Please enter no more than 10 skills.");
      return;
    }

    try {
      setSubmitting(true);

      const result = await submitVolunteerApplication({
        districtId: form.districtId,
        motivation: form.motivation.trim(),
        skills,
        availability: form.availability,
        experience: form.experience.trim(),
      });

      setApplication(result.application);
      setSuccess("Your volunteer application was submitted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to submit your application."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="volunteer-page">Loading volunteer information...</div>;
  }

  const status = application?.status;

  return (
    <main className="volunteer-page">
      <section className="volunteer-header">
        <span className="volunteer-eyebrow">JANSETU COMMUNITY PROGRAM</span>
        <h1>Become a Volunteer</h1>
        <p>
          Help your community report, track and improve local civic issues.
          Your contribution can make a real difference.
        </p>
      </section>

      {error && <div className="volunteer-alert error">{error}</div>}
      {success && <div className="volunteer-alert success">{success}</div>}

      {application ? (
        <section className="volunteer-panel">
          <div className="volunteer-panel-heading">
            <div>
              <span className="volunteer-eyebrow">YOUR APPLICATION</span>
              <h2>Application status</h2>
            </div>

            <span className={`volunteer-status ${status}`}>
              {status?.replace("_", " ")}
            </span>
          </div>

          <p className="volunteer-description">
            {status === "pending" &&
              "Your application has been submitted and is waiting for administrator review."}
            {status === "approved" &&
              "Your application has been approved. You now have volunteer access to JANSETU."}
            {status === "rejected" &&
              "Your application was not approved. Review the administrator's note below before applying again."}
          </p>

          <div className="volunteer-detail">
            <strong>District</strong>
            <span>{application.district?.name || "Not available"}</span>
          </div>

          <div className="volunteer-detail">
            <strong>Submitted</strong>
            <span>
              {application.createdAt
                ? new Date(application.createdAt).toLocaleDateString()
                : "Not available"}
            </span>
          </div>

          {application.reviewNote && (
            <div className="volunteer-review-note">
              <strong>Administrator's note</strong>
              <p>{application.reviewNote}</p>
            </div>
          )}

          {status === "approved" && (
            <p className="volunteer-help">
              Visit your staff dashboard to access volunteer tasks.
            </p>
          )}

          {status === "rejected" && (
            <p className="volunteer-help">
              You may submit a new application after rejection.
            </p>
          )}
        </section>
      ) : (
        <form className="volunteer-panel" onSubmit={handleSubmit}>
          <div className="volunteer-panel-heading">
            <div>
              <span className="volunteer-eyebrow">APPLICATION FORM</span>
              <h2>Tell us about yourself</h2>
            </div>
          </div>

          <label className="volunteer-field">
            Your district *
            <select
              name="districtId"
              value={form.districtId}
              onChange={handleChange}
              required
            >
              <option value="">Select your district</option>
              {districts.map((district) => (
                <option key={district._id} value={district._id}>
                  {district.name}
                  {district.state?.name ? ` — ${district.state.name}` : ""}
                </option>
              ))}
            </select>
          </label>

          <label className="volunteer-field">
            Why do you want to become a volunteer? *
            <textarea
              name="motivation"
              value={form.motivation}
              onChange={handleChange}
              minLength={50}
              maxLength={1000}
              rows={5}
              placeholder="Explain how you would like to contribute to your community..."
              required
            />
            <small>{form.motivation.length}/1000 characters (minimum 50)</small>
          </label>

          <label className="volunteer-field">
            Skills or areas of interest
            <input
              name="skills"
              value={form.skills}
              onChange={handleChange}
              placeholder="Community service, communication, coordination"
            />
            <small>Separate skills with commas. Maximum 10.</small>
          </label>

          <label className="volunteer-field">
            Availability *
            <select
              name="availability"
              value={form.availability}
              onChange={handleChange}
              required
            >
              <option value="weekdays">Weekdays</option>
              <option value="weekends">Weekends</option>
              <option value="flexible">Flexible</option>
            </select>
          </label>

          <label className="volunteer-field">
            Previous volunteering or community experience
            <textarea
              name="experience"
              value={form.experience}
              onChange={handleChange}
              maxLength={1000}
              rows={3}
              placeholder="Share any relevant experience (optional)..."
            />
          </label>

          <button
            className="volunteer-submit"
            type="submit"
            disabled={submitting || districts.length === 0}
          >
            {submitting ? "Submitting..." : "Submit application"}
          </button>
        </form>
      )}
    </main>
  );
}

export default VolunteerApplication;
