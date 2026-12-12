
export const COMPLAINT_STATUS_PERMISSIONS = {
  citizen: [],

  volunteer: [
    "under_review",
    "needs_information",
  ],

  field_worker: [
    "in_progress",
  ],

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
