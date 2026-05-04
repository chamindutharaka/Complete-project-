import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5001";

export const api = axios.create({
  baseURL: API_BASE_URL,
});

export const diagnosisAPI = api;
export const monitoringAPI = api;

export const cattleAPI = {
  getAll: () => api.get("/api/cattle"),
  add: (cattle) => api.post("/api/cattle", cattle),
  getStats: () => api.get("/api/stats"),
  getAlerts: () => api.get("/api/alerts"),
  predictAndSave: (formData) => api.post("/api/predict-and-save", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  }),
};

export const diagnosisLogsAPI = {
  getAll: (params = {}) => api.get("/api/diagnosis-logs", { params }),
  create: (log) => api.post("/api/diagnosis-logs", log),
};
