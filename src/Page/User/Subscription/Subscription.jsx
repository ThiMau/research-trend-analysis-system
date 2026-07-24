import { useEffect, useState } from "react";
import "./Subscription.css";
import { CreditCard, FileText, X, Loader } from "lucide-react";

import premiumService from "../../../Services/premiumService";
import paymentService from "../../../Services/paymentService";
import SubscriptionCard from "../../../components/SubscriptionCard/SubscriptionCard";

export default function Subscription() {
  const [activeTab, setActiveTab] = useState("subscription"); // "subscription" or "invoices"
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);

  // Invoices state
  const [invoices, setInvoices] = useState([]);
  const [invoicesLoading, setInvoicesLoading] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [invoiceLoading, setInvoiceLoading] = useState(false);

  useEffect(() => {
    loadSubscription();
  }, []);

  useEffect(() => {
    if (activeTab === "invoices") {
      loadInvoices();
    }
  }, [activeTab]);

  const loadSubscription = async () => {
    try {
      setLoading(true);
      const response = await premiumService.getCurrentSubscription();
      if (response.code === 1000 || response.code === 0) {
        setSubscription(response.result);
      }
    } catch (error) {
      const errCode = error.response?.data?.code;
      if (errCode === 4101 || error.response?.status === 404) {
        setSubscription(null);
      } else {
        console.error(error);
        alert("Cannot load subscription.");
      }
    } finally {
      setLoading(false);
    }
  };

  const loadInvoices = async () => {
    try {
      setInvoicesLoading(true);
      const response = await paymentService.getInvoices();
      const list = response?.result || response || [];
      setInvoices(list);
    } catch (error) {
      console.error("Failed to load invoices", error);
    } finally {
      setInvoicesLoading(false);
    }
  };

  const handleViewInvoiceDetails = async (invoiceId) => {
    try {
      setInvoiceLoading(true);
      const response = await paymentService.getInvoiceById(invoiceId);
      setSelectedInvoice(response?.result || response || null);
    } catch (error) {
      console.error("Failed to load invoice details", error);
      alert("Failed to load invoice details.");
    } finally {
      setInvoiceLoading(false);
    }
  };

  const handleCloseInvoiceDetails = () => {
    setSelectedInvoice(null);
  };

  if (loading) {
    return (
      <div className="subscription-loading">
        Loading Subscription...
      </div>
    );
  }

  return (
    <div className="subscription-page">
      <h1>Subscription & Billing</h1>

      <div className="subscription-tabs">
        <button
          className={`sub-tab-btn ${activeTab === "subscription" ? "active" : ""}`}
          onClick={() => setActiveTab("subscription")}
        >
          <CreditCard size={16} /> My Subscription
        </button>
        <button
          className={`sub-tab-btn ${activeTab === "invoices" ? "active" : ""}`}
          onClick={() => setActiveTab("invoices")}
        >
          <FileText size={16} /> Invoices & Billing
        </button>
      </div>

      <div className="subscription-tab-content">
        {activeTab === "subscription" ? (
          <SubscriptionCard subscription={subscription} />
        ) : (
          <div className="invoices-section">
            <h3>Invoice History</h3>
            {invoicesLoading ? (
              <div className="invoices-loading">Loading invoices...</div>
            ) : invoices.length === 0 ? (
              <div className="invoices-empty">No invoice records found.</div>
            ) : (
              <div className="invoices-table-container">
                <table className="invoices-table">
                  <thead>
                    <tr>
                      <th>Invoice ID</th>
                      <th>Plan</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th>Created Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoices.map((inv) => (
                      <tr key={inv.invoiceId}>
                        <td><strong>#{inv.invoiceId}</strong></td>
                        <td>{inv.packageName || "Premium"}</td>
                        <td>{inv.amount ? inv.amount.toLocaleString("vi-VN") + " VND" : "-"}</td>
                        <td>
                          <span className={`invoice-status-badge ${String(inv.status || inv.transactionStatus).toLowerCase()}`}>
                            {inv.status || inv.transactionStatus || "Pending"}
                          </span>
                        </td>
                        <td>{inv.createdAt ? new Date(inv.createdAt).toLocaleDateString() : "-"}</td>
                        <td>
                          <button
                            className="view-invoice-btn"
                            onClick={() => handleViewInvoiceDetails(inv.invoiceId)}
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Invoice Details Modal */}
      {selectedInvoice && (
        <div className="invoice-modal-overlay">
          <div className="invoice-modal-card">
            <div className="invoice-modal-header">
              <h2>Invoice #{selectedInvoice.invoiceId} Details</h2>
              <button className="close-modal-btn" onClick={handleCloseInvoiceDetails}>
                <X size={20} />
              </button>
            </div>
            
            <div className="invoice-details-grid">
              <div className="details-row">
                <span>Plan Package:</span>
                <strong>{selectedInvoice.packageName || "Premium"}</strong>
              </div>
              <div className="details-row">
                <span>Amount Paid:</span>
                <strong>{selectedInvoice.amount ? selectedInvoice.amount.toLocaleString("vi-VN") + " VND" : "-"}</strong>
              </div>
              <div className="details-row">
                <span>Status:</span>
                <span className={`invoice-status-badge ${String(selectedInvoice.status || selectedInvoice.transactionStatus).toLowerCase()}`}>
                  {selectedInvoice.status || selectedInvoice.transactionStatus || "Pending"}
                </span>
              </div>
              <div className="details-row">
                <span>Created Date:</span>
                <strong>{selectedInvoice.createdAt ? new Date(selectedInvoice.createdAt).toLocaleString() : "-"}</strong>
              </div>
              {selectedInvoice.paymentDate && (
                <div className="details-row">
                  <span>Payment Date:</span>
                  <strong>{new Date(selectedInvoice.paymentDate).toLocaleString()}</strong>
                </div>
              )}
              {selectedInvoice.qrUrl && (
                <div className="details-qr-section">
                  <span>Payment QR Code:</span>
                  <img src={selectedInvoice.qrUrl} alt="Payment QR" className="invoice-qr-image" style={{ maxWidth: '200px', display: 'block', marginTop: '10px' }} />
                </div>
              )}
            </div>

            <div className="modal-actions" style={{ justifyContent: 'flex-end', marginTop: '16px' }}>
              <button className="btn-cancel" onClick={handleCloseInvoiceDetails}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}