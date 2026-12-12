const COMPLAINT_STATUS_TRANSITIONS = {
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

export default COMPLAINT_STATUS_TRANSITIONS;
