
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  ClipboardList,
  Clock,
  AlertCircle,
  User,
  ShieldCheck,
  RefreshCw,
  FileText,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import FieldWorkerAssignmentPanel from "../../components/staff/FieldWorkerAssignmentPanel";
import ComplaintResolutionPanel from "../../components/staff/ComplaintResolutionPanel";
import {
  getStaffComplaintDetails,
  updateComplaintStatus,
} from "../../services/complaintService";

const STATUS_LABELS = {
  submitted: "Submitted",
  under_review: "Under Review",
  needs_information: "Needs Information",
  verified: "Verified",
  rejected: "Rejected",
  assigned: "Assigned",
  in_progress: "In Progress",
  resolution_submitted: "Resolution Submitted",
  rework_requested: "Rework Requested",
  resolved: "Resolved",
  reopened: "Reopened",
  closed: "Closed",
};

const STATUS_COLORS = {
  submitted: "bg-blue-50 text-blue-700",
  under_review: "bg-amber-50 text-amber-700",
  needs_information: "bg-orange-50 text-orange-700",
  verified: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
  assigned: "bg-indigo-50 text-indigo-700",
  in_progress: "bg-lime-100 text-lime-800",
  resolution_submitted: "bg-purple-50 text-purple-700",
  rework_requested: "bg-amber-100 text-amber-800",
  resolved: "bg-green-100 text-green-800",
  reopened: "bg-orange-100 text-orange-800",
  closed: "bg-slate-100 text-slate-700",
};

const ROLE_STATUSES = {
  volunteer: ["under_review", "needs_information"],
  field_worker: ["in_progress"],
  department_officer: [
    "under_review",
    "needs_information",
    "verified",
    "rejected",
    "assigned",
    "rework_requested",
    "resolved",
    "reopened",
    "closed",
  ],
  district_admin: [
    "under_review",
    "needs_information",
    "verified",
    "rejected",
    "assigned",
    "rework_requested",
    "resolved",
    "reopened",
    "closed",
  ],
  state_admin: [
    "under_review",
    "needs_information",
    "verified",
    "rejected",
    "assigned",
    "rework_requested",
    "resolved",
    "reopened",
    "closed",
  ],
  super_admin: [
    "under_review",
    "needs_information",
    "verified",
    "rejected",
    "assigned",
    "rework_requested",
    "resolved",
    "reopened",
    "closed",
  ],
};

const TRANSITIONS = {
  submitted: ["under_review"],
  under_review: ["needs_information", "verified", "rejected"],
  needs_information: ["under_review", "rejected"],
  verified: ["assigned"],
  assigned: ["in_progress", "reopened"],
  in_progress: ["resolution_submitted", "reopened"],
  resolution_submitted: ["resolved", "rework_requested", "reopened"],
  rework_requested: ["in_progress"],
  resolved: ["closed", "reopened"],
  rejected: ["reopened"],
  reopened: ["under_review", "assigned"],
  closed: ["reopened"],
};

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const StaffComplaintDetails = () => {
  const { complaintId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [complaint, setComplaint] = useState(null);
  const [assignment, setAssignment] = useState(null);
  const [history, setHistory] = useState([]);

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [selectedStatus, setSelectedStatus] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadComplaint = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getStaffComplaintDetails(complaintId);

      setComplaint(response.complaint);
      setAssignment(response.assignment || null);
      setHistory(response.history || []);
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
    loadComplaint();
  }, [loadComplaint]);

  const availableStatuses = (
    ROLE_STATUSES[user?.role] || []
  ).filter((status) =>
    (TRANSITIONS[complaint?.status] || []).includes(status)
  );

  const handleStatusUpdate = async (e) => {
    e.preventDefault();

    if (!selectedStatus || !description.trim()) {
      setError("Please select a status and enter a description.");
      return;
    }

    try {
      setUpdating(true);
      setError("");
      setSuccess("");

      await updateComplaintStatus(
        complaintId,
        selectedStatus,
        description.trim()
      );

      setSuccess("Complaint status updated successfully.");
      setSelectedStatus("");
      setDescription("");

      await loadComplaint();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to update complaint status."
      );
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F6F5EF] flex items-center justify-center">
        <LoaderCircle className="animate-spin text-[#668D3D]" size={36} />
      </div>
    );
  }

  if (!complaint) {
    return (
      <div className="min-h-screen bg-[#F6F5EF] flex flex-col items-center justify-center px-6 text-center">
        <AlertCircle size={42} className="text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-[#25352E]">
          Complaint not found
        </h2>
        <p className="mt-2 text-gray-500">
          {error || "This complaint may not be accessible to your account."}
        </p>
        <Link
          to="/staff/dashboard"
          className="mt-6 rounded-xl bg-[#123D2C] px-6 py-3 text-white cursor-pointer"
        >
          Back to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F5EF] text-[#25352E]">
      <header className="border-b border-[#E3E6DC] bg-white">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-5 flex items-center justify-between">
          <Link
            to="/staff/dashboard"
            className="flex items-center gap-2 text-sm font-semibold text-[#668D3D] hover:text-[#123D2C] cursor-pointer"
          >
            <ArrowLeft size={18} />
            Staff Dashboard
          </Link>

          <div className="flex items-center gap-2 text-sm font-semibold text-[#123D2C]">
            <ShieldCheck size={18} />
            JANSETU Staff Workspace
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-5 md:px-8 py-8">
        <div className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#668D3D]">
            Complaint Management
          </p>

          <div className="mt-3 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-[#123D2C]">
                {complaint.title}
              </h1>
              <p className="mt-2 text-sm text-gray-500">
                Complaint ID: {complaint._id}
              </p>
            </div>

            <span
              className={`w-fit rounded-full px-4 py-2 text-sm font-bold ${
                STATUS_COLORS[complaint.status] ||
                "bg-gray-100 text-gray-700"
              }`}
            >
              {STATUS_LABELS[complaint.status] || complaint.status}
            </span>
          </div>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            {success}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <section className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border border-[#E5E8DE] bg-white p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="rounded-xl bg-[#E7EDDA] p-3">
                  <FileText className="text-[#668D3D]" size={22} />
                </div>
                <h2 className="text-xl font-bold text-[#123D2C]">
                  Complaint Overview
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-400">
                    Category
                  </p>
                  <p className="mt-2 font-semibold">
                    {complaint.category}
                  </p>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-400">
                    Priority
                  </p>
                  <p className="mt-2 font-semibold capitalize">
                    {complaint.priority}
                  </p>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-400">
                    District
                  </p>
                  <p className="mt-2 font-semibold">
                    {complaint.location?.district || "Not specified"}
                  </p>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-400">
                    Submitted On
                  </p>
                  <p className="mt-2 font-semibold">
                    {formatDate(complaint.createdAt)}
                  </p>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-5">
                <h3 className="font-bold mb-3">Description</h3>
                <p className="text-sm leading-7 text-gray-600 whitespace-pre-wrap">
                  {complaint.description}
                </p>
              </div>

              <div className="border-t border-gray-100 mt-5 pt-5">
                <div className="flex items-center gap-2 mb-2">
                  <MapPin size={18} className="text-[#668D3D]" />
                  <h3 className="font-bold">Location</h3>
                </div>

                <p className="text-sm text-gray-600">
                  {complaint.location?.address || "Address not available"}
                </p>
              </div>
            </div>

            {complaint.attachments?.length > 0 && (
              <div className="rounded-2xl border border-[#E5E8DE] bg-white p-6 md:p-8">
                <h2 className="text-lg font-bold text-[#123D2C]">Citizen Evidence Photos</h2>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {complaint.attachments.map((image, index) => (
                    <a key={image.publicId || index} href={image.url} target="_blank" rel="noreferrer">
                      <img src={image.url} alt={`Citizen evidence ${index + 1}`} className="h-32 w-full rounded-xl object-cover" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-[#E5E8DE] bg-white p-6 md:p-8">
              <div className="flex items-center gap-3 mb-7">
                <div className="rounded-xl bg-[#E7EDDA] p-3">
                  <Clock className="text-[#668D3D]" size={22} />
                </div>
                <h2 className="text-xl font-bold text-[#123D2C]">
                  Complaint Timeline
                </h2>
              </div>

              {history.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No history available.
                </p>
              ) : (
                <div className="relative ml-3 border-l-2 border-[#DDE6D0] pl-7 space-y-8">
                  {history.map((item, index) => (
                    <div key={item._id || index} className="relative">
                      <div className="absolute -left-[36px] top-1 w-4 h-4 rounded-full border-4 border-white bg-[#668D3D] shadow" />

                      <p className="font-bold text-sm">
                        {STATUS_LABELS[item.newStatus] ||
                          item.action?.replaceAll("_", " ")}
                      </p>

                      <p className="mt-2 text-sm text-gray-600 leading-6">
                        {item.description}
                      </p>

                      <p className="mt-2 text-xs text-gray-400">
                        {formatDate(item.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <ComplaintResolutionPanel
              complaintId={complaint._id}
              status={complaint.status}
              userRole={user?.role}
            />
          </section>

          <aside className="space-y-6">
            <FieldWorkerAssignmentPanel
              complaintId={complaint._id}
              status={complaint.status}
              userRole={user?.role}
              onAssigned={loadComplaint}
            />

            <div className="rounded-2xl border border-[#E5E8DE] bg-white p-6">
              <div className="flex items-center gap-3 mb-5">
                <ClipboardList className="text-[#668D3D]" size={22} />
                <h2 className="font-bold text-lg">Assignment Details</h2>
              </div>

              {assignment ? (
                <div className="space-y-4 text-sm">
                  <div>
                    <p className="text-xs text-gray-400">Assignment Type</p>
                    <p className="mt-1 font-semibold capitalize">
                      {assignment.assignmentType?.replaceAll("_", " ")}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Assignment Status</p>
                    <p className="mt-1 font-semibold capitalize">
                      {assignment.status}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-400">Assigned On</p>
                    <p className="mt-1 font-semibold">
                      {formatDate(assignment.assignedAt)}
                    </p>
                  </div>

                  {assignment.department && (
                    <div>
                      <p className="text-xs text-gray-400">Department</p>
                      <p className="mt-1 font-semibold">
                        {assignment.department?.name || assignment.department}
                      </p>
                    </div>
                  )}
                  {assignment.assignedTo?.fullName && (
                    <div>
                      <p className="text-xs text-gray-400">Assigned Field Worker</p>
                      <p className="mt-1 font-semibold">{assignment.assignedTo.fullName}</p>
                    </div>
                  )}
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  No active assignment is available.
                </p>
              )}
            </div>

            <div className="rounded-2xl bg-[#123D2C] p-6 text-white">
              <div className="flex items-center gap-3 mb-5">
                <RefreshCw className="text-[#C5E86C]" size={22} />
                <h2 className="text-lg font-bold">Update Complaint</h2>
              </div>

              {availableStatuses.length > 0 ? (
                <form onSubmit={handleStatusUpdate} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      New Status
                    </label>

                    <select
                      value={selectedStatus}
                      onChange={(e) => setSelectedStatus(e.target.value)}
                      className="w-full rounded-xl bg-white px-4 py-3 text-sm text-[#25352E] outline-none focus:ring-2 focus:ring-[#C5E86C]"
                    >
                      <option value="">Select status</option>
                      {availableStatuses.map((status) => (
                        <option key={status} value={status}>
                          {STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Update Description
                    </label>

                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={4}
                      maxLength={500}
                      placeholder="Explain the action taken..."
                      className="w-full rounded-xl bg-white px-4 py-3 text-sm text-[#25352E] outline-none resize-none focus:ring-2 focus:ring-[#C5E86C]"
                    />
                    <p className="mt-1 text-right text-xs text-green-200">
                      {description.length}/500
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={updating}
                    className={`w-full rounded-xl bg-[#C5E86C] py-3 font-bold text-[#123D2C] transition hover:bg-[#d3ef83] ${
                      updating
                        ? "opacity-60 cursor-not-allowed"
                        : "cursor-pointer"
                    }`}
                  >
                    {updating ? "Updating..." : "Submit Update"}
                  </button>
                </form>
              ) : (
                <p className="text-sm leading-6 text-green-100">
                  No status update is currently available for your role and
                  this complaint's current status.
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-[#E5E8DE] bg-white p-6">
              <div className="flex items-center gap-3 mb-3">
                <User size={20} className="text-[#668D3D]" />
                <h3 className="font-bold">Your Workspace</h3>
              </div>

              <p className="text-sm text-gray-500">
                Signed in as
              </p>
              <p className="mt-1 font-semibold">
                {user?.fullName || "Staff Member"}
              </p>
              <p className="mt-1 text-xs text-[#668D3D] capitalize">
                {user?.role?.replaceAll("_", " ")}
              </p>
            </div>
          </aside>
        </div>

        <div className="mt-8">
          <button
            onClick={() => navigate("/staff/dashboard")}
            className="inline-flex items-center gap-2 rounded-xl border border-[#DCE3D4] bg-white px-5 py-3 text-sm font-semibold text-[#123D2C] hover:bg-[#E7EDDA] cursor-pointer"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </button>
        </div>
      </main>
    </div>
  );
};

export default StaffComplaintDetails;
