
import { useCallback, useEffect, useState } from "react";
import {
  getVolunteerApplications,
  reviewVolunteerApplication,
} from "../../services/volunteerService";
import "./VolunteerManagement.css";

function VolunteerApplications() {
  const [applications, setApplications] = useState([]);
  const [status, setStatus] = useState("pending");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [reviewNotes, setReviewNotes] = useState({});
  const [processingId, setProcessingId] = useState("");

  const loadApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getVolunteerApplications(status);
      setApplications(result.applications || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load applications."
      );
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleReview = async (applicationId, decision) => {
    const confirmation =
      decision === "approved"
        ? "Approve this volunteer application?"
        : "Reject this volunteer application?";

    if (!window.confirm(confirmation)) return;

    try {
      setProcessingId(applicationId);
      setError("");
      setMessage("");

      const result = await reviewVolunteerApplication(applicationId, {
        status: decision,
        reviewNote: reviewNotes[applicationId] || "",
      });

      setMessage(result.message || "Application reviewed successfully.");
      await loadApplications();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to review this application."
      );
    } finally {
      setProcessingId("");
    }
  };

  return (
    <main className="volunteer-page">
      <section className="volunteer-header">
        <span className="volunteer-eyebrow">JANSETU ADMINISTRATION</span>
        <h1>Volunteer Applications</h1>
        <p>Review applications and manage community volunteer approvals.</p>
      </section>

      {error && <div className="volunteer-alert error">{error}</div>}
      {message && <div className="volunteer-alert success">{message}</div>}

      <div className="volunteer-toolbar">
        <div>
          <strong>Applications</strong>
          <span>{applications.length} records</span>
        </div>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Filter applications by status"
        >
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="all">All applications</option>
        </select>
      </div>

      {loading ? (
        <div className="volunteer-panel">Loading applications...</div>
      ) : applications.length === 0 ? (
        <div className="volunteer-panel volunteer-empty">
          No applications found for this filter.
        </div>
      ) : (
        <div className="volunteer-application-list">
          {applications.map((application) => (
            <article className="volunteer-panel" key={application._id}>
              <div className="volunteer-panel-heading">
                <div>
                  <span className="volunteer-eyebrow">
                    {application.district?.name || "District unavailable"}
                  </span>
                  <h2>{application.applicant?.fullName || "Applicant"}</h2>
                  <p className="volunteer-description">
                    {application.applicant?.email}
                    {application.applicant?.phone
                      ? ` · ${application.applicant.phone}`
                      : ""}
                  </p>
                </div>

                <span className={`volunteer-status ${application.status}`}>
                  {application.status}
                </span>
              </div>

              <div className="volunteer-detail">
                <strong>Availability</strong>
                <span>{application.availability}</span>
              </div>

              <div className="volunteer-detail">
                <strong>Skills</strong>
                <span>
                  {application.skills?.length
                    ? application.skills.join(", ")
                    : "Not provided"}
                </span>
              </div>

              <div className="volunteer-review-note">
                <strong>Motivation</strong>
                <p>{application.motivation}</p>
              </div>

              {application.experience && (
                <div className="volunteer-review-note">
                  <strong>Experience</strong>
                  <p>{application.experience}</p>
                </div>
              )}

              {application.status === "pending" && (
                <>
                  <label className="volunteer-field">
                    Review note
                    <textarea
                      rows={2}
                      maxLength={500}
                      value={reviewNotes[application._id] || ""}
                      onChange={(event) =>
                        setReviewNotes((previous) => ({
                          ...previous,
                          [application._id]: event.target.value,
                        }))
                      }
                      placeholder="Optional feedback for the applicant..."
                    />
                  </label>

                  <div className="volunteer-actions">
                    <button
                      className="volunteer-submit"
                      disabled={processingId === application._id}
                      onClick={() =>
                        handleReview(application._id, "approved")
                      }
                    >
                      {processingId === application._id
                        ? "Processing..."
                        : "Approve application"}
                    </button>

                    <button
                      className="volunteer-reject"
                      disabled={processingId === application._id}
                      onClick={() =>
                        handleReview(application._id, "rejected")
                      }
                    >
                      Reject
                    </button>
                  </div>
                </>
              )}

              {application.reviewNote && (
                <div className="volunteer-review-note">
                  <strong>Review note</strong>
                  <p>{application.reviewNote}</p>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default VolunteerApplications;
