import axiosClient from "../Api/axiosClient";

const adminService = {
  getUsers: async (page = 0, size = 100) => {
    const response = await axiosClient.get("/api/admin/users", {
      params: { page, size },
    });
    return response.data;
  },

  activateUser: async (id) => {
    const response = await axiosClient.put(`/api/admin/users/${id}/activate`);
    return response.data;
  },

  deactivateUser: async (id) => {
    const response = await axiosClient.put(`/api/admin/users/${id}/deactivate`);
    return response.data;
  },

  banUser: async (id) => {
    const response = await axiosClient.put(`/api/admin/users/${id}/ban`);
    return response.data;
  },

  getReports: async () => {
    const response = await axiosClient.get("/api/admin/reports");
    return response.data;
  },

  getPremiumPackages: async () => {
    const response = await axiosClient.get("/api/admin/premiums");
    return response.data;
  },

  getPremiumPackage: async (premiumId) => {
    const response = await axiosClient.get(`/api/admin/premiums/${premiumId}`);
    return response.data;
  },

  createPremiumPackage: async (data) => {
    const response = await axiosClient.post("/api/admin/premiums", data);
    return response.data;
  },

  updatePremiumPackage: async (premiumId, data) => {
    const response = await axiosClient.put(`/api/admin/premiums/${premiumId}`, data);
    return response.data;
  },

  deletePremiumPackage: async (premiumId) => {
    const response = await axiosClient.delete(`/api/admin/premiums/${premiumId}`);
    return response.data;
  },

  togglePremiumPackageStatus: async (premiumId, isActive) => {
    const response = await axiosClient.patch(`/api/admin/premiums/${premiumId}`, { isActive });
    return response.data;
  },

  getDiscounts: async (page = 0, size = 100) => {
    const response = await axiosClient.get("/api/admin/discounts", {
      params: { page, size },
    });
    return response.data;
  },

  createDiscount: async (data) => {
    const response = await axiosClient.post("/api/admin/discounts", data);
    return response.data;
  },

  updateDiscount: async (discountId, data) => {
    const response = await axiosClient.put(`/api/admin/discounts/${discountId}`, data);
    return response.data;
  },

  deleteDiscount: async (discountId) => {
    const response = await axiosClient.delete(`/api/admin/discounts/${discountId}`);
    return response.data;
  },

  assignDiscountToPremium: async (discountId, premiumId) => {
    const response = await axiosClient.post(`/api/admin/discounts/${discountId}/premiums/${premiumId}`);
    return response.data;
  },

  removeDiscountFromPremium: async (premiumId) => {
    const response = await axiosClient.delete(`/api/admin/discounts/premiums/${premiumId}`);
    return response.data;
  },

  triggerSync: async (sourceId, query, timeRange = "ALL", fromDate = null, toDate = null) => {
    const params = { query, timeRange };
    if (fromDate) params.fromDate = fromDate;
    if (toDate) params.toDate = toDate;
    const response = await axiosClient.post(
      `/api/admin/sync/trigger/${sourceId}`,
      null,
      { params }
    );
    return response.data;
  },

  retrySyncJob: async (jobId) => {
    const response = await axiosClient.post(`/api/admin/sync/jobs/${jobId}/retry`);
    return response.data;
  },

  getSyncLogs: async (page = 0, size = 10) => {
    const response = await axiosClient.get("/api/admin/sync/logs", {
      params: { page, size },
    });
    return response.data;
  },

  respondToReport: async (reportId, data) => {
    const response = await axiosClient.patch(`/api/admin/reports/${reportId}`, data);
    return response.data;
  },

  triggerSyncAll: async (sourceId, timeRange = "ALL", fromDate = null, toDate = null) => {
    const params = { timeRange };
    if (fromDate) params.fromDate = fromDate;
    if (toDate) params.toDate = toDate;
    const response = await axiosClient.post(
      `/api/admin/sync/trigger-all/${sourceId}`,
      null,
      { params }
    );
    return response.data;
  },

  getSchedulerStatus: async () => {
    const response = await axiosClient.get("/api/admin/sync/scheduler/status");
    return response.data;
  },

  toggleScheduler: async (enabled) => {
    const response = await axiosClient.post("/api/admin/sync/scheduler/toggle", null, {
      params: { enabled }
    });
    return response.data;
  },

  cancelSyncJob: async (jobId) => {
    const response = await axiosClient.post(`/api/admin/sync/jobs/${jobId}/stop`);
    return response.data;
  },

  deleteSyncJob: async (jobId) => {
    const response = await axiosClient.delete(`/api/admin/sync/jobs/${jobId}`);
    return response.data;
  },

  seedOfficialTopics: async () => {
    const response = await axiosClient.post("/api/admin/sync/seed-topics");
    return response.data;
  },

  getTopicSeedStatus: async () => {
    const response = await axiosClient.get("/api/admin/sync/seed-topics/status");
    return response.data;
  },

  cancelSeedTopics: async () => {
    const response = await axiosClient.post("/api/admin/sync/seed-topics/cancel");
    return response.data;
  },
};

export default adminService;
