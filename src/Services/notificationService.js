import axiosClient from "../Api/axiosClient";

const notificationService = {
  // Get all notifications
  getNotifications: async () => {
    const response = await axiosClient.get("/api/member/notifications");
    return response.data;
  },

  // Get unread notifications
  getUnreadNotifications: async () => {
    const response = await axiosClient.get("/api/member/notifications/unread");
    return response.data;
  },

  // Mark a specific notification as read
  markAsRead: async (notificationId) => {
    const response = await axiosClient.patch(`/api/member/notifications/${notificationId}/read`);
    return response.data;
  },

  // Mark all notifications as read
  markAllAsRead: async () => {
    const response = await axiosClient.patch("/api/member/notifications/read-all");
    return response.data;
  },

  // Delete a specific notification
  deleteNotification: async (notificationId) => {
    const response = await axiosClient.delete(`/api/member/notifications/${notificationId}`);
    return response.data;
  },

  // Delete all notifications
  deleteAllNotifications: async () => {
    const response = await axiosClient.delete("/api/member/notifications");
    return response.data;
  },

  // Get paged notifications
  getPagedNotifications: async (page = 0, size = 20) => {
    const response = await axiosClient.get("/api/member/notifications/paged", {
      params: { page, size }
    });
    return response.data;
  },

  // Get count of unread notifications
  getUnreadCount: async () => {
    const response = await axiosClient.get("/api/member/notifications/unread-count");
    return response.data;
  }
};

export default notificationService;
