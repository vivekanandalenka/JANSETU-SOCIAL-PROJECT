
import ComplaintHistory from "../models/ComplaintHistory.js";

const recordComplaintHistory = async ({
  complaintId,
  action,
  previousStatus = null,
  newStatus = null,
  description,
  performedBy = null,
  isPublic = true,
}) => {
  return await ComplaintHistory.create({
    complaint: complaintId,
    action,
    previousStatus,
    newStatus,
    description,
    performedBy,
    isPublic,
  });
};

export default recordComplaintHistory;
