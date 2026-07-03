import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./PaymentHistoryTable.css";
import paymentService from "../../Services/paymentService";
import { Calendar, CreditCard, XCircle, Clock, CheckCircle } from "lucide-react";

export default function PaymentHistoryTable({ history }) {
  const navigate = useNavigate();
  const [localHistory, setLocalHistory] = useState(history);
  const [actionLoading, setActionLoading] = useState(null); // stores invoiceId of loading action

  React.useEffect(() => {
    setLocalHistory(history);
  }, [history]);

  const handlePay = async (invoice) => {
    try {
      setActionLoading(invoice.invoiceId);
      const response = await paymentService.createPayment(invoice.invoiceId);
      if (response.code === 1000 || response.code === 0) {
        // Redirect to the checkout URL returned by PayOS
        window.open(response.result.checkoutUrl, "_self");
      } else {
        alert("Failed to retrieve payment information.");
      }
    } catch (err) {
      console.error(err);
      alert("Error initiating payment.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancel = async (invoiceId) => {
    if (!window.confirm("Are you sure you want to cancel this invoice?")) return;
    try {
      setActionLoading(invoiceId);
      const response = await paymentService.cancelInvoice(invoiceId);
      if (response.code === 1000 || response.code === 0) {
        // Update local state to cancelled
        setLocalHistory((prev) =>
          prev.map((item) =>
            item.invoiceId === invoiceId ? { ...item, status: "CANCELLED" } : item
          )
        );
      } else {
        alert("Failed to cancel invoice.");
      }
    } catch (err) {
      console.error(err);
      alert("Error cancelling invoice.");
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "PAID":
        return <CheckCircle size={14} className="status-icon" />;
      case "PENDING":
        return <Clock size={14} className="status-icon" />;
      case "CANCELLED":
      case "CANCELED":
        return <XCircle size={14} className="status-icon" />;
      default:
        return null;
    }
  };

  return (
    <div className="payment-history-container">
      <div className="table-card">
        <div className="table-wrapper">
          <table className="premium-table">
            <thead>
              <tr>
                <th>Invoice ID</th>
                <th>Date</th>
                <th>Package Name</th>
                <th>Duration</th>
                <th>Original Price</th>
                <th>Discount</th>
                <th>Final Price</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {localHistory.length === 0 ? (
                <tr>
                  <td colSpan="9" className="empty-row-cell">
                    <Clock size={32} className="empty-icon" />
                    <p>No billing or invoice history found.</p>
                  </td>
                </tr>
              ) : (
                localHistory.map((invoice) => {
                  const formatDate = (dateStr) => {
                    if (!dateStr) return "N/A";
                    return new Date(dateStr).toLocaleString("vi-VN", {
                      year: "numeric",
                      month: "2-digit",
                      day: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    });
                  };

                  const isPending = invoice.status === "PENDING";

                  return (
                    <tr key={invoice.invoiceId}>
                      <td><strong>#{invoice.invoiceId}</strong></td>
                      <td>
                        <div className="date-cell">
                          <Calendar size={14} className="cell-icon" />
                          <span>{formatDate(invoice.createdAt)}</span>
                        </div>
                      </td>
                      <td className="font-semibold">{invoice.packageName}</td>
                      <td>{invoice.durationDays} Days</td>
                      <td className="original-price-cell">
                        {Number(invoice.originalAmount).toLocaleString("vi-VN")} VND
                      </td>
                      <td className="discount-percent-cell">
                        {invoice.discountPercent > 0 ? (
                          <span className="discount-percentage">
                            -{Math.round(invoice.discountPercent * 100)}%
                          </span>
                        ) : (
                          <span className="no-discount">-</span>
                        )}
                      </td>
                      <td className="final-price-cell font-semibold">
                        {Number(invoice.finalAmount).toLocaleString("vi-VN")} VND
                      </td>
                      <td>
                        <span className={`badge status-${invoice.status.toLowerCase()}`}>
                          {getStatusIcon(invoice.status)}
                          <span>{invoice.status}</span>
                        </span>
                      </td>
                      <td>
                        {isPending ? (
                          <div className="action-buttons-cell">
                            <button
                              className="action-btn pay-now"
                              onClick={() => handlePay(invoice)}
                              disabled={actionLoading !== null}
                            >
                              <CreditCard size={14} />
                              <span>{actionLoading === invoice.invoiceId ? "Processing..." : "Pay"}</span>
                            </button>
                            <button
                              className="action-btn cancel-invoice"
                              onClick={() => handleCancel(invoice.invoiceId)}
                              disabled={actionLoading !== null}
                            >
                              <XCircle size={14} />
                              <span>Cancel</span>
                            </button>
                          </div>
                        ) : (
                          <span className="completed-action">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}