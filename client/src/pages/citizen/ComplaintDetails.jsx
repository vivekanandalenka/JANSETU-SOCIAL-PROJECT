
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  CalendarDays,
  FileText,
  Clock3,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  RefreshCw,
  History,
} from "lucide-react";
import {
  getComplaintById,
  getComplaintHistory,
  provideComplaintInformation,
} from "../../services/complaintService";
import ComplaintResolutionPanel from "../../components/staff/ComplaintResolutionPanel";

const statusLabels = {
  submitted: "Submitted",
  under_review: "Under review",
  needs_information: "Needs information",
  verified: "Verified",
  rejected: "Rejected",
  assigned: "Assigned",
  in_progress: "In progress",
  resolution_submitted: "Resolution submitted",
  rework_requested: "Rework requested",
  resolved: "Resolved",
  reopened: "Reopened",
  closed: "Closed",
};

const actionLabels = {
  submitted: "Report submitted",
  status_updated: "Status updated",
  information_requested: "Information requested",
  information_provided: "Information provided",
  verified: "Complaint verified",
  rejected: "Complaint rejected",
  assigned: "Department assigned",
  work_started: "Work started",
  resolution_submitted: "Resolution submitted",
  rework_requested: "Additional work requested",
  resolved: "Complaint resolved",
  reopened: "Complaint reopened",
  closed: "Complaint closed",
  comment_added: "Comment added",
};

const formatDate = (date) =>
  new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

function ComplaintDetails() {
  const { complaintId } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [historyError, setHistoryError] = useState("");
  const [informationMessage, setInformationMessage] = useState("");
  const [informationSubmitting, setInformationSubmitting] = useState(false);
  const [informationSuccess, setInformationSuccess] = useState("");
  const [informationError, setInformationError] = useState("");

  const fetchDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      setHistoryError("");
      setComplaint(null);
      setHistory([]);

      const response = await getComplaintById(complaintId);
      setComplaint(response.complaint);

      try {
        const historyResponse = await getComplaintHistory(complaintId);
        setHistory(historyResponse.history || []);
      } catch (historyErr) {
        setHistoryError(
          historyErr.response?.data?.message ||
            "Unable to load complaint history."
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load complaint details."
      );
    } finally {
      setLoading(false);
    }
  }, [complaintId]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const handleInformationSubmit = async (event) => {
    event.preventDefault();
    setInformationError("");
    setInformationSuccess("");

    if (informationMessage.trim().length < 3) {
      setInformationError("Please enter at least 3 characters.");
      return;
    }

    try {
      setInformationSubmitting(true);
      const response = await provideComplaintInformation(
        complaintId,
        informationMessage.trim()
      );
      setInformationMessage("");
      setInformationSuccess(response.message || "Additional information submitted.");
      await fetchDetails();
    } catch (err) {
      setInformationError(
        err.response?.data?.message || "Unable to submit additional information."
      );
    } finally {
      setInformationSubmitting(false);
    }
  };

  const currentStatus = complaint?.status;

  const isResolved = ["resolved", "closed"].includes(currentStatus);
  const isRejected = currentStatus === "rejected";
  const isReopened = currentStatus === "reopened";

  const getPriorityStyle = (priority) => {
    if (priority === "critical") return "bg-red-50 text-red-700";
    if (priority === "high") return "bg-orange-50 text-orange-700";
    if (priority === "medium") return "bg-yellow-50 text-yellow-800";
    return "bg-green-50 text-green-700";
  };

  return (
    <div className="min-h-screen bg-[#F6F5EF] text-[#25352E]">
      <header className="border-b border-[#123D2C]/10 bg-[#F6F5EF]">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-5 py-4 sm:px-8">
          <button
            onClick={() => navigate("/citizen/my-complaints")}
            className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-[#123D2C] hover:opacity-70"
          >
            <ArrowLeft size={19} />
            Back to my complaints
          </button>

          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#123D2C] text-[#C5E86C]">
              <ShieldCheck size={19} />
            </div>
            <span className="text-lg font-black text-[#123D2C]">
              JANSETU
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8 lg:py-14">
        {loading ? (
          <div className="space-y-5">
            <div className="h-44 animate-pulse rounded-3xl bg-[#E7EDDA]" />
            <div className="h-80 animate-pulse rounded-3xl bg-[#E7EDDA]" />
          </div>
        ) : error ? (
          <div className="rounded-3xl border border-red-200 bg-white px-6 py-16 text-center">
            <AlertCircle size={35} className="mx-auto text-red-500" />
            <h2 className="mt-4 text-xl font-black text-[#123D2C]">
              Complaint unavailable
            </h2>
            <p className="mt-2 text-sm text-[#25352E]/60">{error}</p>
            <button
              onClick={fetchDetails}
              className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#123D2C] px-6 py-3 text-sm font-bold text-white"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        ) : complaint ? (
          <>
            <section className="rounded-3xl bg-[#123D2C] p-7 text-white sm:p-10">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#C5E86C]">
                  Complaint details
                </span>

                <span className="text-xs font-semibold text-white/50">
                  Reference: {complaint._id}
                </span>
              </div>

              <h1 className="mt-7 max-w-3xl text-3xl font-black leading-tight sm:text-5xl">
                {complaint.title}
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-white/65">
                Track your report and follow its progress through the JANSETU
                civic response process.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <span className="rounded-full bg-white/10 px-4 py-2 text-xs font-semibold">
                  {complaint.category}
                </span>

                <span
                  className={`rounded-full px-4 py-2 text-xs font-bold ${getPriorityStyle(
                    complaint.priority
                  )}`}
                >
                  {complaint.priority} priority
                </span>
              </div>
            </section>

            <div className="mt-7 grid gap-7 lg:grid-cols-[1.3fr_0.7fr]">
              <section className="rounded-3xl border border-[#123D2C]/10 bg-white p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E7EDDA] text-[#668D3D]">
                    <History size={20} />
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-[#668D3D]">
                      Actual complaint activity
                    </p>
                    <h2 className="mt-1 text-xl font-black text-[#123D2C]">
                      Progress history
                    </h2>
                  </div>
                </div>

                <div className="mt-8 flex items-center gap-3 rounded-2xl bg-[#F6F5EF] p-5">
                  {isResolved ? (
                    <CheckCircle2 className="text-green-600" size={22} />
                  ) : isRejected ? (
                    <AlertCircle className="text-red-600" size={22} />
                  ) : (
                    <Clock3 className="text-[#668D3D]" size={22} />
                  )}

                  <div>
                    <p className="text-xs text-[#25352E]/50">
                      Current status
                    </p>
                    <p className="mt-1 font-black text-[#123D2C]">
                      {statusLabels[currentStatus] || currentStatus}
                    </p>
                  </div>
                </div>

                {isReopened && (
                  <div className="mt-5 rounded-xl bg-orange-50 p-4 text-sm text-orange-800">
                    This complaint has been reopened and requires further
                    attention.
                  </div>
                )}

                {isRejected && (
                  <div className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                    This complaint has been marked as rejected. Please check
                    with the relevant support team if you need clarification.
                  </div>
                )}

                <div className="mt-8">
                  <div className="mb-6 flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#123D2C]">
                      Recorded events
                    </h3>
                    <span className="rounded-full bg-[#E7EDDA] px-3 py-1 text-[10px] font-bold text-[#668D3D]">
                      {history.length} events
                    </span>
                  </div>

                  {historyError ? (
                    <div className="rounded-xl bg-red-50 p-5 text-sm text-red-700">
                      <p>{historyError}</p>
                      <button
                        onClick={fetchDetails}
                        className="mt-3 cursor-pointer font-bold underline"
                      >
                        Retry loading history
                      </button>
                    </div>
                  ) : history.length === 0 ? (
                    <div className="rounded-xl bg-[#F6F5EF] p-6 text-center">
                      <Clock3
                        size={25}
                        className="mx-auto text-[#668D3D]"
                      />
                      <p className="mt-3 text-sm font-bold text-[#123D2C]">
                        No history available yet
                      </p>
                      <p className="mt-2 text-xs leading-6 text-[#25352E]/50">
                        Complaint activity will appear here when an event is
                        recorded.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-0">
                      {history.map((event, index) => {
                        const isLatest = index === history.length - 1;

                        return (
                          <div
                            key={event._id || `${event.action}-${event.createdAt}-${index}`}
                            className="flex gap-4"
                          >
                            <div className="flex flex-col items-center">
                              <div
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                                  isLatest
                                    ? "bg-[#123D2C] text-[#C5E86C]"
                                    : "bg-[#E7EDDA] text-[#668D3D]"
                                }`}
                              >
                                <CheckCircle2 size={18} />
                              </div>

                              {index !== history.length - 1 && (
                                <div className="my-1 min-h-12 w-0.5 flex-1 bg-[#E7EDDA]" />
                              )}
                            </div>

                            <div className="min-w-0 pb-8">
                              <p className="text-sm font-bold text-[#123D2C]">
                                {actionLabels[event.action] ||
                                  formatEventAction(event.action)}
                              </p>

                              <p className="mt-2 text-xs leading-6 text-[#25352E]/60">
                                {event.description}
                              </p>

                              {event.previousStatus && event.newStatus && (
                                <p className="mt-2 text-[10px] font-semibold text-[#668D3D]">
                                  {statusLabels[event.previousStatus] ||
                                    event.previousStatus}
                                  {" → "}
                                  {statusLabels[event.newStatus] ||
                                    event.newStatus}
                                </p>
                              )}

                              <p className="mt-2 text-[10px] text-[#25352E]/40">
                                {formatDate(event.createdAt)}
                              </p>

                              {isLatest && (
                                <span className="mt-2 inline-block rounded-full bg-[#E7EDDA] px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-[#668D3D]">
                                  Latest activity
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>

              <aside className="space-y-5">
                <section className="rounded-3xl border border-[#123D2C]/10 bg-white p-6">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#668D3D]">
                    Report information
                  </p>

                  <div className="mt-6 space-y-6">
                    <div className="flex gap-3">
                      <MapPin size={19} className="shrink-0 text-[#668D3D]" />
                      <div>
                        <p className="text-xs text-[#25352E]/45">
                          Reported district
                        </p>
                        <p className="mt-1 text-sm font-bold text-[#123D2C]">
                          {complaint.location?.district || "Not specified"}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <CalendarDays
                        size={19}
                        className="shrink-0 text-[#668D3D]"
                      />
                      <div>
                        <p className="text-xs text-[#25352E]/45">
                          Submitted on
                        </p>
                        <p className="mt-1 text-sm font-bold text-[#123D2C]">
                          {formatDate(complaint.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <FileText
                        size={19}
                        className="shrink-0 text-[#668D3D]"
                      />
                      <div>
                        <p className="text-xs text-[#25352E]/45">
                          Category
                        </p>
                        <p className="mt-1 text-sm font-bold text-[#123D2C]">
                          {complaint.category}
                        </p>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="rounded-3xl bg-[#E7EDDA] p-6">
                  <ShieldCheck size={25} className="text-[#668D3D]" />
                  <h3 className="mt-4 text-lg font-black text-[#123D2C]">
                    Your report matters.
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#25352E]/65">
                    Keep your reference ID safe. You can use it when discussing
                    this complaint with the JANSETU support team.
                  </p>
                </section>
              </aside>
            </div>

            <section className="mt-7 rounded-3xl border border-[#123D2C]/10 bg-white p-6 sm:p-8">
              <p className="text-xs font-bold uppercase tracking-widest text-[#668D3D]">
                Your submitted description
              </p>
              <h2 className="mt-2 text-xl font-black text-[#123D2C]">
                What happened?
              </h2>
              <p className="mt-4 whitespace-pre-wrap text-sm leading-8 text-[#25352E]/70">
                {complaint.description}
              </p>
            </section>

            {complaint.status === "needs_information" && (
              <section className="mt-7 rounded-3xl border border-amber-200 bg-amber-50 p-6 sm:p-8">
                <p className="text-xs font-bold uppercase tracking-widest text-amber-700">Action required</p>
                <h2 className="mt-2 text-xl font-black text-[#123D2C]">The review team needs more information</h2>
                <p className="mt-2 text-sm leading-6 text-gray-600">Reply below with the requested details. Your response will be added to the public complaint timeline and the review will continue.</p>
                {informationError && <p className="mt-4 rounded-xl bg-red-100 p-3 text-sm text-red-700">{informationError}</p>}
                {informationSuccess && <p className="mt-4 rounded-xl bg-green-100 p-3 text-sm text-green-800">{informationSuccess}</p>}
                <form onSubmit={handleInformationSubmit} className="mt-5 space-y-3">
                  <textarea value={informationMessage} onChange={(event) => setInformationMessage(event.target.value)} rows={4} maxLength={500} required placeholder="Provide the additional information requested by the review team..." className="w-full resize-y rounded-xl border border-amber-200 bg-white px-4 py-3 text-sm outline-none focus:border-amber-500" />
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs text-gray-500">{informationMessage.length}/500</span>
                    <button type="submit" disabled={informationSubmitting || informationMessage.trim().length < 3} className="rounded-xl bg-[#123D2C] px-5 py-3 text-sm font-bold text-white hover:bg-[#1B563C] disabled:opacity-50">
                      {informationSubmitting ? "Submitting..." : "Submit Information"}
                    </button>
                  </div>
                </form>
              </section>
            )}

            {informationSuccess && complaint.status !== "needs_information" && (
              <p className="mt-5 rounded-xl bg-green-50 p-4 text-sm text-green-800">{informationSuccess}</p>
            )}

            {complaint.attachments?.length > 0 && (
              <section className="mt-7 rounded-3xl border border-[#123D2C]/10 bg-white p-6 sm:p-8">
                <p className="text-xs font-bold uppercase tracking-widest text-[#668D3D]">
                  Supporting evidence
                </p>
                <h2 className="mt-2 text-xl font-black text-[#123D2C]">Photos submitted with your report</h2>
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {complaint.attachments.map((image, index) => (
                    <a key={image.publicId || index} href={image.url} target="_blank" rel="noreferrer">
                      <img src={image.url} alt={`Complaint evidence ${index + 1}`} className="h-36 w-full rounded-xl object-cover" />
                    </a>
                  ))}
                </div>
              </section>
            )}

            <div className="mt-7">
              <ComplaintResolutionPanel
                complaintId={complaint._id}
                status={complaint.status}
                userRole="citizen"
              />
            </div>
          </>
        ) : null}
      </main>

      <footer className="border-t border-[#123D2C]/10 px-5 py-7 text-center text-xs text-[#25352E]/45">
        JANSETU — Smart Civic Network · Every problem deserves attention.
      </footer>
    </div>
  );
}

function formatEventAction(action = "") {
  return action.replaceAll("_", " ").replace(/\b\w/g, (char) =>
    char.toUpperCase()
  );
}

export default ComplaintDetails;
