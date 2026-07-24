import axiosClient from "../Api/axiosClient";

const paymentService = {
  /**
   * Tạo Invoice
   * POST /api/member/invoices
   */
  async createInvoice(premiumId) {
    try {
      const response = await axiosClient.post("/api/member/invoices", {
        premiumId,
      });

      return response.data;
    } catch (error) {
      console.error("Create Invoice Error:", error);
      throw error;
    }
  },

  /**
   * Tạo Payment
   * POST /api/member/payments/{invoiceId}
   */
  async createPayment(invoiceId) {
    try {
      const response = await axiosClient.post(
        `/api/member/payments/${invoiceId}`
      );

      return response.data;
    } catch (error) {
      console.error("Create Payment Error:", error);
      throw error;
    }
  },

  /**
   * Danh sách hóa đơn (Invoices)
   * GET /api/member/invoices
   */
  async getInvoices() {
    try {
      const response = await axiosClient.get("/api/member/invoices");

      return response.data;
    } catch (error) {
      console.error("Get Invoices Error:", error);
      throw error;
    }
  },

  /**
   * Hủy hóa đơn (Cancel Invoice)
   * PATCH /api/member/invoices/{invoiceId}/cancel
   */
  async cancelInvoice(invoiceId) {
    try {
      const response = await axiosClient.patch(`/api/member/invoices/${invoiceId}/cancel`);

      return response.data;
    } catch (error) {
      console.error("Cancel Invoice Error:", error);
      throw error;
    }
  },

  /**
   * Webhook nhận xác nhận thanh toán (nếu FE gọi trực tiếp)
   * POST /api/payment/webhook
   */
  async confirmPayment(orderCode) {
    try {
      const response = await axiosClient.post("/api/payment/webhook", {
        data: {
          orderCode: Number(orderCode),
        },
      });
      return response.data;
    } catch (error) {
      console.error("Confirm Payment Error:", error);
      throw error;
    }
  },

  async getInvoiceById(invoiceId) {
    try {
      const response = await axiosClient.get(`/api/member/invoices/${invoiceId}`);
      return response.data;
    } catch (error) {
      console.error("Get Invoice By ID Error:", error);
      throw error;
    }
  },
};

export default paymentService;