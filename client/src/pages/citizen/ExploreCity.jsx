
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Search,
  MapPin,
  SlidersHorizontal,
  AlertCircle,
  Clock3,
  CheckCircle2,
  RefreshCw,
  Globe2,
  ArrowUpRight,
  FileSearch,
} from "lucide-react";
import { getPublicComplaints } from "../../services/complaintService";

const categories = [
  "All Categories",
  "Roads and potholes",
  "Garbage and sanitation",
  "Water supply",
  "Drainage and sewage",
  "Streetlights",
  "Electricity infrastructure",
  "Public parks",
  "Public infrastructure",
  "Environmental problems",
  "Other civic issues",
];

const statuses = [
  "All Statuses",
  "submitted",
  "under_review",
  "verified",
  "assigned",
  "in_progress",
  "resolution_submitted",
  "resolved",
  "reopened",
  "closed",
];

const statusLabels = {
  submitted: "Submitted",
  under_review: "Under review",
  needs_information: "Needs information",
  verified: "Verified",
  rejected: "Rejected",
  assigned: "Assigned",
  in_progress: "In progress",
  resolution_submitted: "Resolution submitted",
  resolved: "Resolved",
  reopened: "Reopened",
  closed: "Closed",
};

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

function ExploreCity() {
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [status, setStatus] = useState("All Statuses");

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getPublicComplaints();
      setComplaints(data.complaints || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load public complaints. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const filteredComplaints = useMemo(() => {
    return complaints.filter((complaint) => {
      const matchesSearch =
        complaint.title.toLowerCase().includes(search.toLowerCase()) ||
        complaint.district.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        category === "All Categories" ||
        complaint.category === category;

      const matchesStatus =
        status === "All Statuses" ||
        complaint.status === status;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [complaints, search, category, status]);

  const resolvedCount = complaints.filter(
    (item) => item.status === "resolved" || item.status === "closed"
  ).length;

  const activeCount = complaints.length - resolvedCount;

  const getPriorityStyle = (priority) => {
    if (priority === "critical") return "bg-red-50 text-red-700";
    if (priority === "high") return "bg-orange-50 text-orange-700";
    if (priority === "medium") return "bg-yellow-50 text-yellow-800";
    return "bg-green-50 text-green-700";
  };

  return (
    <div className="min-h-screen bg-[#F6F5EF] text-[#25352E]">
      <header className="sticky top-0 z-30 border-b border-[#123D2C]/10 bg-[#F6F5EF]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1500px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
          <button
            onClick={() => navigate("/citizen/dashboard")}
            className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-[#123D2C] transition hover:opacity-70"
          >
            <ArrowLeft size={19} />
            Back to dashboard
          </button>

          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#123D2C] text-[#C5E86C]">
              <Globe2 size={19} />
            </div>
            <span className="text-lg font-black tracking-tight text-[#123D2C]">
              JANSETU
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        <section className="relative overflow-hidden rounded-[32px] bg-[#123D2C] px-7 py-10 text-white sm:px-12 sm:py-14">
          <div className="absolute -right-16 -top-24 h-80 w-80 rounded-full border border-white/10" />
          <div className="absolute -right-5 -top-12 h-64 w-64 rounded-full border border-white/10" />

          <div className="relative z-10 max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-[#C5E86C]">
              <Globe2 size={14} />
              THE CITIZEN'S PUBLIC VIEW
            </div>

            <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-6xl">
              Your city.
              <br />
              <span className="text-[#C5E86C]">Your voice.</span>
              <br />
              Shared progress.
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-7 text-white/70 sm:text-base">
              Explore civic issues reported by citizens, understand what's
              happening around your district, and follow the progress toward
              better public spaces.
            </p>

            <button
              onClick={() => navigate("/citizen/report-issue")}
              className="mt-8 inline-flex cursor-pointer items-center gap-3 rounded-full bg-[#C5E86C] px-6 py-3.5 text-sm font-bold text-[#123D2C] transition hover:bg-white"
            >
              Report an issue <ArrowUpRight size={17} />
            </button>
          </div>
        </section>

        <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#123D2C]/10 bg-white p-6">
            <p className="text-xs font-bold uppercase tracking-widest text-[#668D3D]">
              Public reports
            </p>
            <p className="mt-3 text-4xl font-black text-[#123D2C]">
              {complaints.length}
            </p>
            <p className="mt-2 text-sm text-[#25352E]/60">
              Issues shared by citizens
            </p>
          </div>

          <div className="rounded-2xl border border-[#123D2C]/10 bg-white p-6">
            <p className="text-xs font-bold uppercase tracking-widest text-[#668D3D]">
              Active issues
            </p>
            <p className="mt-3 text-4xl font-black text-[#123D2C]">
              {activeCount}
            </p>
            <p className="mt-2 text-sm text-[#25352E]/60">
              Still moving toward resolution
            </p>
          </div>

          <div className="rounded-2xl border border-[#123D2C]/10 bg-white p-6">
            <p className="text-xs font-bold uppercase tracking-widest text-[#668D3D]">
              Resolved issues
            </p>
            <p className="mt-3 text-4xl font-black text-[#123D2C]">
              {resolvedCount}
            </p>
            <p className="mt-2 text-sm text-[#25352E]/60">
              Marked resolved or closed
            </p>
          </div>
        </section>

        <section className="mt-14">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#668D3D]">
                The public record
              </p>
              <h2 className="mt-3 text-3xl font-black tracking-tight text-[#123D2C] sm:text-4xl">
                Issues across the community.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-[#25352E]/60">
                Browse reports, discover recurring problems and see how civic
                concerns are progressing.
              </p>
            </div>

            <button
              onClick={fetchComplaints}
              disabled={loading}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-[#123D2C]/15 bg-white px-5 py-3 text-sm font-semibold text-[#123D2C] transition hover:bg-[#E7EDDA] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              Refresh reports
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 lg:grid-cols-[1fr_240px_210px]">
            <div className="flex items-center gap-3 rounded-xl border border-[#123D2C]/10 bg-white px-4">
              <Search size={19} className="shrink-0 text-[#668D3D]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by issue title or district..."
                className="w-full bg-transparent py-4 text-sm outline-none placeholder:text-[#25352E]/35"
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="cursor-pointer rounded-xl border border-[#123D2C]/10 bg-white px-4 py-4 text-sm text-[#25352E] outline-none"
            >
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="cursor-pointer rounded-xl border border-[#123D2C]/10 bg-white px-4 py-4 text-sm text-[#25352E] outline-none"
            >
              {statuses.map((item) => (
                <option key={item} value={item}>
                  {item === "All Statuses"
                    ? item
                    : statusLabels[item] || item}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-5 flex items-center justify-between text-xs text-[#25352E]/50">
            <span className="flex items-center gap-2">
              <SlidersHorizontal size={14} />
              Showing {filteredComplaints.length} of {complaints.length} reports
            </span>
            <span>Latest reports first</span>
          </div>

          {error && (
            <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              <div className="flex items-center gap-2 font-semibold">
                <AlertCircle size={17} />
                {error}
              </div>
              <button
                onClick={fetchComplaints}
                className="mt-3 cursor-pointer font-bold underline"
              >
                Try again
              </button>
            </div>
          )}

          {loading ? (
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-52 animate-pulse rounded-2xl bg-[#E7EDDA]"
                />
              ))}
            </div>
          ) : !error && filteredComplaints.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-dashed border-[#123D2C]/20 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E7EDDA] text-[#668D3D]">
                <FileSearch size={25} />
              </div>
              <h3 className="mt-5 text-xl font-black text-[#123D2C]">
                No matching reports found
              </h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#25352E]/55">
                Try changing your search or filters. New public reports will
                appear here as citizens share them.
              </p>
              <button
                onClick={() => {
                  setSearch("");
                  setCategory("All Categories");
                  setStatus("All Statuses");
                }}
                className="mt-6 cursor-pointer rounded-full bg-[#123D2C] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#245B43]"
              >
                Clear filters
              </button>
            </div>
          ) : (
            !error && (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {filteredComplaints.map((complaint) => (
                  <article
                    key={complaint._id}
                    className="rounded-2xl border border-[#123D2C]/10 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-[#123D2C]/5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="rounded-full bg-[#E7EDDA] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-[#315B35]">
                        {complaint.category}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide ${getPriorityStyle(
                          complaint.priority
                        )}`}
                      >
                        {complaint.priority} priority
                      </span>
                    </div>

                    <h3 className="mt-5 text-xl font-black leading-snug text-[#123D2C]">
                      {complaint.title}
                    </h3>

                    <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-[#25352E]/55">
                      <span className="flex items-center gap-1.5">
                        <MapPin size={14} />
                        {complaint.district}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <Clock3 size={14} />
                        {formatDate(complaint.createdAt)}
                      </span>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-[#123D2C]/10 pt-4">
                      <span className="inline-flex items-center gap-2 text-xs font-bold text-[#668D3D]">
                        {complaint.status === "resolved" ||
                        complaint.status === "closed" ? (
                          <CheckCircle2 size={15} />
                        ) : (
                          <Clock3 size={15} />
                        )}
                        {statusLabels[complaint.status] ||
                          complaint.status}
                      </span>

                      <span className="text-[10px] font-semibold uppercase tracking-wider text-[#25352E]/35">
                        Public report
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )
          )}
        </section>

        <section className="mt-16 rounded-3xl bg-[#E7EDDA] px-7 py-10 sm:px-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#668D3D]">
              A shared responsibility
            </p>
            <h2 className="mt-3 text-3xl font-black leading-tight text-[#123D2C]">
              Better cities are built when people speak up.
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#25352E]/65">
              Every responsible report adds visibility to a public issue.
              Together, citizens can help make civic problems harder to
              overlook.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#123D2C]/10 px-5 py-7 text-center text-xs text-[#25352E]/45">
        JANSETU — Smart Civic Network · Every problem deserves attention.
      </footer>
    </div>
  );
}

export default ExploreCity;
