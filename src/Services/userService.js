import axiosClient from "../Api/axiosClient";

const userService = {
  // ======================
  // USER
  // ======================

  getMe: async () => {
    const response = await axiosClient.get("/users/me");
    return response.data;
  },

  changePassword: async (data, config = {}) => {
    const response = await axiosClient.put(
      "/users/change-password",
      data,
      config
    );
    return response.data;
  },

  // ======================
  // PAPERS
  // ======================

  getPapers: async (params = {}) => {
    const response = await axiosClient.get(
      "/api/member/papers",
      { params }
    );
    return response.data;
  },

  getPaperById: async (paperId) => {
    const response = await axiosClient.get(
      `/api/member/papers/${paperId}`
    );
    return response.data;
  },

  getPaperDetail: async (paperId) => {
    const response = await axiosClient.get(
      `/api/member/papers/${paperId}`
    );
    return response.data;
  },

  createPaper: async (data) => {
    const response = await axiosClient.post(
      "/api/member/papers",
      data
    );
    return response.data;
  },

  updatePaper: async (paperId, data) => {
    const response = await axiosClient.put(
      `/api/member/papers/${paperId}`,
      data
    );
    return response.data;
  },

  deletePaper: async (paperId) => {
    const response = await axiosClient.delete(
      `/api/member/papers/${paperId}`
    );
    return response.data;
  },

  // ======================
  // AUTHORS
  // ======================

  getAuthorDetail: async (authorId) => {
    const response = await axiosClient.get(
      `/api/member/authors/${authorId}`
    );
    return response.data;
  },

  // ======================
  // JOURNALS
  // ======================

  getJournalById: async (journalId) => {
    const response = await axiosClient.get(
      `/api/member/journals/${journalId}`
    );
    return response.data;
  },

  getJournals: async (params = {}) => {
    const response = await axiosClient.get(
      "/api/member/journals",
      { params }
    );
    return response.data;
  },

  getFields: async (params = {}) => {
    const response = await axiosClient.get(
      "/api/member/fields",
      { params }
    );
    return response.data;
  },

  getJournalWithPapers: async (journalId) => {

    const journalRes = await axiosClient.get(
      `/api/member/journals/${journalId}`
    );

    const journal = journalRes.data.result;

    const papersRes = await axiosClient.get(
      "/api/member/papers",
      {
        params: {
          journal: journal?.name,
          size: 50,
        },
      }
    );

    return {

      journal,

      papers: papersRes.data.result?.content || [],

    };

  },

  // ======================
  // TOPICS
  // ======================

  getTopicById: async (topicId) => {
    const response = await axiosClient.get(
      `/api/member/topics/${topicId}`
    );
    return response.data;
  },

  getTopics: async (params = {}) => {
    const response = await axiosClient.get(
      "/api/member/topics",
      { params }
    );
    return response.data;
  },

  // ======================
  // FOLLOW
  // ======================

  getFollowTopics: async () => {
    const response = await axiosClient.get(
      "/api/member/follow/topics"
    );
    return response.data;
  },

  getFollowAuthors: async () => {
    const response = await axiosClient.get(
      "/api/member/follow/authors"
    );
    return response.data;
  },

  getFollowJournals: async () => {
    const response = await axiosClient.get(
      "/api/member/follow/journals"
    );
    return response.data;
  },

  followTopic: async (topicId) => {
    const response = await axiosClient.post(
      "/api/member/follow/topics",
      {
        topicId,
      }
    );
    return response.data;
  },

  unfollowTopic: async (topicId) => {
    const response = await axiosClient.delete(
      `/api/member/follow/topics/${topicId}`
    );
    return response.data;
  },

  followAuthor: async (authorId) => {
    const response = await axiosClient.post(
      "/api/member/follow/authors",
      {
        authorId,
      }
    );
    return response.data;
  },

  unfollowAuthor: async (authorId) => {
    const response = await axiosClient.delete(
      `/api/member/follow/authors/${authorId}`
    );
    return response.data;
  },

  followJournal: async (journalId) => {
    const response = await axiosClient.post(
      "/api/member/follow/journals",
      {
        journalId,
      }
    );
    return response.data;
  },

  unfollowJournal: async (journalId) => {
    const response = await axiosClient.delete(
      `/api/member/follow/journals/${journalId}`
    );
    return response.data;
  },
  // ======================
  // TREND ANALYTICS
  // ======================

  getPublicationTrend: async (params = {}) => {
    const response = await axiosClient.get(
      "/api/member/publication-trends",
      {
        params,
      }
    );
    return response.data;
  },

  getTopKeywords: async () => {
    const response = await axiosClient.get(
      "/api/member/publication-trends/top-keywords"
    );
    return response.data;
  },

  getTopJournals: async (fieldId = null) => {
    const response = await axiosClient.get(
      "/api/member/publication-trends/top-journals",
      {
        params: {
          fieldId,
        },
      }
    );
    return response.data;
  },

  // ======================
  // PREMIUM PAYMENT
  // ======================

  // Lấy danh sách gói Premium
  // TODO: Nếu backend đổi endpoint thì sửa ở đây
  getPremiums: async () => {
      const response = await axiosClient.get("/premiums");
      return response.data;
  },

  // Tạo invoice
  // Body hiện tại chỉ nhận:
  // {
  //    premiumId
  // }
  //
  // TODO: Nếu sau này backend nhận thêm
  // email, name, paymentMethod...
  // thì sửa function này
  createInvoice: async (data) => {
      const response = await axiosClient.post(
          "/invoices",
          data
      );
      return response.data;
  },

  // Tạo payment và lấy QR
  // TODO:
  // Nếu backend đổi payment gateway
  // chỉ cần sửa API này
  createPayment: async (invoiceId) => {
      const response = await axiosClient.post(
          `/api/member/payments/${invoiceId}`
      );
      return response.data;
  },

  // Kiểm tra trạng thái premium sau thanh toán
  // API này backend của bạn đã có
  getCurrentSubscription: async () => {
      const response = await axiosClient.get(
          "/api/member/subscription/current"
      );
      return response.data;
  },

  // ======================
  // REPORTS
  // ======================

  createReport: async (data) => {
    const response = await axiosClient.post(
      "/api/member/reports",
      data
    );
    return response.data;
  },

  getMyReports: async () => {
    const response = await axiosClient.get(
      "/api/member/reports/my"
    );
    return response.data;
  },

  // ======================
  // ======================
  // SEARCH HISTORY & SUGGESTIONS
  // ======================

  getSearchHistory: async () => {
    const response = await axiosClient.get("/api/member/search-history");
    return response.data;
  },

  saveSearchHistory: async (keyword) => {
    const response = await axiosClient.post(
      "/api/member/search-history",
      null,
      {
        params: { keyword },
      }
    );
    return response.data;
  },

  getSearchSuggestions: async () => {
    const response = await axiosClient.get(
      "/api/member/search-history/suggestions"
    );
    return response.data;
  },

  deleteSearchHistory: async (historyId) => {
    const response = await axiosClient.delete(
      `/api/member/search-history/${historyId}`
    );
    return response.data;
  },

  // ======================
  // CITATION GRAPH
  // ======================

  getCitationGraph: async (paperId) => {
    const response = await axiosClient.get(
      `/api/member/papers/${paperId}/citation-graph`
    );
    return response.data;
  },

  getPaperPreview: async (openAlexId) => {
    const response = await axiosClient.get(
      `/api/member/papers/openalex/${openAlexId}/preview`
    );
    return response.data;
  },

  getAuthorPreview: async (authorId) => {
    const response = await axiosClient.get(
      `/api/member/papers/authors/openalex/${authorId}/preview`
    );
    return response.data;
  },

  getResearchGuide: async (paperId) => {
    const response = await axiosClient.get(
      `/api/member/papers/${paperId}/research-guide`
    );
    return response.data;
  },

  getRelationship: async (paperId, referenceOpenAlexId) => {
    const response = await axiosClient.get(
      `/api/member/papers/${paperId}/relationship/${referenceOpenAlexId}`
    );
    return response.data;
  },

  getReferences: async (paperId) => {
    const response = await axiosClient.get(
      `/api/member/papers/${paperId}/references`
    );
    return response.data;
  },

  getCitedBy: async (paperId) => {
    const response = await axiosClient.get(
      `/api/member/papers/${paperId}/cited-by`
    );
    return response.data;
  },

  getSystemStats: async () => {
    const response = await axiosClient.get("/api/member/dashboard/system-stats");
    return response.data;
  },

  getTrendingTopics: async () => {
    const response = await axiosClient.get("/api/member/topics/trending");
    return response.data;
  },

  getPersonalStats: async () => {
    const response = await axiosClient.get("/api/member/dashboard/personal-stats");
    return response.data;
  },

  getTopicTrends: async () => {
    const response = await axiosClient.get("/api/member/dashboard/topic-trends");
    return response.data;
  },

  getPersonalizedDashboard: async () => {
    const response = await axiosClient.get("/api/member/dashboard/personalized");
    return response.data;
  },

  // ======================
  // SEARCH FILTERS
  // ======================

  getPaperFilterYears: async () => {
    const response = await axiosClient.get("/api/member/papers/filters/years");
    return response.data;
  },

  getPaperFilterTopics: async () => {
    const response = await axiosClient.get("/api/member/papers/filters/topics");
    return response.data;
  },

  getPaperFilterKeywords: async () => {
    const response = await axiosClient.get("/api/member/papers/filters/keywords");
    return response.data;
  },

  getPaperFilterJournals: async () => {
    const response = await axiosClient.get("/api/member/papers/filters/journals");
    return response.data;
  },

  // ======================
  // RESEARCH CONTEXT
  // ======================

  getResearchContext: async (paperId) => {
    const response = await axiosClient.get(`/api/member/papers/${paperId}/research-context`);
    return response.data;
  },

  getOpenAlexResearchContext: async (openAlexId) => {
    const response = await axiosClient.get(`/api/member/papers/openalex/${openAlexId}/research-context`);
    return response.data;
  },
};

export default userService;
