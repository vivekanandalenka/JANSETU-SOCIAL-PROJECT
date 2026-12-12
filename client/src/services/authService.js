import api from "./api";

export const registerUser = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

export const loginUser = async (userData) => {
  const response = await api.post("/auth/login", userData);
  return response.data;
};

export const adminLoginUser = async (adminData) => {
  const response = await api.post("/auth/admin/login", adminData);
  return response.data;
};

export const createAdminUser = async (adminData) => {
  const response = await api.post("/auth/admin/create", adminData);
  return response.data;
};

export const getStaffAccountOptions = async () => {
  const response = await api.get("/auth/admin/options");
  return response.data;
};

export const logoutUser = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};