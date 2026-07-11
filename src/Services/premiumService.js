import axiosClient from "../Api/axiosClient";

const premiumService = {
  /**
   * Lấy danh sách Premium Packages active cho User
   * GET /api/member/subscription/packages
   */
  async getPremiumPackages() {
    try {
      const response = await axiosClient.get("/api/member/subscription/packages");
      return response.data;
    } catch (error) {
      console.error("Get Premium Packages Error:", error);
      throw error;
    }
  },

  /**
   * Lấy thông tin gói Premium hiện tại
   * GET /api/member/subscription/current
   */
  async getCurrentSubscription() {
    try {
      const response = await axiosClient.get(
        "/api/member/subscription/current"
      );
      return response.data;
    } catch (error) {
      if (error.response?.status !== 404) {
        console.error("Get Current Subscription Error:", error);
      }
      throw error;
    }
  },

  /**
   * Phân tích mức độ trùng lặp bài báo (Similarity Analysis)
   * POST /api/premium/similarity/analyze
   * Content-Type: multipart/form-data
   */
  async analyzeSimilarity(file) {
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await axiosClient.post(
        "/api/premium/similarity/analyze",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return response.data;
    } catch (error) {
      console.error("Similarity Analysis Error:", error);
      throw error;
    }
  },
};

export default premiumService;