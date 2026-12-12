import api from "./api";

export const createComplaint = async (complaintData, images = []) => {
  const formData = new FormData();
  Object.entries(complaintData).forEach(([key, value]) => {
    formData.append(key, value);
  });
  images.forEach((image) => formData.append("images", image));

  const response = await api.post("/complaints", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return response.data;
};

export const getComplaintDistricts = async () => {
  const response = await api.get("/complaints/districts");
  return response.data;
};

export const getMyComplaints = async () => {
  const response = await api.get("/complaints/my-complaints");
  return response.data;
};

// Get publicly visible complaints
export const getPublicComplaints = async () => {
  const response = await api.get("/complaints/public");
  return response.data;
};

// Get public community activity and statistics
export const getCommunityStats = async () => {
  const response = await api.get("/complaints/community");
  return response.data;
};

// Get details of a single complaint
export const getComplaintById = async (complaintId) => {
  const response = await api.get(`/complaints/${complaintId}`);
  return response.data;
};


export const getComplaintHistory = async (complaintId) => {
  const response = await api.get(
    `/complaints/${complaintId}/history`
  );

  return response.data;
};

// Get complaints assigned or accessible to staff
export const getStaffComplaints = async () => {
  const response = await api.get("/complaints/staff");
  return response.data;
};

// Get complaint details for staff
export const getStaffComplaintDetails = async (complaintId) => {
  const response = await api.get(`/complaints/staff/${complaintId}`);
  return response.data;
};

// Update complaint status
export const updateComplaintStatus = async (complaintId, status, description) => {
  const response = await api.patch(
    `/complaints/${complaintId}/status`,
    {
      status,
      description,
    }
  );

  return response.data;
};

// Load active field workers belonging to the complaint's assigned department and district.
export const getEligibleFieldWorkers = async (complaintId) => {
  const response = await api.get(`/assignments/${complaintId}/field-workers`);
  return response.data;
};

// Assign a field worker to a department-assigned complaint.
export const assignFieldWorker = async (complaintId, fieldWorkerId, notes = "") => {
  const response = await api.post(`/assignments/${complaintId}/field-worker`, {
    fieldWorkerId,
    notes,
  });
  return response.data;
};

// Submit field-worker proof of work using multipart form data.
export const submitComplaintResolution = async (complaintId, formData) => {
  const response = await api.post(
    `/complaints/${complaintId}/resolution`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return response.data;
};

export const getComplaintResolutions = async (complaintId) => {
  const response = await api.get(`/complaints/${complaintId}/resolutions`);
  return response.data;
};

export const provideComplaintInformation = async (complaintId, message) => {
  const response = await api.post(`/complaints/${complaintId}/information`, { message });
  return response.data;
};
