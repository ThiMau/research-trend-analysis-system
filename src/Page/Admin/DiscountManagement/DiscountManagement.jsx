import React, { useState } from "react";
import "./DiscountManagement.css";
import adminService from "../../../Services/adminService";
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  AlertTriangle,
  Percent,
  Tag,
} from "lucide-react";

export default function DiscountManagement({
  discounts,
  loading,
  error,
  fetchData,
  showNotification,
}) {
  // Search & Filter
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Discount Form Modal state
  const [discountFormModal, setDiscountFormModal] = useState({
    isOpen: false,
    mode: "CREATE", // "CREATE" | "EDIT"
    discountId: null,
    values: {
      discountName: "",
      discountPercent: "",
      fromDate: "",
      toDate: "",
    },
    errors: {},
  });

  // Discount Delete Modal state
  const [deleteDiscountModal, setDeleteDiscountModal] = useState({
    isOpen: false,
    discountId: null,
    discountName: "",
  });

  // Filtered discounts
  const filteredDiscounts = React.useMemo(() => {
    return discounts.filter((d) => {
      const nameMatch = d.discountName?.toLowerCase().includes(searchQuery.toLowerCase());
      let statusMatch = true;
      if (statusFilter !== "ALL") {
        statusMatch = statusFilter === "ACTIVE" ? d.isActive : !d.isActive;
      }
      return nameMatch && statusMatch;
    });
  }, [discounts, searchQuery, statusFilter]);

  // Form input change handler
  const handleDiscountInputChange = (e) => {
    const { name, value } = e.target;
    setDiscountFormModal((prev) => ({
      ...prev,
      values: {
        ...prev.values,
        [name]: value,
      },
      errors: {
        ...prev.errors,
        [name]: "",
      },
    }));
  };

  // Validation
  const validateDiscountForm = () => {
    const errors = {};
    const { discountName, discountPercent, fromDate, toDate } = discountFormModal.values;

    if (!discountName.trim()) {
      errors.discountName = "Discount name is required.";
    }

    if (discountPercent === "" || discountPercent === null) {
      errors.discountPercent = "Percentage is required.";
    } else if (Number(discountPercent) <= 0 || Number(discountPercent) > 100) {
      errors.discountPercent = "Percentage must be between 1% and 100%.";
    }

    if (!fromDate) {
      errors.fromDate = "Start date is required.";
    }

    if (!toDate) {
      errors.toDate = "End date is required.";
    } else if (fromDate && new Date(toDate) <= new Date(fromDate)) {
      errors.toDate = "End date must be after start date.";
    }

    setDiscountFormModal((prev) => ({ ...prev, errors }));
    return Object.keys(errors).length === 0;
  };

  // Open Form Modal
  const openDiscountFormModal = (mode, discount = null) => {
    if (mode === "CREATE") {
      setDiscountFormModal({
        isOpen: true,
        mode: "CREATE",
        discountId: null,
        values: {
          discountName: "",
          discountPercent: "",
          fromDate: "",
          toDate: "",
        },
        errors: {},
      });
    } else if (mode === "EDIT" && discount) {
      const formatLocalDateTime = (dateStr) => {
        if (!dateStr) return "";
        const date = new Date(dateStr);
        const pad = (n) => String(n).padStart(2, "0");
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
      };

      setDiscountFormModal({
        isOpen: true,
        mode: "EDIT",
        discountId: discount.discountId,
        values: {
          discountName: discount.discountName,
          discountPercent: Math.round(discount.discountPercent * 100),
          fromDate: formatLocalDateTime(discount.fromDate),
          toDate: formatLocalDateTime(discount.toDate),
        },
        errors: {},
      });
    }
  };

  // Submit Handler
  const handleDiscountFormSubmit = async (e) => {
    e.preventDefault();
    if (!validateDiscountForm()) return;

    const payload = {
      discountName: discountFormModal.values.discountName.trim(),
      discountPercent: Number(discountFormModal.values.discountPercent) / 100,
      fromDate: new Date(discountFormModal.values.fromDate).toISOString(),
      toDate: new Date(discountFormModal.values.toDate).toISOString(),
    };

    try {
      if (discountFormModal.mode === "CREATE") {
        const response = await adminService.createDiscount(payload);
        showNotification(response?.message || "Discount created successfully!", "success");
      } else {
        const response = await adminService.updateDiscount(discountFormModal.discountId, payload);
        showNotification(response?.message || "Discount updated successfully!", "success");
      }
      setDiscountFormModal((prev) => ({ ...prev, isOpen: false }));
      fetchData();
    } catch (err) {
      console.error(err);
      showNotification(
        err.response?.data?.message || `Failed to ${discountFormModal.mode.toLowerCase()} discount.`,
        "error"
      );
    }
  };

  // Open Delete Confirm Modal
  const openDeleteDiscountModal = (discount) => {
    setDeleteDiscountModal({
      isOpen: true,
      discountId: discount.discountId,
      discountName: discount.discountName,
    });
  };

  // Handle Delete
  const handleDeleteDiscountConfirm = async () => {
    try {
      const response = await adminService.deleteDiscount(deleteDiscountModal.discountId);
      showNotification(response?.message || "Discount deleted successfully!", "success");
      setDeleteDiscountModal({ isOpen: false, discountId: null, discountName: "" });
      fetchData();
    } catch (err) {
      console.error(err);
      showNotification("Failed to delete discount.", "error");
    }
  };

  return (
    <div className="discount-management-tab">
      {/* Control Panel */}
      <div className="control-panel">
        <div className="search-wrapper">
          <Search size={18} />
          <input
            type="text"
            className="search-input-field"
            placeholder="Search discounts by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="filter-wrapper">
          <select
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active Only</option>
            <option value="INACTIVE">Inactive Only</option>
          </select>
          <button className="create-btn" onClick={() => openDiscountFormModal("CREATE")}>
            <Plus size={18} /> Create Discount
          </button>
        </div>
      </div>

      {/* Table Card */}
      <div className="table-card">
        {filteredDiscounts.length === 0 ? (
          <div className="empty-wrapper">
            <Tag size={48} className="empty-icon" />
            <p>No discount records found.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="premium-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Discount Name</th>
                  <th>Percentage</th>
                  <th>From Date</th>
                  <th>To Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDiscounts.map((discount) => {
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

                  return (
                    <tr key={discount.discountId}>
                      <td><strong>#{discount.discountId}</strong></td>
                      <td className="font-semibold">{discount.discountName}</td>
                      <td className="price-col text-purple">
                        <Percent size={14} className="cell-icon" />
                        <span>{Math.round(discount.discountPercent * 100)}%</span>
                      </td>
                      <td>{formatDate(discount.fromDate)}</td>
                      <td>{formatDate(discount.toDate)}</td>
                      <td>
                        <span className={`badge status-${discount.isActive ? "active" : "inactive"}`}>
                          {discount.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="action-btn edit"
                            onClick={() => openDiscountFormModal("EDIT", discount)}
                            title="Edit Discount"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            className="action-btn delete"
                            onClick={() => openDeleteDiscountModal(discount)}
                            title="Delete Discount"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Discount Form Modal */}
      {discountFormModal.isOpen && (
        <div className="modal-overlay">
          <div className="modal-content form-modal">
            <div className="modal-header">
              <h3>{discountFormModal.mode === "CREATE" ? "Create Discount Campaign" : "Edit Discount Campaign"}</h3>
            </div>
            <form onSubmit={handleDiscountFormSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label htmlFor="discountName">Discount Campaign Name *</label>
                  <input
                    type="text"
                    id="discountName"
                    name="discountName"
                    value={discountFormModal.values.discountName}
                    onChange={handleDiscountInputChange}
                    placeholder="e.g., Summer Promotion"
                    className={discountFormModal.errors.discountName ? "error-input" : ""}
                  />
                  {discountFormModal.errors.discountName && (
                    <span className="error-message">{discountFormModal.errors.discountName}</span>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="discountPercent">Discount Percentage (%) *</label>
                  <input
                    type="number"
                    id="discountPercent"
                    name="discountPercent"
                    value={discountFormModal.values.discountPercent}
                    onChange={handleDiscountInputChange}
                    placeholder="e.g., 20 (for 20%)"
                    min="1"
                    max="100"
                    className={discountFormModal.errors.discountPercent ? "error-input" : ""}
                  />
                  {discountFormModal.errors.discountPercent && (
                    <span className="error-message">{discountFormModal.errors.discountPercent}</span>
                  )}
                </div>

                <div className="form-row">
                  <div className="form-group flex-1">
                    <label htmlFor="fromDate">Start Date *</label>
                    <input
                      type="datetime-local"
                      id="fromDate"
                      name="fromDate"
                      value={discountFormModal.values.fromDate}
                      onChange={handleDiscountInputChange}
                      className={discountFormModal.errors.fromDate ? "error-input" : ""}
                    />
                    {discountFormModal.errors.fromDate && (
                      <span className="error-message">{discountFormModal.errors.fromDate}</span>
                    )}
                  </div>

                  <div className="form-group flex-1">
                    <label htmlFor="toDate">End Date *</label>
                    <input
                      type="datetime-local"
                      id="toDate"
                      name="toDate"
                      value={discountFormModal.values.toDate}
                      onChange={handleDiscountInputChange}
                      className={discountFormModal.errors.toDate ? "error-input" : ""}
                    />
                    {discountFormModal.errors.toDate && (
                      <span className="error-message">{discountFormModal.errors.toDate}</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="modal-btn cancel"
                  onClick={() => setDiscountFormModal((prev) => ({ ...prev, isOpen: false }))}
                >
                  Cancel
                </button>
                <button type="submit" className="modal-btn save-btn">
                  {discountFormModal.mode === "CREATE" ? "Create Promo" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Discount Delete Confirmation Modal */}
      {deleteDiscountModal.isOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header header-warning">
              <AlertTriangle size={24} color="#ef4444" />
              <h3>Confirm Discount Deletion</h3>
            </div>
            <div className="modal-body">
              <p>
                Are you sure you want to delete the discount campaign{" "}
                <strong>{deleteDiscountModal.discountName}</strong>? This will remove the discount from all associated premium packages.
              </p>
            </div>
            <div className="modal-footer">
              <button
                className="modal-btn cancel"
                onClick={() => setDeleteDiscountModal({ isOpen: false, discountId: null, discountName: "" })}
              >
                Cancel
              </button>
              <button className="modal-btn confirm-delete" onClick={handleDeleteDiscountConfirm}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
