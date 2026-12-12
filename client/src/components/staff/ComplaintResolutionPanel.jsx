import { useCallback, useEffect, useState } from "react";
import { Camera, CheckCircle2, ImagePlus, LoaderCircle, UploadCloud } from "lucide-react";
import {
  getComplaintResolutions,
  submitComplaintResolution,
} from "../../services/complaintService";

const fileLabel = (file) => file ? `${file.name} · ${(file.size / (1024 * 1024)).toFixed(2)} MB` : "Choose an image";

function ComplaintResolutionPanel({ complaintId, status, userRole }) {
  const [resolutions, setResolutions] = useState([]);
  const [description, setDescription] = useState("");
  const [beforeImage, setBeforeImage] = useState(null);
  const [afterImage, setAfterImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const canSubmit = userRole === "field_worker" && status === "in_progress";
  const canView =
    userRole === "citizen" ||
    (["field_worker", "department_officer", "district_admin", "state_admin", "super_admin"].includes(userRole) &&
      ["assigned", "in_progress", "resolution_submitted", "rework_requested", "resolved", "closed"].includes(status));

  const loadResolutions = useCallback(async () => {
    try {
      setLoading(true);
      const response = await getComplaintResolutions(complaintId);
      setResolutions(response.resolutions || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load resolution records.");
    } finally {
      setLoading(false);
    }
  }, [complaintId]);

  useEffect(() => {
    loadResolutions();
  }, [loadResolutions]);

  const validateFile = (file) => {
    if (!file) return "Please choose both images.";
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      return "Only JPG, PNG or WEBP images are accepted.";
    }
    if (file.size > 5 * 1024 * 1024) return "Each image must be 5 MB or smaller.";
    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (description.trim().length < 10) {
      setError("Describe the completed work in at least 10 characters.");
      return;
    }
    const beforeError = validateFile(beforeImage);
    const afterError = validateFile(afterImage);
    if (beforeError || afterError) {
      setError(beforeError || afterError);
      return;
    }

    const formData = new FormData();
    formData.append("description", description.trim());
    formData.append("beforeImage", beforeImage);
    formData.append("afterImage", afterImage);

    try {
      setSubmitting(true);
      const response = await submitComplaintResolution(complaintId, formData);
      setSuccess(response.message || "Resolution submitted for review.");
      setDescription("");
      setBeforeImage(null);
      setAfterImage(null);
      await loadResolutions();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to submit resolution.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!canView) return null;

  return (
    <section className="rounded-2xl border border-[#E5E8DE] bg-white p-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-xl bg-[#E7EDDA] p-3 text-[#668D3D]"><Camera size={21} /></div>
        <div>
          <h2 className="text-lg font-bold text-[#123D2C]">Work Evidence & Resolution</h2>
          <p className="text-xs text-gray-500">Before/after proof and review history.</p>
        </div>
      </div>

      {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {success && <p className="mb-4 rounded-xl bg-green-50 p-3 text-sm text-green-800">{success}</p>}

      {canSubmit && (
        <form onSubmit={handleSubmit} className="mb-6 space-y-4 border-b border-[#E8ECE3] pb-6">
          {status === "in_progress" && (
            <p className="rounded-xl bg-[#F0F4E9] p-3 text-xs leading-5 text-[#47652F]">
              Upload clear photos of the issue before work and after the work is completed. An authorized officer will review your submission.
            </p>
          )}
          <div>
            <label className="mb-2 block text-sm font-semibold">Work completed description</label>
            <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} maxLength={2000} required placeholder="Explain what was repaired, cleaned, replaced or completed..." className="w-full resize-y rounded-xl border border-[#DDE4D6] px-4 py-3 text-sm outline-none focus:border-[#668D3D]" />
            <p className="mt-1 text-right text-xs text-gray-400">{description.length}/2000</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block cursor-pointer rounded-xl border border-dashed border-[#B9C9AA] bg-[#F8FAF5] p-4">
              <span className="flex items-center gap-2 text-sm font-semibold text-[#123D2C]"><ImagePlus size={17} /> Before photo</span>
              <span className="mt-2 block truncate text-xs text-gray-500">{fileLabel(beforeImage)}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" className="mt-3 block w-full text-xs" onChange={(event) => setBeforeImage(event.target.files?.[0] || null)} />
            </label>
            <label className="block cursor-pointer rounded-xl border border-dashed border-[#B9C9AA] bg-[#F8FAF5] p-4">
              <span className="flex items-center gap-2 text-sm font-semibold text-[#123D2C]"><ImagePlus size={17} /> After photo</span>
              <span className="mt-2 block truncate text-xs text-gray-500">{fileLabel(afterImage)}</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" className="mt-3 block w-full text-xs" onChange={(event) => setAfterImage(event.target.files?.[0] || null)} />
            </label>
          </div>
          <p className="text-xs text-gray-400">JPG, PNG or WEBP · Maximum 5 MB per image.</p>
          <button type="submit" disabled={submitting} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#123D2C] px-5 py-3 text-sm font-bold text-white hover:bg-[#1B563C] disabled:opacity-60">
            {submitting ? <LoaderCircle size={17} className="animate-spin" /> : <UploadCloud size={17} />}
            {submitting ? "Submitting evidence..." : "Submit Resolution for Review"}
          </button>
        </form>
      )}

      {loading ? (
        <p className="flex items-center gap-2 py-3 text-sm text-gray-500"><LoaderCircle size={16} className="animate-spin" /> Loading resolution records...</p>
      ) : resolutions.length === 0 ? (
        <p className="text-sm text-gray-500">No resolution evidence has been submitted yet.</p>
      ) : (
        <div className="space-y-5">
          {resolutions.map((item) => (
            <article key={item._id} className="rounded-xl border border-[#E8ECE3] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold text-[#123D2C]">{item.submittedBy?.fullName || "Field worker"}</p>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${item.status === "approved" ? "bg-green-100 text-green-800" : item.status === "rework_requested" ? "bg-amber-100 text-amber-800" : "bg-purple-100 text-purple-800"}`}>{item.status.replaceAll("_", " ")}</span>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-gray-600">{item.description}</p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <a href={item.beforeImage?.url} target="_blank" rel="noreferrer" className="block">
                  <img src={item.beforeImage?.url} alt="Before work" className="h-36 w-full rounded-lg object-cover" />
                  <span className="mt-1 block text-xs font-semibold text-gray-500">Before</span>
                </a>
                <a href={item.afterImage?.url} target="_blank" rel="noreferrer" className="block">
                  <img src={item.afterImage?.url} alt="After work" className="h-36 w-full rounded-lg object-cover" />
                  <span className="mt-1 block text-xs font-semibold text-gray-500">After</span>
                </a>
              </div>
              {item.reviewNotes && <p className="mt-3 rounded-lg bg-[#F5F7F1] p-3 text-xs leading-5 text-gray-600"><strong>Reviewer note:</strong> {item.reviewNotes}</p>}
              {item.status === "approved" && <p className="mt-3 flex items-center gap-2 text-xs font-semibold text-green-700"><CheckCircle2 size={15} /> Resolution approved</p>}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default ComplaintResolutionPanel;
