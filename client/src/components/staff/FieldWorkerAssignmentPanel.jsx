import { useCallback, useEffect, useState } from "react";
import { UserRoundPlus, RefreshCw, Users } from "lucide-react";
import {
  assignFieldWorker,
  getEligibleFieldWorkers,
} from "../../services/complaintService";

const FieldWorkerAssignmentPanel = ({ complaintId, status, userRole, onAssigned }) => {
  const canAssign = ["department_officer", "district_admin"].includes(userRole);
  const [workers, setWorkers] = useState([]);
  const [selectedWorker, setSelectedWorker] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadWorkers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const response = await getEligibleFieldWorkers(complaintId);
      setWorkers(response.workers || []);
      setSelectedWorker((current) =>
        response.workers?.some((worker) => worker._id === current)
          ? current
          : ""
      );
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load field workers.");
    } finally {
      setLoading(false);
    }
  }, [complaintId]);

  useEffect(() => {
    if (canAssign && status === "assigned") loadWorkers();
  }, [loadWorkers, status, canAssign]);

  const handleAssign = async (event) => {
    event.preventDefault();
    if (!selectedWorker) {
      setError("Please select a field worker.");
      return;
    }

    try {
      setAssigning(true);
      setError("");
      setSuccess("");
      const response = await assignFieldWorker(complaintId, selectedWorker, notes);
      setSuccess(response.message || "Field worker assigned successfully.");
      setNotes("");
      await onAssigned?.();
      await loadWorkers();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to assign field worker.");
    } finally {
      setAssigning(false);
    }
  };

  if (!canAssign || status !== "assigned") return null;

  return (
    <section className="rounded-2xl border border-[#E5E8DE] bg-white p-6">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-xl bg-[#E7EDDA] p-3 text-[#668D3D]">
          <UserRoundPlus size={21} />
        </div>
        <div>
          <h2 className="font-bold text-lg text-[#123D2C]">Assign Field Worker</h2>
          <p className="text-xs text-gray-500">Choose an active worker from this district and department.</p>
        </div>
      </div>

      {error && <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {success && <p className="mb-4 rounded-xl bg-green-50 p-3 text-sm text-green-800">{success}</p>}

      {loading ? (
        <div className="flex items-center gap-2 py-3 text-sm text-gray-500">
          <RefreshCw size={16} className="animate-spin" /> Loading eligible workers...
        </div>
      ) : workers.length === 0 ? (
        <div className="rounded-xl bg-[#F6F7F2] p-4 text-sm text-gray-600">
          <Users size={18} className="mb-2 text-[#668D3D]" />
          No active field workers are configured for this complaint's department and district.
        </div>
      ) : (
        <form onSubmit={handleAssign} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#25352E]">Field worker</label>
            <select
              value={selectedWorker}
              onChange={(event) => setSelectedWorker(event.target.value)}
              className="w-full rounded-xl border border-[#DDE4D6] bg-white px-4 py-3 text-sm outline-none focus:border-[#668D3D]"
              required
            >
              <option value="">Select a field worker</option>
              {workers.map((worker) => (
                <option key={worker._id} value={worker._id}>
                  {worker.fullName} ({worker.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#25352E]">Assignment notes (optional)</label>
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              maxLength={500}
              rows={3}
              placeholder="Add instructions for the field worker..."
              className="w-full resize-none rounded-xl border border-[#DDE4D6] px-4 py-3 text-sm outline-none focus:border-[#668D3D]"
            />
            <p className="mt-1 text-right text-xs text-gray-400">{notes.length}/500</p>
          </div>

          <button
            type="submit"
            disabled={assigning || !selectedWorker}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#123D2C] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#1C563D] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {assigning ? <RefreshCw size={16} className="animate-spin" /> : <UserRoundPlus size={16} />}
            {assigning ? "Assigning..." : "Assign Field Worker"}
          </button>
        </form>
      )}
    </section>
  );
};

export default FieldWorkerAssignmentPanel;
