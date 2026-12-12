
import api from "./api";

export const getVolunteerDistricts = async () => {
  const response = await api.get("/volunteers/districts");
  return response.data;
};

export const submitVolunteerApplication = async (applicationData) => {
  const response = await api.post("/volunteers/apply", applicationData);
  return response.data;
};

export const getMyVolunteerApplication = async () => {
  const response = await api.get("/volunteers/my");
  return response.data;
};

export const getVolunteerApplications = async (status = "pending") => {
  const response = await api.get("/volunteers/applications", {
    params: { status },
  });

  return response.data;
};

export const reviewVolunteerApplication = async (
  applicationId,
  reviewData
) => {
  const response = await api.patch(
    `/volunteers/applications/${applicationId}/review`,
    reviewData
  );

  return response.data;
};
