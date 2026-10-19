import { useState, useMemo, useEffect } from "react";
import {
  initialCoupons,
  discountTypes,
  couponStatusOptions,
  formatCurrency,
} from "../data/couponsData";
import { initialPackages } from "../data/packagesData";
import "../styles/Coupons.css";

const getInitialFormState = () => ({
  code: "",
  title: "",
  description: "",
  discountType: "Percentage",
  discountValue: 20,
  maxDiscount: 5000,
  minBookingAmount: 15000,
  allPackages: true,
  selectedPackages: ["All Packages"],
  startDate: "2026-10-01",
  endDate: "2026-12-31",
  usageLimit: 100,
  perUserLimit: 1,
  status: "Active",
});

export function CouponsView({ currentView, setCurrentView, searchQuery: globalSearch = "" }) {
  const [coupons, setCoupons] = useState(initialCoupons);

  // Filters
  const [localSearch, setLocalSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [viewMode, setViewMode] = useState("cards"); // "cards" or "table"

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [viewingAnalyticsCoupon, setViewingAnalyticsCoupon] = useState(null);
  const [deleteModalCoupon, setDeleteModalCoupon] = useState(null);
  const [formData, setFormData] = useState(getInitialFormState);

  // Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Derive if in create mode from currentView or state
  const isCreateOpen = showCreateModal || currentView === "add-coupon";

  // Lock background page scroll when modal is active
  useEffect(() => {
    const isAnyModalActive = Boolean(
      isCreateOpen ||
      editingCoupon ||
      viewingAnalyticsCoupon ||
      deleteModalCoupon
    );
    if (isAnyModalActive) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [isCreateOpen, editingCoupon, viewingAnalyticsCoupon, deleteModalCoupon]);

  const handleOpenCreate = () => {
    setEditingCoupon(null);
    setFormData(getInitialFormState());
    setShowCreateModal(true);
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
    setEditingCoupon(null);
    if (currentView === "add-coupon" && setCurrentView) {
      setCurrentView("all-coupons");
    }
  };

  // Auto-generate code helper
  const handleGenerateCode = () => {
    const prefixes = ["SUMMER", "HIMALAYA", "EXPEDITION", "HOLIDAY", "WINTER", "ADVENTURE", "RSFLASH"];
    const randomPrefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const val = formData.discountValue || 20;
    setFormData((prev) => ({
      ...prev,
      code: `${randomPrefix}${val}`,
    }));
  };

  const handleAddPackageFromSelect = (e) => {
    const pkgName = e.target.value;
    if (!pkgName) return;
    const cleanCurrent = (formData.selectedPackages || []).filter((p) => p !== "All Packages");
    if (!cleanCurrent.includes(pkgName)) {
      setFormData({
        ...formData,
        allPackages: false,
        selectedPackages: [...cleanCurrent, pkgName],
      });
    }
  };

  const handleRemovePackage = (pkgName) => {
    const updated = (formData.selectedPackages || []).filter((p) => p !== pkgName);
    setFormData({
      ...formData,
      selectedPackages: updated,
      allPackages: updated.length === 0,
    });
  };

  // Copy code to clipboard
  const handleCopyCode = (e, code) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    triggerToast(`Copied coupon code ${code} to clipboard!`);
  };

  // Toggle active/inactive
  const handleToggleStatus = (id) => {
    setCoupons((prev) =>
      prev.map((c) => {
        if (c.id === id) {
          const newStatus = c.status === "Active" ? "Inactive" : "Active";
          triggerToast(`Coupon ${c.code} marked as ${newStatus}`);
          return { ...c, status: newStatus };
        }
        return c;
      })
    );
  };

  // Delete coupon
  const handleDeleteCoupon = (id) => {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
    setDeleteModalCoupon(null);
    triggerToast("Coupon deleted successfully.");
  };

  // Open Edit Form
  const handleOpenEdit = (coupon) => {
    setShowCreateModal(false);
    setFormData({
      code: coupon.code,
      title: coupon.title,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      maxDiscount: coupon.maxDiscount,
      minBookingAmount: coupon.minBookingAmount,
      allPackages: coupon.applicablePackages.includes("All Packages"),
      selectedPackages: coupon.applicablePackages,
      startDate: coupon.startDate,
      endDate: coupon.endDate,
      usageLimit: coupon.usageLimit,
      perUserLimit: coupon.perUserLimit || 1,
      status: coupon.status,
    });
    setEditingCoupon(coupon);
  };

  // Save (Create or Update)
  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!formData.code.trim()) {
      alert("Please specify a coupon code");
      return;
    }

    const cleanedCode = formData.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");

    if (editingCoupon) {
      // Update
      setCoupons((prev) =>
        prev.map((c) => {
          if (c.id === editingCoupon.id) {
            return {
              ...c,
              code: cleanedCode,
              title: formData.title || `${cleanedCode} Offer`,
              description: formData.description,
              discountType: formData.discountType,
              discountValue: Number(formData.discountValue),
              maxDiscount: Number(formData.maxDiscount),
              minBookingAmount: Number(formData.minBookingAmount),
              applicablePackages: (formData.allPackages || !formData.selectedPackages?.length) ? ["All Packages"] : formData.selectedPackages,
              startDate: formData.startDate,
              endDate: formData.endDate,
              usageLimit: Number(formData.usageLimit),
              perUserLimit: Number(formData.perUserLimit),
              status: formData.status,
            };
          }
          return c;
        })
      );
      handleCloseModal();
      triggerToast(`Coupon ${cleanedCode} updated successfully!`);
    } else {
      // Create New
      const newCoupon = {
        id: `cpn-${Date.now()}`,
        code: cleanedCode,
        title: formData.title || `${cleanedCode} Offer`,
        description: formData.description || `${formData.discountType === "Percentage" ? formData.discountValue + "%" : formatCurrency(formData.discountValue)} discount on bookings`,
        discountType: formData.discountType,
        discountValue: Number(formData.discountValue),
        maxDiscount: Number(formData.maxDiscount),
        minBookingAmount: Number(formData.minBookingAmount),
        applicablePackages: (formData.allPackages || !formData.selectedPackages?.length) ? ["All Packages"] : formData.selectedPackages,
        startDate: formData.startDate,
        endDate: formData.endDate,
        usageLimit: Number(formData.usageLimit),
        usedCount: 0,
        perUserLimit: Number(formData.perUserLimit),
        status: formData.status,
        totalSavingsProvided: 0,
        totalBookingsGenerated: 0,
        createdAt: new Date().toISOString().split("T")[0],
      };

      setCoupons([newCoupon, ...coupons]);
      handleCloseModal();
      triggerToast(`Coupon ${cleanedCode} created successfully!`);
    }
  };

  // Search & Filter
  const effectiveSearch = (globalSearch || localSearch).trim().toLowerCase();

  const filteredCoupons = useMemo(() => {
    return coupons.filter((c) => {
      // Status
      if (statusFilter !== "All" && c.status.toLowerCase() !== statusFilter.toLowerCase()) {
        return false;
      }
      // Discount Type
      if (typeFilter !== "All" && c.discountType.toLowerCase() !== typeFilter.toLowerCase()) {
        return false;
      }
      // Search
      if (effectiveSearch) {
        const codeMatch = c.code.toLowerCase().includes(effectiveSearch);
        const titleMatch = (c.title + " " + c.description).toLowerCase().includes(effectiveSearch);
        const pkgMatch = c.applicablePackages.some((p) => p.toLowerCase().includes(effectiveSearch));
        return codeMatch || titleMatch || pkgMatch;
      }
      return true;
    });
  }, [coupons, statusFilter, typeFilter, effectiveSearch]);

  // KPI calculations
  const stats = useMemo(() => {
    const total = coupons.length;
    const active = coupons.filter((c) => c.status === "Active").length;
    const totalSavings = coupons.reduce((acc, curr) => acc + (curr.totalSavingsProvided || 0), 0);
    const totalRedeemed = coupons.reduce((acc, curr) => acc + (curr.usedCount || 0), 0);
    return { total, active, totalSavings, totalRedeemed };
  }, [coupons]);

  const statusCounts = useMemo(() => {
    const counts = { All: coupons.length };
    couponStatusOptions.forEach((opt) => {
      if (opt !== "All") {
        counts[opt] = coupons.filter((c) => c.status.toLowerCase() === opt.toLowerCase()).length;
      }
    });
    return counts;
  }, [coupons]);

  return (
    <div className="coupons-page-container">
      {/* 1. Page Header */}
      <div className="coupons-header-row">
        <div className="coupons-header-left">
          <h1 className="coupons-header-title">
            Coupons & Offers
            <span className="title-badge">{coupons.length} Offers</span>
          </h1>
          <p className="coupons-header-subtitle">
            Configure discount promo codes, percentage or fixed reductions, package restrictions, and campaign date limits.
          </p>
        </div>

        <div className="coupons-header-actions">
          <button
            type="button"
            className="btn-primary-red"
            onClick={handleOpenCreate}
          >
            <i className="bi bi-plus-lg" />
            <span>Create Coupon</span>
          </button>
        </div>
      </div>

      {/* 2. KPI Overview Cards */}
      <div className="coupons-stats-grid">
        <div className="coupon-stat-card">
          <div className="coupon-stat-icon-box icon-purple">
            <i className="bi bi-tag-fill" />
          </div>
          <div className="coupon-stat-content">
            <span className="coupon-stat-label">Total Coupons</span>
            <span className="coupon-stat-value">{stats.total}</span>
            <span className="coupon-stat-meta">Active & archived codes</span>
          </div>
        </div>

        <div className="coupon-stat-card">
          <div className="coupon-stat-icon-box icon-emerald">
            <i className="bi bi-lightning-charge-fill" />
          </div>
          <div className="coupon-stat-content">
            <span className="coupon-stat-label">Active Offers</span>
            <span className="coupon-stat-value">{stats.active}</span>
            <span className="coupon-stat-meta">Currently live on booking checkout</span>
          </div>
        </div>

        <div className="coupon-stat-card">
          <div className="coupon-stat-icon-box icon-red">
            <i className="bi bi-currency-rupee" />
          </div>
          <div className="coupon-stat-content">
            <span className="coupon-stat-label">Total Discounts Given</span>
            <span className="coupon-stat-value">{formatCurrency(stats.totalSavings)}</span>
            <span className="coupon-stat-meta">Cumulative customer savings</span>
          </div>
        </div>

        <div className="coupon-stat-card">
          <div className="coupon-stat-icon-box icon-amber">
            <i className="bi bi-ticket-perforated-fill" />
          </div>
          <div className="coupon-stat-content">
            <span className="coupon-stat-label">Redeemed Uses</span>
            <span className="coupon-stat-value">{stats.totalRedeemed}</span>
            <span className="coupon-stat-meta">Total successful redemptions</span>
          </div>
        </div>
      </div>

      {/* 3. Filter Bar */}
      <div className="coupons-toolbar-wrapper">
        <div className="coupons-toolbar-top">
          {/* Status Tabs */}
          <div className="coupons-status-tabs">
            {couponStatusOptions.map((st) => (
              <button
                key={st}
                type="button"
                className={`coupon-tab-btn ${statusFilter === st ? "active" : ""}`}
                onClick={() => setStatusFilter(st)}
              >
                <span>{st}</span>
                <span className="coupon-tab-badge">{statusCounts[st] || 0}</span>
              </button>
            ))}
          </div>

          {/* View Toggle */}
          <div className="view-mode-toggle">
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === "cards" ? "active" : ""}`}
              onClick={() => setViewMode("cards")}
            >
              <i className="bi bi-grid-fill" /> Cards
            </button>
            <button
              type="button"
              className={`view-toggle-btn ${viewMode === "table" ? "active" : ""}`}
              onClick={() => setViewMode("table")}
            >
              <i className="bi bi-table" /> Table
            </button>
          </div>
        </div>

        <div className="coupons-toolbar-bottom">
          {/* Live Search */}
          <div className="coupons-search-box">
            <i className="bi bi-search coupons-search-icon" />
            <input
              type="text"
              className="coupons-search-input"
              placeholder="Search by code (e.g. SUMMER20), offer title, destination..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
            />
            {localSearch && (
              <button
                type="button"
                onClick={() => setLocalSearch("")}
                style={{
                  position: "absolute",
                  right: "10px",
                  background: "none",
                  border: "none",
                  color: "#94a3b8",
                  cursor: "pointer",
                }}
              >
                <i className="bi bi-x-circle-fill" />
              </button>
            )}
          </div>

          {/* Discount Type Select */}
          <select
            className="coupons-filter-select"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="All">All Discount Types</option>
            {discountTypes.map((dt) => (
              <option key={dt} value={dt}>
                {dt === "Percentage" ? "Percentage (%)" : "Fixed (₹)"}
              </option>
            ))}
          </select>

          {(statusFilter !== "All" || typeFilter !== "All" || localSearch) && (
            <button
              type="button"
              className="btn-secondary-white"
              style={{ padding: "0.55rem 0.85rem", fontSize: "0.8rem" }}
              onClick={() => {
                setStatusFilter("All");
                setTypeFilter("All");
                setLocalSearch("");
              }}
            >
              <i className="bi bi-arrow-counterclockwise" /> Reset
            </button>
          )}
        </div>
      </div>

      {/* 4. Display Content: Cards View OR Table View */}
      {viewMode === "cards" ? (
        <div className="coupons-cards-grid">
          {filteredCoupons.length > 0 ? (
            filteredCoupons.map((coupon) => {
              const usagePercent = Math.min(100, Math.round((coupon.usedCount / coupon.usageLimit) * 100));
              return (
                <div
                  key={coupon.id}
                  className={`coupon-ticket-card ${coupon.status.toLowerCase()}`}
                >
                  {/* Ticket Header */}
                  <div className="coupon-card-header">
                    <div className="card-notch-left" />
                    <div className="card-notch-right" />

                    <div className="coupon-code-badge">
                      <span>{coupon.code}</span>
                      <button
                        type="button"
                        className="copy-id-btn"
                        title="Copy Coupon Code"
                        onClick={(e) => handleCopyCode(e, coupon.code)}
                      >
                        <i className="bi bi-copy" />
                      </button>
                    </div>

                    <div className="coupon-discount-headline">
                      {coupon.discountType === "Percentage" ? (
                        <span>{coupon.discountValue}% OFF</span>
                      ) : (
                        <span>{formatCurrency(coupon.discountValue)} OFF</span>
                      )}
                    </div>
                  </div>

                  {/* Ticket Body */}
                  <div className="coupon-card-body">
                    <div>
                      <h4 className="coupon-title-text">{coupon.title}</h4>
                      <p className="coupon-desc-text">{coupon.description}</p>
                    </div>

                    {/* Conditions Box */}
                    <div className="coupon-rules-box">
                      <div className="coupon-rule-item">
                        <span className="coupon-rule-label">Min. Booking Amount:</span>
                        <span className="coupon-rule-val">{formatCurrency(coupon.minBookingAmount)}</span>
                      </div>
                      {coupon.discountType === "Percentage" && (
                        <div className="coupon-rule-item">
                          <span className="coupon-rule-label">Max. Discount Cap:</span>
                          <span className="coupon-rule-val">{formatCurrency(coupon.maxDiscount)}</span>
                        </div>
                      )}
                      <div className="coupon-rule-item">
                        <span className="coupon-rule-label">Applicable:</span>
                        <span className="coupon-rule-val">
                          {coupon.applicablePackages.join(", ")}
                        </span>
                      </div>
                    </div>

                    {/* Usage Progress */}
                    <div className="coupon-usage-block">
                      <div className="coupon-usage-header">
                        <span style={{ color: "#64748b" }}>Redemption Limit:</span>
                        <span style={{ color: "#0f172a" }}>
                          <strong>{coupon.usedCount}</strong> / {coupon.usageLimit} ({usagePercent}%)
                        </span>
                      </div>
                      <div className="usage-progress-bar">
                        <div
                          className={`usage-progress-fill ${usagePercent >= 100 ? "full" : ""}`}
                          style={{ width: `${usagePercent}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Ticket Footer */}
                  <div className="coupon-card-footer">
                    <div className="validity-text">
                      <i className="bi bi-calendar-range" style={{ color: "#e11d48" }} />
                      <span>Valid till {coupon.endDate}</span>
                    </div>

                    <div className="coupon-card-actions">
                      {/* Active/Inactive Switch */}
                      <label
                        className="switch-toggle-label"
                        title={coupon.status === "Active" ? "Click to deactivate" : "Click to activate"}
                      >
                        <input
                          type="checkbox"
                          checked={coupon.status === "Active"}
                          onChange={() => handleToggleStatus(coupon.id)}
                        />
                        <span className="switch-slider" />
                      </label>

                      {/* Analytics Button */}
                      <button
                        type="button"
                        className="action-icon-btn view"
                        title="View Coupon Analytics"
                        onClick={() => setViewingAnalyticsCoupon(coupon)}
                      >
                        <i className="bi bi-graph-up" />
                      </button>

                      {/* Edit Button */}
                      <button
                        type="button"
                        className="action-icon-btn"
                        title="Edit Coupon Settings"
                        onClick={() => handleOpenEdit(coupon)}
                      >
                        <i className="bi bi-pencil" />
                      </button>

                      {/* Delete Button */}
                      <button
                        type="button"
                        className="action-icon-btn cancel"
                        title="Delete Coupon"
                        onClick={() => setDeleteModalCoupon(coupon)}
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div style={{ gridColumn: "1 / -1" }}>
              <div className="trips-empty-state">
                <div className="empty-icon-circle">
                  <i className="bi bi-tag" />
                </div>
                <h3>No Coupons Found</h3>
                <p>No coupons match your filter or search query. Click "Create Coupon" to launch a new campaign.</p>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Table View */
        <div className="bookings-table-card">
          <div className="bookings-table-wrapper">
            <table className="bookings-table">
              <thead>
                <tr>
                  <th>Coupon Code</th>
                  <th>Campaign Title</th>
                  <th>Discount Type</th>
                  <th>Discount Value</th>
                  <th>Min Booking</th>
                  <th>Max Cap</th>
                  <th>Applicable Packages</th>
                  <th>Usage (Used/Limit)</th>
                  <th>Validity</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right", paddingRight: "1.25rem" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCoupons.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <span className="coupon-code-badge" style={{ fontSize: "0.85rem", padding: "2px 8px" }}>
                        {c.code}
                        <button
                          type="button"
                          className="copy-id-btn"
                          onClick={(e) => handleCopyCode(e, c.code)}
                        >
                          <i className="bi bi-copy" />
                        </button>
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", flexDirection: "column" }}>
                        <strong style={{ color: "#0f172a" }}>{c.title}</strong>
                        <span style={{ fontSize: "0.72rem", color: "#64748b" }}>{c.description}</span>
                      </div>
                    </td>
                    <td>{c.discountType}</td>
                    <td>
                      <strong>
                        {c.discountType === "Percentage" ? `${c.discountValue}%` : formatCurrency(c.discountValue)}
                      </strong>
                    </td>
                    <td>{formatCurrency(c.minBookingAmount)}</td>
                    <td>{c.maxDiscount ? formatCurrency(c.maxDiscount) : "No Limit"}</td>
                    <td>
                      <div className="packages-tags-container">
                        {c.applicablePackages.map((pkg, idx) => (
                          <span key={idx} className="pkg-tag-pill">
                            {pkg}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <span>{c.usedCount} / {c.usageLimit}</span>
                    </td>
                    <td>
                      <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
                        {c.startDate} to {c.endDate}
                      </span>
                    </td>
                    <td>
                      <span className={`coupon-status-badge ${c.status.toLowerCase()}`}>
                        {c.status}
                      </span>
                    </td>
                    <td>
                      <div className="booking-actions-cell" style={{ justifyContent: "flex-end" }}>
                        <button
                          type="button"
                          className="action-icon-btn view"
                          title="Analytics"
                          onClick={() => setViewingAnalyticsCoupon(c)}
                        >
                          <i className="bi bi-graph-up" />
                        </button>
                        <button
                          type="button"
                          className="action-icon-btn"
                          title="Edit"
                          onClick={() => handleOpenEdit(c)}
                        >
                          <i className="bi bi-pencil" />
                        </button>
                        <button
                          type="button"
                          className="action-icon-btn cancel"
                          title="Delete"
                          onClick={() => setDeleteModalCoupon(c)}
                        >
                          <i className="bi bi-trash" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL: CREATE / EDIT COUPON
         ========================================================= */}
      {(isCreateOpen || editingCoupon) && (
        <div
          className="booking-modal-overlay"
          onClick={handleCloseModal}
        >
          <div className="booking-modal-box medium" onClick={(e) => e.stopPropagation()}>
            <div className="booking-modal-header">
              <div className="modal-header-title-box">
                <div className="modal-header-icon">
                  <i className="bi bi-percent" />
                </div>
                <div>
                  <h3>{editingCoupon ? `Edit Coupon: ${editingCoupon.code}` : "Create New Coupon & Offer"}</h3>
                  <p>Configure discount rules, booking thresholds, and package applicability</p>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-icon-btn"
                onClick={handleCloseModal}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit}>
              <div className="booking-modal-body">
                {/* 1. Coupon Code & Auto-generator */}
                <div className="form-group-item">
                  <label className="form-label-title">
                    <span>Coupon Promo Code <span className="required-dot">*</span></span>
                    <button
                      type="button"
                      className="btn-secondary-white btn-xs"
                      onClick={handleGenerateCode}
                    >
                      <i className="bi bi-magic" /> Auto Generate
                    </button>
                  </label>
                  <input
                    type="text"
                    className="form-input-field"
                    required
                    style={{ textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.05em" }}
                    placeholder="e.g. SUMMER20 or FLAT3000"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  />
                </div>

                {/* 2. Offer Title & Description */}
                <div className="form-grid-2">
                  <div className="form-group-item">
                    <label className="form-label-title">Campaign Title</label>
                    <input
                      type="text"
                      className="form-input-field"
                      placeholder="e.g. Summer Vacation Bonanza"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    />
                  </div>

                  <div className="form-group-item">
                    <label className="form-label-title">Short Description</label>
                    <input
                      type="text"
                      className="form-input-field"
                      placeholder="e.g. 20% off on all mountain trips"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                  </div>
                </div>

                {/* 3. Discount Type & Value */}
                <div className="form-grid-2">
                  <div className="form-group-item">
                    <label className="form-label-title">Discount Type</label>
                    <select
                      className="form-input-field"
                      value={formData.discountType}
                      onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                    >
                      <option value="Percentage">Percentage Discount (%)</option>
                      <option value="Fixed">Fixed Amount Discount (₹)</option>
                    </select>
                  </div>

                  <div className="form-group-item">
                    <label className="form-label-title">
                      Discount Value ({formData.discountType === "Percentage" ? "%" : "₹"}) <span className="required-dot">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      className="form-input-field"
                      value={formData.discountValue}
                      onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                    />
                  </div>
                </div>

                {/* 4. Min Booking Amount & Max Discount Cap */}
                <div className="form-grid-2">
                  <div className="form-group-item">
                    <label className="form-label-title">Minimum Booking Amount (₹)</label>
                    <input
                      type="number"
                      min="0"
                      className="form-input-field"
                      value={formData.minBookingAmount}
                      onChange={(e) => setFormData({ ...formData, minBookingAmount: e.target.value })}
                    />
                  </div>

                  <div className="form-group-item">
                    <label className="form-label-title">Maximum Discount Cap (₹)</label>
                    <input
                      type="number"
                      min="0"
                      className="form-input-field"
                      value={formData.maxDiscount}
                      onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                    />
                  </div>
                </div>

                {/* 5. Start and End Dates */}
                <div className="form-grid-2">
                  <div className="form-group-item">
                    <label className="form-label-title">Start Date</label>
                    <input
                      type="date"
                      required
                      className="form-input-field"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    />
                  </div>

                  <div className="form-group-item">
                    <label className="form-label-title">End Date</label>
                    <input
                      type="date"
                      required
                      className="form-input-field"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    />
                  </div>
                </div>

                {/* 6. Usage Limits */}
                <div className="form-grid-2">
                  <div className="form-group-item">
                    <label className="form-label-title">Total Usage Limit (Times)</label>
                    <input
                      type="number"
                      min="1"
                      className="form-input-field"
                      value={formData.usageLimit}
                      onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                    />
                  </div>

                  <div className="form-group-item">
                    <label className="form-label-title">Per User Limit</label>
                    <input
                      type="number"
                      min="1"
                      className="form-input-field"
                      value={formData.perUserLimit}
                      onChange={(e) => setFormData({ ...formData, perUserLimit: e.target.value })}
                    />
                  </div>
                </div>

                {/* 7. Applicable Packages */}
                <div className="form-group-item">
                  <label className="form-label-title">Applicable Tour Packages</label>

                  <div className="coupon-pkg-selector-box">
                    <label className="coupon-all-pkg-checkbox">
                      <input
                        type="checkbox"
                        checked={formData.allPackages}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setFormData({
                            ...formData,
                            allPackages: checked,
                            selectedPackages: checked ? ["All Packages"] : [],
                          });
                        }}
                      />
                      <span>
                        <strong>Apply to All Packages</strong> (Valid on all existing and future tours)
                      </span>
                    </label>

                    {formData.allPackages ? (
                      <div style={{ fontSize: "0.8rem", color: "#059669", display: "flex", alignItems: "center", gap: "6px", padding: "8px 12px", background: "#ecfdf5", borderRadius: "8px", border: "1px solid #a7f3d0" }}>
                        <i className="bi bi-check-circle-fill" />
                        <span>All packages selected. Uncheck the checkbox above to select specific packages from the dropdown.</span>
                      </div>
                    ) : (
                      <div style={{ marginTop: "6px" }}>
                        <label style={{ fontSize: "0.775rem", fontWeight: 700, color: "#334155", marginBottom: "5px", display: "block" }}>
                          Choose Existing Package from Dropdown:
                        </label>
                        <select
                          className="form-input-field"
                          value=""
                          onChange={handleAddPackageFromSelect}
                        >
                          <option value="" disabled>
                            -- Click to select an existing package --
                          </option>
                          {initialPackages.map((pkg) => {
                            const isAlreadySelected = (formData.selectedPackages || []).includes(pkg.name);
                            return (
                              <option
                                key={pkg.id}
                                value={pkg.name}
                                disabled={isAlreadySelected}
                              >
                                {pkg.name} ({pkg.destination} • {pkg.duration}) {isAlreadySelected ? "✓ Added" : ""}
                              </option>
                            );
                          })}
                        </select>

                        {formData.selectedPackages && formData.selectedPackages.length > 0 ? (
                          <div style={{ marginTop: "10px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.75rem", color: "#64748b", marginBottom: "6px" }}>
                              <span>Selected Packages ({formData.selectedPackages.length}):</span>
                              <button
                                type="button"
                                style={{ background: "none", border: "none", color: "#e11d48", cursor: "pointer", fontSize: "0.75rem", fontWeight: 700 }}
                                onClick={() => setFormData({ ...formData, selectedPackages: [] })}
                              >
                                Clear All
                              </button>
                            </div>
                            <div className="selected-pkg-chips-list">
                              {formData.selectedPackages.map((pkgName) => (
                                <span key={pkgName} className="selected-pkg-chip">
                                  <i className="bi bi-geo-alt-fill" />
                                  {pkgName}
                                  <button
                                    type="button"
                                    onClick={() => handleRemovePackage(pkgName)}
                                    title={`Remove ${pkgName}`}
                                  >
                                    ✕
                                  </button>
                                </span>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div style={{ fontSize: "0.75rem", color: "#e11d48", marginTop: "6px", display: "flex", alignItems: "center", gap: 5 }}>
                            <i className="bi bi-exclamation-circle-fill" />
                            <span>Please select at least one package from the dropdown, or check "Apply to All Packages".</span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* 8. Status */}
                <div className="form-group-item no-mb">
                  <label className="form-label-title">Status</label>
                  <select
                    className="form-input-field"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="Active">Active (Live for checkout)</option>
                    <option value="Inactive">Inactive (Disabled)</option>
                    <option value="Expired">Expired</option>
                  </select>
                </div>
              </div>

              <div className="booking-modal-footer">
                <button
                  type="button"
                  className="btn-secondary-white"
                  onClick={handleCloseModal}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary-red">
                  <i className="bi bi-check-lg" /> {editingCoupon ? "Save Changes" : "Create Coupon"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL: VIEW COUPON ANALYTICS
         ========================================================= */}
      {viewingAnalyticsCoupon && (
        <div className="booking-modal-overlay" onClick={() => setViewingAnalyticsCoupon(null)}>
          <div className="booking-modal-box medium" onClick={(e) => e.stopPropagation()}>
            <div className="booking-modal-header">
              <div className="modal-header-title-box">
                <div className="modal-header-icon" style={{ background: "#faf5ff", color: "#7c3aed" }}>
                  <i className="bi bi-graph-up" />
                </div>
                <div>
                  <h3>Coupon Performance: {viewingAnalyticsCoupon.code}</h3>
                  <p>{viewingAnalyticsCoupon.title}</p>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-icon-btn"
                onClick={() => setViewingAnalyticsCoupon(null)}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <div className="booking-modal-body">
              <div className="analytics-hero-banner">
                <div>
                  <span style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "#94a3b8" }}>
                    Total Discounts Given
                  </span>
                  <h2 style={{ margin: "2px 0 0 0", fontSize: "1.75rem" }}>
                    {formatCurrency(viewingAnalyticsCoupon.totalSavingsProvided || 0)}
                  </h2>
                </div>
                <div className="coupon-code-badge" style={{ background: "#ffffff" }}>
                  {viewingAnalyticsCoupon.code}
                </div>
              </div>

              <div className="analytics-stats-row">
                <div className="analytics-stat-box">
                  <div className="analytics-stat-num">{viewingAnalyticsCoupon.usedCount}</div>
                  <div className="analytics-stat-sub">Total Redemptions</div>
                </div>
                <div className="analytics-stat-box">
                  <div className="analytics-stat-num">
                    {Math.round((viewingAnalyticsCoupon.usedCount / viewingAnalyticsCoupon.usageLimit) * 100)}%
                  </div>
                  <div className="analytics-stat-sub">Quota Utilization</div>
                </div>
                <div className="analytics-stat-box">
                  <div className="analytics-stat-num">
                    {formatCurrency((viewingAnalyticsCoupon.totalSavingsProvided || 0) * 4.8)}
                  </div>
                  <div className="analytics-stat-sub">Gross Revenue Driven</div>
                </div>
              </div>

              <div className="detail-section-card">
                <div className="detail-section-header">
                  <h4><i className="bi bi-sliders" /> Promotion Parameters</h4>
                </div>
                <div className="detail-info-row">
                  <span className="detail-info-label">Discount Formula</span>
                  <span className="detail-info-val">
                    {viewingAnalyticsCoupon.discountType === "Percentage"
                      ? `${viewingAnalyticsCoupon.discountValue}% (Capped at ${formatCurrency(viewingAnalyticsCoupon.maxDiscount)})`
                      : `Flat ${formatCurrency(viewingAnalyticsCoupon.discountValue)}`}
                  </span>
                </div>
                <div className="detail-info-row">
                  <span className="detail-info-label">Min Booking Requirement</span>
                  <span className="detail-info-val">{formatCurrency(viewingAnalyticsCoupon.minBookingAmount)}</span>
                </div>
                <div className="detail-info-row">
                  <span className="detail-info-label">Applicable Destinations</span>
                  <span className="detail-info-val">{viewingAnalyticsCoupon.applicablePackages.join(", ")}</span>
                </div>
                <div className="detail-info-row">
                  <span className="detail-info-label">Campaign Window</span>
                  <span className="detail-info-val">{viewingAnalyticsCoupon.startDate} to {viewingAnalyticsCoupon.endDate}</span>
                </div>
              </div>
            </div>

            <div className="booking-modal-footer">
              <button
                type="button"
                className="btn-secondary-white"
                onClick={() => setViewingAnalyticsCoupon(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL: DELETE CONFIRMATION
         ========================================================= */}
      {deleteModalCoupon && (
        <div className="booking-modal-overlay" onClick={() => setDeleteModalCoupon(null)}>
          <div className="booking-modal-box small" onClick={(e) => e.stopPropagation()}>
            <div className="booking-modal-header">
              <div className="modal-header-title-box">
                <div className="modal-header-icon" style={{ background: "#fef2f2", color: "#dc2626" }}>
                  <i className="bi bi-exclamation-triangle" />
                </div>
                <div>
                  <h3>Delete Coupon</h3>
                  <p>{deleteModalCoupon.code}</p>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-icon-btn"
                onClick={() => setDeleteModalCoupon(null)}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <div className="booking-modal-body">
              <p style={{ margin: 0, fontSize: "0.85rem", color: "#475569" }}>
                Are you sure you want to permanently delete coupon <strong>{deleteModalCoupon.code}</strong>? Customers will no longer be able to apply this discount code during trip checkout.
              </p>
            </div>

            <div className="booking-modal-footer">
              <button
                type="button"
                className="btn-secondary-white"
                onClick={() => setDeleteModalCoupon(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary-red"
                style={{ background: "#dc2626" }}
                onClick={() => handleDeleteCoupon(deleteModalCoupon.id)}
              >
                Delete Coupon
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Action Toast */}
      {showToast && (
        <div className="floating-toast-alert">
          <i className="bi bi-check-circle-fill" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default CouponsView;
