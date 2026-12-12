const VALID_COMPLAINT_STATUSES = [
  "submitted",
  "under_review",
  "needs_information",
  "verified",
  "rejected",
  "assigned",
  "in_progress",
  "resolution_submitted",
  "rework_requested",
  "resolved",
  "reopened",
  "closed",
];

const validateComplaintStatus = (status) =>
  VALID_COMPLAINT_STATUSES.includes(status);

export default validateComplaintStatus;
