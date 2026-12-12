
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  ClipboardList,
  Clock3,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  MapPin,
  CalendarDays,
  FileText,
  Eye,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getMyComplaints } from "../../services/complaintService";

const statusStyles = {
  submitted: "bg-blue-50 text-blue-700",
  under_review: "bg-amber-50 text-amber-700",
  needs_information: "bg-orange-50 text-orange-700",
  verified: "bg-purple-50 text-purple-700",
  rejected: "bg-red-50 text-red-700",
  assigned: "bg-indigo-50 text-indigo-700",
  in_progress: "bg-cyan-50 text-cyan-700",
  resolution_submitted: "bg-teal-50 text-teal-700",
  rework_requested: "bg-amber-50 text-amber-700",
  resolved: "bg-green-50 text-green-700",
  reopened: "bg-orange-50 text-orange-700",
  closed: "bg-gray-100 text-gray-600",
};

const formatStatus = (status = "submitted") =>
  status.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

function MyComplaints() {
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyComplaints();
      setComplaints(response.complaints || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your complaints. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const openComplaint = (complaintId) => {
    navigate(`/citizen/complaints/${complaintId}`);
  };

  const totalComplaints = complaints.length;

  const activeComplaints = complaints.filter((complaint) =>
    [
      "submitted",
      "under_review",
      "needs_information",
      "verified",
      "assigned",
      "in_progress",
      "resolution_submitted",
      "reopened",
    ].includes(complaint.status)
  ).length;

  const resolvedComplaints = complaints.filter((complaint) =>
    ["resolved", "closed"].includes(complaint.status)
  ).length;

  return (
    <div className="min-h-screen bg-[#F6F5EF] text-[#25352E]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#25352E]/10 bg-[#F6F5EF]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1250px] items-center justify-between px-5 sm:px-8">
          <button
            onClick={() => navigate("/citizen/dashboard")}
            className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#25352E]/65 transition hover:text-[#123D2C]"
          >
            <ArrowLeft size={18} />
            Back to dashboard
          </button>

          <div className="text-right">
            <h1 className="text-lg font-black tracking-[0.15em] text-[#123D2C]">
              JANSETU
            </h1>
            <p className="text-[9px] tracking-[0.17em] text-[#25352E]/45">
              SMART CIVIC NETWORK
            </p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1250px] px-5 py-10 sm:px-8 sm:py-14">
        {/* Heading */}
        <motion.section
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <p className="mb-4 text-[10px] font-bold tracking-[0.2em] text-[#668D3D]">
            YOUR CIVIC ACTIVITY
          </p>

          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">
                My complaints<span className="text-[#668D3D]">.</span>
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-[#25352E]/55">
                Every report is a step towards a better neighbourhood.
                Track your submissions and follow their progress here.
              </p>
            </div>

            <button
              onClick={() => navigate("/citizen/report-issue")}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#123D2C] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#1B5039]"
            >
              Report a problem
              <ArrowUpRight size={17} />
            </button>
          </div>
        </motion.section>

        {/* Statistics */}
        <section className="mb-12 grid gap-4 sm:grid-cols-3">
          <div className="border-l-2 border-[#668D3D] bg-white/60 p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#25352E]/55">
                Total reports
              </p>
              <ClipboardList size={19} className="text-[#668D3D]" />
            </div>

            <p className="mt-4 text-4xl font-semibold">{totalComplaints}</p>
            <p className="mt-2 text-[10px] text-[#25352E]/45">
              All your submissions
            </p>
          </div>

          <div className="border-l-2 border-[#D6A43C] bg-white/60 p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#25352E]/55">
                Active reports
              </p>
              <Clock3 size={19} className="text-[#D6A43C]" />
            </div>

            <p className="mt-4 text-4xl font-semibold">{activeComplaints}</p>
            <p className="mt-2 text-[10px] text-[#25352E]/45">
              Currently in the process
            </p>
          </div>

          <div className="border-l-2 border-green-600 bg-white/60 p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-[#25352E]/55">
                Resolved reports
              </p>
              <CheckCircle2 size={19} className="text-green-600" />
            </div>

            <p className="mt-4 text-4xl font-semibold">
              {resolvedComplaints}
            </p>
            <p className="mt-2 text-[10px] text-[#25352E]/45">
              Resolved or closed
            </p>
          </div>
        </section>

        {/* Complaints list */}
        <section>
          <div className="mb-6 flex items-center justify-between border-b border-[#25352E]/15 pb-5">
            <div>
              <p className="text-[10px] font-bold tracking-[0.18em] text-[#668D3D]">
                YOUR SUBMISSIONS
              </p>
              <h3 className="mt-2 text-xl font-bold">Report history</h3>
            </div>

            <button
              onClick={fetchComplaints}
              disabled={loading}
              className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#123D2C] transition hover:text-[#668D3D] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="flex min-h-[250px] flex-col items-center justify-center">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#E7EDDA] border-t-[#123D2C]" />
              <p className="mt-4 text-xs text-[#25352E]/50">
                Loading your complaints...
              </p>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
              <AlertCircle className="mx-auto text-red-500" size={28} />
              <p className="mt-3 text-sm font-semibold text-red-700">
                Something went wrong
              </p>
              <p className="mt-2 text-xs text-red-600">{error}</p>

              <button
                onClick={fetchComplaints}
                className="mt-5 cursor-pointer rounded-lg bg-[#123D2C] px-5 py-2.5 text-xs font-semibold text-white"
              >
                Try again
              </button>
            </div>
          ) : complaints.length === 0 ? (
            <div className="py-20 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E7EDDA] text-[#668D3D]">
                <FileText size={27} />
              </div>

              <h3 className="mt-5 text-lg font-bold">
                No complaints yet
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-[#25352E]/50">
                You haven't submitted any civic reports yet. Start by
                reporting an issue in your neighbourhood.
              </p>

              <button
                onClick={() => navigate("/citizen/report-issue")}
                className="mt-6 cursor-pointer rounded-xl bg-[#123D2C] px-6 py-3 text-xs font-semibold text-white hover:bg-[#1B5039]"
              >
                Submit your first report
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {complaints.map((complaint, index) => (
                <motion.article
                  key={complaint._id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => openComplaint(complaint._id)}
                  className="group cursor-pointer border border-[#25352E]/10 bg-white/70 p-5 transition hover:border-[#668D3D]/50 hover:bg-white sm:p-7"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold tracking-wider text-[#668D3D]">
                        {complaint.category}
                      </p>

                      <h4 className="mt-2 text-lg font-bold leading-snug transition group-hover:text-[#668D3D]">
                        {complaint.title}
                      </h4>

                      <p className="mt-3 line-clamp-2 max-w-2xl text-xs leading-6 text-[#25352E]/55">
                        {complaint.description}
                      </p>
                    </div>

                    <span
                      className={`w-fit shrink-0 rounded-full px-3 py-1.5 text-[10px] font-bold ${
                        statusStyles[complaint.status] ||
                        "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {formatStatus(complaint.status)}
                    </span>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#25352E]/10 pt-4">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[10px] text-[#25352E]/50">
                      <span className="flex items-center gap-2">
                        <MapPin size={14} />
                        {complaint.location?.district || "District not available"}
                      </span>

                      <span className="flex items-center gap-2">
                        <CalendarDays size={14} />
                        {formatDate(complaint.createdAt)}
                      </span>

                      <span className="font-semibold uppercase tracking-wider">
                        {complaint.priority || "Medium"} priority
                      </span>
                    </div>

                    <span className="flex items-center gap-2 text-xs font-bold text-[#123D2C] transition group-hover:text-[#668D3D]">
                      <Eye size={15} />
                      View details
                      <ArrowUpRight size={15} />
                    </span>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </section>

        {/* Footer note */}
        <div className="mt-12 border-t border-[#25352E]/15 pt-6">
          <p className="text-center text-[10px] leading-5 text-[#25352E]/40">
            JANSETU · Every Problem Deserves Attention. Every Citizen
            Deserves an Answer.
          </p>
        </div>
      </main>
    </div>
  );
}

export default MyComplaints;
