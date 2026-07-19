import React, { useState, useEffect, useMemo } from "react";
import "./PremiumPackageManagement.css";
import adminService from "../../../Services/adminService";
import DiscountManagement from "../DiscountManagement/DiscountManagement";
import {
  Search,
  Package,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  AlertTriangle,
  AlertOctagon,
  DollarSign,
  Calendar,
  Sparkles,
  ToggleLeft,
  ToggleRight,
  Percent,
  Tag,
  Gift,
} from "lucide-react";

export default function PremiumPackageManagement() {
  const [activeTab, setActiveTab] = useState("PACKAGES"); // "PACKAGES" | "DISCOUNTS"
  const [packages, setPackages] = useState([]);
  const [discounts, setDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search & Filter (Package specific)
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Notification state
  const [notification, setNotification] = useState(null);

  // Package Form Modal state
  const [formModal, setFormModal] = useState({
    isOpen: false,
    mode: "CREATE", // "CREATE" | "EDIT"
    premiumId: null,
    values: {
      packageName: "",
      amount: "",
      durationDays: "",
      description: "",
    },
    errors: {},
  });

  // Package Delete Modal state
  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    premiumId: null,
    packageName: "",
  });

  // Package Status Toggle Modal state
  const [statusModal, setStatusModal] = useState({
    isOpen: false,
    premiumId: null,
    packageName: "",
    newStatus: false,
  });

  // Assign Discount Modal state
  const [assignDiscountModal, setAssignDiscountModal] = useState({
    isOpen: false,
    premiumId: null,
    packageName: "",
    selectedDiscountId: "",
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [packagesRes, discountsRes] = await Promise.all([
        adminService.getPremiumPackages(),
        adminService.getDiscounts(),
      ]);

      if (packagesRes && packagesRes.result) {
        setPackages(packagesRes.result);
      } else {
        setPackages([]);
      }

      if (discountsRes && discountsRes.result) {
        const list = Array.isArray(discountsRes.result)
          ? discountsRes.result
          : (discountsRes.result.content || []);
        setDiscounts(list);
      } else {
        setDiscounts([]);
      }
    } catch (err) {
      console.error("Failed to fetch data:", err);
      setError("Unable to load data. Please verify your connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const showNotification = (message, type = "success") => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification(null);
    }, 4000);
  };

  // Stats for packages
  const stats = useMemo(() => {
    const total = packages.length;
    const active = packages.filter((p) => p.isActive).length;
    const inactive = total - active;
    const avgPrice = total > 0 
      ? Math.round(packages.reduce((sum, p) => sum + p.amount, 0) / total) 
      : 0;
    return { total, active, inactive, avgPrice };
  }, [packages]);

  // Filtered packages
  const filteredPackages = useMemo(() => {
    return packages.filter((pkg) => {
      const nameMatch = pkg.packageName?.toLowerCase().includes(searchQuery.toLowerCase());
      const descMatch = pkg.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const queryMatch = nameMatch || descMatch;

      let statusMatch = true;
      if (statusFilter !== "ALL") {
        statusMatch = statusFilter === "ACTIVE" ? pkg.isActive : !pkg.isActive;
      }

      return queryMatch && statusMatch;
    });
  }, [packages, searchQuery, statusFilter]);

  // Package Form change handler
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormModal((prev) => ({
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

  // Package Validation
  const validateForm = () => {
    const errors = {};
    const { packageName, amount, durationDays, description } = formModal.values;

    if (!packageName.trim()) {
      errors.packageName = "Package name is required.";
    } else if (packageName.length < 3) {
      errors.packageName = "Package name must be at least 3 characters.";
    }

    if (amount === "" || amount === null) {
      errors.amount = "Price/Amount is required.";
    } else if (Number(amount) < 0) {
      errors.amount = "Amount must be a positive number or zero.";
    }

    if (!durationDays) {
      errors.durationDays = "Duration in days is required.";
    } else if (Number(durationDays) <= 0 || !Number.isInteger(Number(durationDays))) {
      errors.durationDays = "Duration must be a positive integer.";
    }

    if (!description.trim()) {
      errors.description = "Description is required.";
    }

    setFormModal((prev) => ({ ...prev, errors }));
    return Object.keys(errors).length === 0;
  };

  // Open Form Modal
  const openFormModal = (mode, pkg = null) => {
    if (mode === "CREATE") {
      setFormModal({
        isOpen: true,
        mode: "CREATE",
        premiumId: null,
        values: {
          packageName: "",
          amount: "",
          durationDays: "",
          description: "",
        },
        errors: {},
      });
    } else if (mode === "EDIT" && pkg) {
      setFormModal({
        isOpen: true,
        mode: "EDIT",
        premiumId: pkg.premiumId,
        values: {
          packageName: pkg.packageName,
          amount: pkg.amount,
          durationDays: pkg.durationDays,
          description: pkg.description || "",
        },
        errors: {},
      });
    }
  };

  // Submit Package Form Handler
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const payload = {
      packageName: formModal.values.packageName.trim(),
      amount: Number(formModal.values.amount),
      durationDays: Number(formModal.values.durationDays),
      description: formModal.values.description.trim(),
    };

    try {
      if (formModal.mode === "CREATE") {
        const response = await adminService.createPremiumPackage(payload);
        showNotification(response?.message || "Premium package created successfully!", "success");
      } else {
        const response = await adminService.updatePremiumPackage(formModal.premiumId, payload);
        showNotification(response?.message || "Premium package updated successfully!", "success");
      }
      setFormModal((prev) => ({ ...prev, isOpen: false }));
      fetchData();
    } catch (err) {
      console.error(err);
      showNotification(
        err.response?.data?.message || `Failed to ${formModal.mode.toLowerCase()} premium package.`,
        "error"
      );
    }
  };

  // Open Delete Package Confirm Modal
  const openDeleteModal = (pkg) => {
    setDeleteModal({
      isOpen: true,
      premiumId: pkg.premiumId,
      packageName: pkg.packageName,
    });
  };

  // Handle Delete Package
  const handleDeleteConfirm = async () => {
    try {
      const response = await adminService.deletePremiumPackage(deleteModal.premiumId);
      showNotification(response?.message || "Premium package deleted successfully!", "success");
      setDeleteModal({ isOpen: false, premiumId: null, packageName: "" });
      fetchData();
    } catch (err) {
      console.error(err);
      showNotification("Failed to delete premium package.", "error");
    }
  };

  // Open Status Confirmation Modal
  const openStatusModal = (pkg) => {
    setStatusModal({
      isOpen: true,
      premiumId: pkg.premiumId,
      packageName: pkg.packageName,
      newStatus: !pkg.isActive,
    });
  };

  // Handle Status Toggle
  const handleStatusConfirm = async () => {
    try {
      const response = await adminService.togglePremiumPackageStatus(
        statusModal.premiumId,
        statusModal.newStatus
      );
      showNotification(
        response?.message || `Package status updated successfully!`,
        "success"
      );
      setStatusModal({ isOpen: false, premiumId: null, packageName: "", newStatus: false });
      fetchData();
    } catch (err) {
      console.error(err);
      showNotification("Failed to update package status.", "error");
    }
  };

  // Open Assign Discount Modal
  const openAssignDiscountModal = (pkg) => {
    setAssignDiscountModal({
      isOpen: true,
      premiumId: pkg.premiumId,
      packageName: pkg.packageName,
      selectedDiscountId: pkg.discount?.discountId || "",
    });
  };

  // Submit Discount Assignment
  const handleAssignDiscount = async () => {
    const { premiumId, selectedDiscountId } = assignDiscountModal;
    try {
      if (selectedDiscountId) {
        await adminService.assignDiscountToPremium(selectedDiscountId, premiumId);
        showNotification("Discount assigned successfully!", "success");
      } else {
        await adminService.removeDiscountFromPremium(premiumId);
        showNotification("Discount removed successfully!", "success");
      }
      setAssignDiscountModal({ isOpen: false, premiumId: null, packageName: "", selectedDiscountId: "" });
      fetchData();
    } catch (err) {
      console.error(err);
      showNotification("Failed to update package discount.", "error");
    }
  };

  return (
    <div className="premium-management-container">
      {/* Header */}
      <div className="premium-management-header">
        <div className="header-text">
          <h1>Premium Package Management</h1>
          <p>Create subscription plans, manage details, and configure discount rates for members.</p>
        </div>
        <div className="header-actions">
          {activeTab === "PACKAGES" && (
            <button className="create-btn" onClick={() => openFormModal("CREATE")}>
              <Plus size={18} /> Create Package
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="management-tabs">
        <button
          className={`tab-btn ${activeTab === "PACKAGES" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("PACKAGES");
            setSearchQuery("");
            setStatusFilter("ALL");
          }}
        >
          <Package size={18} />
          <span>Premium Packages</span>
        </button>
        <button
          className={`tab-btn ${activeTab === "DISCOUNTS" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("DISCOUNTS");
          }}
        >
          <Tag size={18} />
          <span>Discounts & Promos</span>
        </button>
      </div>

      {/* Notifications Banner */}
      {notification && (
        <div className={`notification-banner ${notification.type}`}>
          {notification.type === "success" && <CheckCircle size={18} />}
          {notification.type === "warning" && <AlertTriangle size={18} />}
          {notification.type === "error" && <AlertOctagon size={18} />}
          <span>{notification.message}</span>
        </div>
      )}

      {activeTab === "PACKAGES" ? (
        <>
          {/* Stats Cards */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon-wrapper total">
                <Package size={22} />
              </div>
              <div className="stat-info">
                <h3>Total Packages</h3>
                <p>{stats.total}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon-wrapper active">
                <Sparkles size={22} />
              </div>
              <div className="stat-info">
                <h3>Active Packages</h3>
                <p>{stats.active}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon-wrapper inactive">
                <XCircle size={22} />
              </div>
              <div className="stat-info">
                <h3>Inactive Packages</h3>
                <p>{stats.inactive}</p>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon-wrapper avg-price">
                <DollarSign size={22} />
              </div>
              <div className="stat-info">
                <h3>Avg Price</h3>
                <p>{stats.avgPrice.toLocaleString("vi-VN")} VND</p>
              </div>
            </div>
          </div>

          {/* Control Panel */}
          <div className="control-panel">
            <div className="search-wrapper">
              <Search size={18} />
              <input
                type="text"
                className="search-input-field"
                placeholder="Search packages by name or description..."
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
            </div>
          </div>

          {/* Packages Table Card */}
          <div className="table-card">
            {loading ? (
              <div className="loading-wrapper">
                <div className="spinner"></div>
                <p>Fetching packages...</p>
              </div>
            ) : error ? (
              <div className="error-wrapper">
                <AlertOctagon size={48} color="#ef4444" />
                <p>{error}</p>
                <button className="retry-btn" onClick={fetchData}>
                  Retry Load
                </button>
              </div>
            ) : filteredPackages.length === 0 ? (
              <div className="empty-wrapper">
                <Package size={48} className="empty-icon" />
                <p>No premium package records found.</p>
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="premium-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Package Name</th>
                      <th>Price</th>
                      <th>Duration</th>
                      <th>Description</th>
                      <th>Discount</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPackages.map((pkg) => (
                      <tr key={pkg.premiumId}>
                        <td><strong>#{pkg.premiumId}</strong></td>
                        <td className="font-semibold">{pkg.packageName}</td>
                        <td className="price-col">
                          {pkg.discount ? (
                            <div className="discounted-price-cell">
                              <span className="original-price-line">
                                {pkg.amount?.toLocaleString("vi-VN")}
                              </span>
                              <span className="final-price font-semibold">
                                {(pkg.amount * (1 - pkg.discount.discountPercent))?.toLocaleString("vi-VN")} VND
                              </span>
                            </div>
                          ) : (
                            <span>{pkg.amount?.toLocaleString("vi-VN")} VND</span>
                          )}
                        </td>
                        <td>
                          <div className="duration-cell">
                            <Calendar size={14} className="cell-icon" />
                            <span>{pkg.durationDays} Days</span>
                          </div>
                        </td>
                        <td className="desc-col" title={pkg.description}>
                          {pkg.description || <span className="no-data">No description</span>}
                        </td>
                        <td>
                          {pkg.discount ? (
                            <div className="discount-tag-active" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                              <span onClick={() => openAssignDiscountModal(pkg)} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', cursor: 'pointer' }}>
                                <Percent size={12} />
                                <span>{pkg.discount.discountName} ({Math.round(pkg.discount.discountPercent * 100)}%)</span>
                              </span>
                              <button
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  if (window.confirm(`Are you sure you want to remove discount from "${pkg.packageName}"?`)) {
                                    try {
                                      await adminService.removeDiscountFromPremium(pkg.premiumId);
                                      showNotification("Discount removed successfully!", "success");
                                      fetchData();
                                    } catch (err) {
                                      console.error(err);
                                      showNotification("Failed to remove discount.", "error");
                                    }
                                  }
                                }}
                                style={{
                                  background: 'none',
                                  border: 'none',
                                  color: '#ef4444',
                                  cursor: 'pointer',
                                  padding: '0 2px',
                                  fontSize: '14px',
                                  fontWeight: 'bold',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  justifyContent: 'center'
                                }}
                                title="Remove discount"
                              >
                                &times;
                              </button>
                            </div>
                          ) : (
                            <button
                              className="assign-discount-btn"
                              onClick={() => openAssignDiscountModal(pkg)}
                            >
                              <Plus size={12} /> Add Discount
                            </button>
                          )}
                        </td>
                        <td>
                          <span className={`badge status-${pkg.isActive ? "active" : "inactive"}`}>
                            {pkg.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td>
                          <div className="action-buttons">
                            <button
                              className={`action-btn toggle-status ${pkg.isActive ? "active" : "inactive"}`}
                              onClick={() => openStatusModal(pkg)}
                              title={pkg.isActive ? "Deactivate package" : "Activate package"}
                            >
                              {pkg.isActive ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
                            </button>
                            <button
                              className="action-btn edit"
                              onClick={() => openFormModal("EDIT", pkg)}
                              title="Edit details"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              className="action-btn delete"
                              onClick={() => openDeleteModal(pkg)}
                              title="Delete package"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      ) : (
        /* Render DiscountManagement Component */
        <DiscountManagement
          discounts={discounts}
          loading={loading}
          error={error}
          fetchData={fetchData}
          showNotification={showNotification}
        />
      )}

      {/* Package Create / Edit Form Modal */}
      {formModal.isOpen && (
        <div className="modal-overlay">
          <div className="modal-content form-modal">
            <div className="modal-header">
              <h3>{formModal.mode === "CREATE" ? "Create Premium Package" : "Edit Premium Package"}</h3>
            </div>
            <form onSubmit={handleFormSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label htmlFor="packageName">Package Name *</label>
                  <input
                    type="text"
                    id="packageName"
                    name="packageName"
                    value={formModal.values.packageName}
                    onChange={handleInputChange}
                    placeholder="e.g., Gold Premium Plan"
                    className={formModal.errors.packageName ? "error-input" : ""}
                  />
                  {formModal.errors.packageName && (
                    <span className="error-message">{formModal.errors.packageName}</span>
                  )}
                </div>

                <div className="form-row">
                  <div className="form-group flex-1">
                    <label htmlFor="amount">Price (VND) *</label>
                    <input
                      type="number"
                      id="amount"
                      name="amount"
                      value={formModal.values.amount}
                      onChange={handleInputChange}
                      placeholder="e.g., 200000"
                      min="0"
                      className={formModal.errors.amount ? "error-input" : ""}
                    />
                    {formModal.errors.amount && (
                      <span className="error-message">{formModal.errors.amount}</span>
                    )}
                  </div>

                  <div className="form-group flex-1">
                    <label htmlFor="durationDays">Duration (Days) *</label>
                    <input
                      type="number"
                      id="durationDays"
                      name="durationDays"
                      value={formModal.values.durationDays}
                      onChange={handleInputChange}
                      placeholder="e.g., 30"
                      min="1"
                      step="1"
                      className={formModal.errors.durationDays ? "error-input" : ""}
                    />
                    {formModal.errors.durationDays && (
                      <span className="error-message">{formModal.errors.durationDays}</span>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="description">Description *</label>
                  <textarea
                    id="description"
                    name="description"
                    rows="3"
                    value={formModal.values.description}
                    onChange={handleInputChange}
                    placeholder="Describe plan features, perks, or access limits..."
                    className={formModal.errors.description ? "error-input" : ""}
                  />
                  {formModal.errors.description && (
                    <span className="error-message">{formModal.errors.description}</span>
                  )}
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="modal-btn cancel"
                  onClick={() => setFormModal((prev) => ({ ...prev, isOpen: false }))}
                >
                  Cancel
                </button>
                <button type="submit" className="modal-btn save-btn">
                  {formModal.mode === "CREATE" ? "Create Plan" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Package Delete Confirmation Modal */}
      {deleteModal.isOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header header-warning">
              <AlertTriangle size={24} color="#ef4444" />
              <h3>Confirm Deletion</h3>
            </div>
            <div className="modal-body">
              <p>
                Are you sure you want to delete the premium package{" "}
                <strong>{deleteModal.packageName}</strong>? This action cannot be undone.
              </p>
            </div>
            <div className="modal-footer">
              <button
                className="modal-btn cancel"
                onClick={() => setDeleteModal({ isOpen: false, premiumId: null, packageName: "" })}
              >
                Cancel
              </button>
              <button className="modal-btn confirm-delete" onClick={handleDeleteConfirm}>
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Package Status Confirmation Modal */}
      {statusModal.isOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <AlertTriangle size={24} color="#f97316" />
              <h3>Change Plan Status</h3>
            </div>
            <div className="modal-body">
              <p>
                Are you sure you want to{" "}
                <strong>{statusModal.newStatus ? "activate" : "deactivate"}</strong> the package{" "}
                <strong>{statusModal.packageName}</strong>?
              </p>
            </div>
            <div className="modal-footer">
              <button
                className="modal-btn cancel"
                onClick={() =>
                  setStatusModal({ isOpen: false, premiumId: null, packageName: "", newStatus: false })
                }
              >
                Cancel
              </button>
              <button className="modal-btn confirm-status" onClick={handleStatusConfirm}>
                Yes, {statusModal.newStatus ? "Activate" : "Deactivate"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Discount Modal */}
      {assignDiscountModal.isOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <Gift size={24} color="#a855f7" />
              <h3>Apply Discount Code</h3>
            </div>
            <div className="modal-body">
              <p style={{ marginBottom: "12px" }}>
                Select a discount campaign to apply to plan <strong>{assignDiscountModal.packageName}</strong>:
              </p>
              <div className="form-group">
                <label htmlFor="selectedDiscountId">Choose Discount Campaign</label>
                <select
                  id="selectedDiscountId"
                  className="filter-select"
                  style={{ width: "100%", margin: "6px 0 0 0" }}
                  value={assignDiscountModal.selectedDiscountId}
                  onChange={(e) =>
                    setAssignDiscountModal((prev) => ({
                      ...prev,
                      selectedDiscountId: e.target.value,
                    }))
                  }
                >
                  <option value="">-- No Discount (Remove Current) --</option>
                  {discounts
                    .filter((d) => d.isActive)
                    .map((d) => (
                      <option key={d.discountId} value={d.discountId}>
                        {d.discountName} ({Math.round(d.discountPercent * 100)}%)
                      </option>
                    ))}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="modal-btn cancel"
                onClick={() =>
                  setAssignDiscountModal({
                    isOpen: false,
                    premiumId: null,
                    packageName: "",
                    selectedDiscountId: "",
                  })
                }
              >
                Cancel
              </button>
              <button className="modal-btn confirm-status" onClick={handleAssignDiscount}>
                Save Assignment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
