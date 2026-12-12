
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  ClipboardList,
  Clock3,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";

import { getStaffComplaints } from "../../services/complaintService";
import StaffSidebar from "../../components/staff/StaffSidebar.jsx";
import NotificationBell from "../../components/NotificationBell.jsx";

const statusStyles = {
  submitted: "bg-blue-50 text-blue-700",
  under_review: "bg-amber-50 text-amber-700",
  needs_information: "bg-orange-50 text-orange-700",
  verified: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
  assigned: "bg-indigo-50 text-indigo-700",
  in_progress: "bg-violet-50 text-violet-700",
  resolution_submitted: "bg-cyan-50 text-cyan-700",
  rework_requested: "bg-amber-50 text-amber-700",
  resolved: "bg-green-100 text-green-800",
  reopened: "bg-rose-50 text-rose-700",
  closed: "bg-gray-100 text-gray-700",
};

const formatStatus = (status = "") => {
  return status.replaceAll("_", " ");
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const StaffDashboard = () => {
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getStaffComplaints();

      setComplaints(response.complaints || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your assigned complaints."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const filteredComplaints = complaints.filter((complaint) => {
    const matchesSearch =
      complaint.title?.toLowerCase().includes(search.toLowerCase()) ||
      complaint.category?.toLowerCase().includes(search.toLowerCase()) ||
      complaint.location?.district?.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      activeFilter === "all" ||
      (activeFilter === "active" &&
        !["resolved", "closed", "rejected"].includes(complaint.status)) ||
      (activeFilter === "resolved" &&
        ["resolved", "closed"].includes(complaint.status));

    return matchesSearch && matchesFilter;
  });

  const activeCount = complaints.filter(
    (item) => !["resolved", "closed", "rejected"].includes(item.status)
  ).length;

  const resolvedCount = complaints.filter(
    (item) => ["resolved", "closed"].includes(item.status)
  ).length;

  return (
  <div className="flex min-h-screen bg-[#F6F5EF] text-[#25352E]">
    <StaffSidebar />

    <div className="min-w-0 flex-1 lg:ml-[265px]">
      <header className="border-b border-[#E3E7DD] bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-3 cursor-pointer"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#123D2C] text-[#C5E86C]">
              <ShieldCheck size={22} />
            </div>

            <div className="text-left">
              <h1 className="text-xl font-bold tracking-tight">JANSETU</h1>
              <p className="text-[10px] font-semibold uppercase tracking-[2px] text-[#668D3D]">
                Staff workspace
              </p>
            </div>
          </button>

          <div className="flex items-center gap-3">
          <NotificationBell />
          <button
            onClick={fetchComplaints}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-[#DDE4D6] px-4 py-2.5 text-sm font-semibold transition hover:bg-[#F2F5ED] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-9 md:px-8">
        <section className="relative overflow-hidden rounded-[28px] bg-[#123D2C] p-7 text-white md:p-10">
          <div className="relative z-10 max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-[#D9EBAF]">
              <Activity size={14} />
              Civic operations center
            </div>

            <h2 className="text-3xl font-semibold leading-tight md:text-4xl">
              Every action moves a complaint closer to resolution.
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-white/70">
              Review assigned civic issues, monitor their progress and keep
              citizens informed through every stage of the process.
            </p>
          </div>

          <div className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-4 -top-12 h-56 w-56 rounded-full border border-[#C5E86C]/20" />
          <div className="pointer-events-none absolute -bottom-28 right-28 h-64 w-64 rounded-full bg-[#C5E86C]/10 blur-3xl" />
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-[#E4E8DE] bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">
                Accessible complaints
              </span>
              <ClipboardList className="text-[#668D3D]" size={20} />
            </div>
            <p className="mt-4 text-3xl font-bold">{complaints.length}</p>
            <p className="mt-1 text-xs text-gray-500">
              Complaints within your access
            </p>
          </div>

          <div className="rounded-2xl border border-[#E4E8DE] bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">
                Active complaints
              </span>
              <Clock3 className="text-amber-600" size={20} />
            </div>
            <p className="mt-4 text-3xl font-bold">{activeCount}</p>
            <p className="mt-1 text-xs text-gray-500">
              Still moving through the workflow
            </p>
          </div>

          <div className="rounded-2xl border border-[#E4E8DE] bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">
                Resolved complaints
              </span>
              <ShieldCheck className="text-green-700" size={20} />
            </div>
            <p className="mt-4 text-3xl font-bold">{resolvedCount}</p>
            <p className="mt-1 text-xs text-gray-500">
              Resolved or closed
            </p>
          </div>
        </section>

        <section className="mt-10">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[2px] text-[#668D3D]">
                Case management
              </p>
              <h2 className="mt-2 text-2xl font-bold">
                Complaint workspace
              </h2>
              <p className="mt-2 text-sm text-gray-500">
                Review the civic issues available to your account.
              </p>
            </div>

            <div className="relative w-full md:max-w-sm">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search complaints..."
                className="w-full rounded-xl border border-[#DDE4D6] bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#668D3D]"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {[
              { id: "all", label: "All complaints" },
              { id: "active", label: "Active" },
              { id: "resolved", label: "Resolved" },
            ].map((filter) => (
              <button
                key={filter.id}
                onClick={() => setActiveFilter(filter.id)}
                className={`rounded-full px-5 py-2.5 text-sm font-semibold transition cursor-pointer ${
                  activeFilter === filter.id
                    ? "bg-[#123D2C] text-white"
                    : "border border-[#DDE4D6] bg-white text-gray-600 hover:bg-[#EDF1E7]"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="mt-8 rounded-2xl border border-[#E4E8DE] bg-white py-20 text-center">
              <RefreshCw className="mx-auto animate-spin text-[#668D3D]" />
              <p className="mt-4 text-sm text-gray-500">
                Loading your complaint workspace...
              </p>
            </div>
          ) : error ? (
            <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
              <p className="text-sm font-medium text-red-700">{error}</p>
              <button
                onClick={fetchComplaints}
                className="mt-4 rounded-lg bg-[#123D2C] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
              >
                Try again
              </button>
            </div>
          ) : filteredComplaints.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-[#E4E8DE] bg-white px-5 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EDF1E7] text-[#668D3D]">
                <Users size={24} />
              </div>
              <h3 className="mt-5 text-lg font-bold">
                No complaints found
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                There are no complaints matching your current search or filter.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {filteredComplaints.map((complaint) => (
                <article
                  key={complaint._id}
                  className="rounded-2xl border border-[#E4E8DE] bg-white p-5 transition hover:border-[#B8CBA7] md:p-6"
                >
                  <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#EDF1E7] px-3 py-1 text-[11px] font-bold text-[#47652F]">
                          {complaint.category}
                        </span>

                        <span
                          className={`rounded-full px-3 py-1 text-[11px] font-bold capitalize ${
                            statusStyles[complaint.status] ||
                            "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {formatStatus(complaint.status)}
                        </span>
                      </div>

                      <h3 className="mt-4 text-lg font-bold">
                        {complaint.title}
                      </h3>

                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-gray-500">
                        {complaint.description}
                      </p>

                      <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-xs text-gray-500">
                        <span className="flex items-center gap-1.5">
                          <MapPin size={14} />
                          {complaint.location?.district || "District unavailable"}
                        </span>

                        <span className="flex items-center gap-1.5">
                          <Clock3 size={14} />
                          {formatDate(complaint.createdAt)}
                        </span>

                        <span className="font-semibold capitalize text-[#668D3D]">
                          {complaint.priority || "medium"} priority
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        navigate(`/staff/complaints/${complaint._id}`)
                      }
                      className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#123D2C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1C563D] cursor-pointer"
                    >
                      Review complaint
                      <ArrowRight size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
      </div>
    </div>
  );
};

export default StaffDashboard;
