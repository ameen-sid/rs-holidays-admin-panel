import { useState, useMemo, useEffect, useCallback } from "react";
import { packagesApi, couponsApi } from "../services/api";
import { AdminPagination } from "./AdminPagination";
import "../styles/Coupons.css";

const discountTypes = ["Percentage", "Fixed"];
const couponStatusOptions = ["All", "Active", "Inactive", "Expired"];

const formatCurrency = (val) => {
  if (val === undefined || val === null || isNaN(val)) return "₹0";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(val);
};

const toDateInput = (val) => {
  if (!val) return "";
  const d = new Date(val);
  return isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
};

const mapBackendCoupon = (c) => {
  const now = new Date();
  const isExpired = c.validUntil && new Date(c.validUntil) < now;
  const status = !c.isActive ? "Inactive" : isExpired ? "Expired" : "Active";
  const linkedPackages = Array.isArray(c.applicablePackages) ? c.applicablePackages : [];
  const applicablePackageNames = c.isApplicableToAll
    ? ["All Packages"]
    : linkedPackages.map((ap) => ap.package?.packageName || `Package #${ap.packageId}`);
  const applicablePackageIds = c.isApplicableToAll
    ? []
    : linkedPackages.map((ap) => ap.packageId);

  return {
    id: c.id,
    code: c.couponCode,
    title: c.title,
    description: c.description || "",
    discountType: c.discountType === "FIXED" ? "Fixed" : "Percentage",
    discountValue: Number(c.discountAmount ?? 0),
    maxDiscount: Number(c.maxBookingAmount ?? 0),
    minBookingAmount: Number(c.minBookingAmount ?? 0),
    applicablePackages: applicablePackageNames,
    applicablePackageIds,
    allPackages: Boolean(c.isApplicableToAll),
    startDate: toDateInput(c.validFrom),
    endDate: toDateInput(c.validUntil),
    usageLimit: Number(c.redemptionLimit ?? 0),
    usedCount: Number(c.usageLimit ?? 0),
    perUserLimit: 1,
    status,
    isActive: Boolean(c.isActive),
  };
};

const getInitialFormState = () => ({
  code: "",
  title: "",
  description: "",
  discountType: "Percentage",
  discountValue: "",
  maxDiscount: "",
  minBookingAmount: "",
  allPackages: true,
  selectedPackages: ["All Packages"],
  selectedPackageIds: [],
  startDate: "",
  endDate: "",
  usageLimit: "",
  perUserLimit: 1,
  status: "Active",
});

export function CouponsView({ currentView, setCurrentView, searchQuery: globalSearch = "" }) {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [availablePackages, setAvailablePackages] = useState([]);

  const loadCoupons = useCallback(async () => {
    setLoading(true);
    try {
      const res = await couponsApi.getAll({ limit: 100 });
      if (res?.success && Array.isArray(res.data)) {
        setCoupons(res.data.map(mapBackendCoupon));
      } else {
        setCoupons([]);
      }
    } catch (err) {
      console.error("Failed to load coupons:", err);
      setCoupons([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCoupons();
    packagesApi
      .getAll({ limit: 100 })
      .then((res) => {
        if (Array.isArray(res?.data)) setAvailablePackages(res.data);
      })
      .catch(() => setAvailablePackages([]));
  }, [loadCoupons]);

  // Filters
  const [localSearch, setLocalSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [viewMode, setViewMode] = useState("cards"); // "cards" or "table"
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Active Selections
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

  const isCreateOrEditMode = currentView === "add-coupon" || editingCoupon !== null;

  // Open Create Page
  const handleOpenCreatePage = () => {
    setEditingCoupon(null);
    setFormData(getInitialFormState());
    if (setCurrentView) setCurrentView("add-coupon");
  };

  // Open Edit Page
  const handleOpenEditPage = (coupon) => {
    setFormData({
      code: coupon.code,
      title: coupon.title,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      maxDiscount: coupon.maxDiscount,
      minBookingAmount: coupon.minBookingAmount,
      allPackages: coupon.allPackages ?? coupon.applicablePackages.includes("All Packages"),
      selectedPackages: coupon.applicablePackages,
      selectedPackageIds: coupon.applicablePackageIds || [],
      startDate: coupon.startDate,
      endDate: coupon.endDate,
      usageLimit: coupon.usageLimit,
      perUserLimit: coupon.perUserLimit || 1,
      status: coupon.status,
    });
    setEditingCoupon(coupon);
    if (setCurrentView) setCurrentView("add-coupon");
  };

  const handleBackToList = () => {
    setEditingCoupon(null);
    if (setCurrentView) setCurrentView("all-coupons");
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
    const pkgId = Number(e.target.value);
    if (!pkgId) return;
    const found = availablePackages.find((p) => p.id === pkgId);
    if (!found) return;
    const cleanNames = (formData.selectedPackages || []).filter((p) => p !== "All Packages");
    const currentIds = formData.selectedPackageIds || [];
    if (!currentIds.includes(pkgId)) {
      setFormData({
        ...formData,
        allPackages: false,
        selectedPackages: [...cleanNames, found.packageName],
        selectedPackageIds: [...currentIds, pkgId],
      });
    }
    e.target.value = "";
  };

  const handleRemovePackage = (pkgName) => {
    const found = availablePackages.find((p) => p.packageName === pkgName);
    const updatedNames = (formData.selectedPackages || []).filter((p) => p !== pkgName);
    const updatedIds = found
      ? (formData.selectedPackageIds || []).filter((id) => id !== found.id)
      : formData.selectedPackageIds || [];
    setFormData({
      ...formData,
      selectedPackages: updatedNames,
      selectedPackageIds: updatedIds,
      allPackages: updatedNames.length === 0,
    });
  };

  // Copy code to clipboard
  const handleCopyCode = (e, code) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    triggerToast(`Copied coupon code ${code} to clipboard!`);
  };

  // Toggle active/inactive via backend API
  const handleToggleStatus = async (id) => {
    const target = coupons.find((c) => c.id === id);
    if (!target) return;
    const nextIsActive = !target.isActive;
    try {
      await couponsApi.update(id, { isActive: nextIsActive });
      await loadCoupons();
      triggerToast(`Coupon ${target.code} marked as ${nextIsActive ? "Active" : "Inactive"}`);
    } catch (err) {
      alert(err?.message || "Failed to update coupon status.");
    }
  };

  // Delete coupon via backend API
  const handleDeleteCoupon = async (id) => {
    try {
      await couponsApi.delete(id);
      setDeleteModalCoupon(null);
      await loadCoupons();
      triggerToast("Coupon deleted successfully.");
    } catch (err) {
      alert(err?.message || "Failed to delete coupon.");
    }
  };

  // Save (Create or Update) via backend API
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.code.trim()) {
      alert("Please specify a coupon code");
      return;
    }
    if (!formData.startDate || !formData.endDate) {
      alert("Please specify both valid from and valid until dates");
      return;
    }

    const cleanedCode = formData.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    const payload = {
      couponCode: cleanedCode,
      title: formData.title.trim() || `${cleanedCode} Offer`,
      description: formData.description.trim(),
      discountType: formData.discountType === "Fixed" ? "FIXED" : "PERCENTAGE",
      discountAmount: Number(formData.discountValue || 0),
      minBookingAmount: Number(formData.minBookingAmount || 0),
      maxBookingAmount: Number(formData.maxDiscount || 0),
      validFrom: new Date(formData.startDate).toISOString(),
      validUntil: new Date(`${formData.endDate}T23:59:59`).toISOString(),
      redemptionLimit: Number(formData.usageLimit || 0),
      isApplicableToAll: Boolean(formData.allPackages),
      isActive: formData.status === "Active",
      packageIds: formData.allPackages ? [] : formData.selectedPackageIds || [],
    };

    setSubmitting(true);
    try {
      if (editingCoupon) {
        await couponsApi.update(editingCoupon.id, payload);
        triggerToast(`Coupon ${cleanedCode} updated successfully!`);
      } else {
        await couponsApi.create(payload);
        triggerToast(`Coupon ${cleanedCode} created successfully!`);
      }
      await loadCoupons();
      handleBackToList();
    } catch (err) {
      alert(err?.message || "Failed to save coupon.");
    } finally {
      setSubmitting(false);
    }
  };

  // Filter logic
  const effectiveSearch = (globalSearch || localSearch).trim().toLowerCase();

  const filteredCoupons = useMemo(() => {
    return coupons.filter((c) => {
      // Status
      if (statusFilter !== "All" && c.status !== statusFilter) return false;
      // Type
      if (typeFilter !== "All" && c.discountType !== typeFilter) return false;
      // Search
      if (effectiveSearch) {
        const matchesCode = c.code.toLowerCase().includes(effectiveSearch);
        const matchesTitle = c.title.toLowerCase().includes(effectiveSearch);
        const matchesDesc = c.description.toLowerCase().includes(effectiveSearch);
        return matchesCode || matchesTitle || matchesDesc;
      }
      return true;
    });
  }, [coupons, statusFilter, typeFilter, effectiveSearch]);

  // Pagination
  useEffect(() => {
    setCurrentPage(1);
  }, [localSearch, globalSearch, statusFilter, typeFilter]);

  const totalPages = Math.ceil(filteredCoupons.length / itemsPerPage) || 1;
  const paginatedCoupons = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredCoupons.slice(start, start + itemsPerPage);
  }, [filteredCoupons, currentPage, itemsPerPage]);

  // KPI Calculations
  const stats = useMemo(() => {
    const total = coupons.length;
    const active = coupons.filter((c) => c.status === "Active").length;
    const expired = coupons.filter((c) => c.status === "Expired").length;
    const totalUsed = coupons.reduce((sum, c) => sum + (c.usedCount || 0), 0);
    return { total, active, expired, totalUsed };
  }, [coupons]);

  return (
    <div className="coupons-page-container">
      {/* Toast Feedback */}
      {showToast && (
        <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 9999 }}>
          <div className="toast show align-items-center text-white bg-dark border-0 shadow-lg">
            <div className="d-flex">
              <div className="toast-body d-flex align-items-center gap-2">
                <i className="bi bi-check-circle-fill text-success fs-5"></i>
                <span>{toastMessage}</span>
              </div>
              <button
                type="button"
                className="btn-close btn-close-white me-2 m-auto"
                onClick={() => setShowToast(false)}
              ></button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          PAGE 1: DEDICATED CREATE / EDIT COUPON PAGE (NOT A MODAL)
          ========================================================= */}
      {isCreateOrEditMode ? (
        <div className="add-coupon-page-section">
          {/* Breadcrumbs & Header Banner */}
          <div className="pdf-preset-banner">
            <nav className="pkg-breadcrumb" aria-label="breadcrumb">
              <span style={{ cursor: "pointer" }} onClick={handleBackToList}>
                Coupons & Offers
              </span>
              <span>&gt;</span>
              <span className="active">
                {editingCoupon ? `Edit Coupon: ${editingCoupon.code}` : "Create New Coupon"}
              </span>
            </nav>

            <div className="pkg-header-row">
              <div>
                <h1 className="pkg-header-title">
                  {editingCoupon ? `Edit Coupon: ${editingCoupon.code}` : "Create Promotional Coupon"}
                </h1>
                <p className="pkg-header-subtitle">
                  {editingCoupon
                    ? "Update discount percentages, minimum booking amounts, or expiration rules."
                    : "Create attractive promotional vouchers, seasonal discount codes, and customer incentives."}
                </p>
              </div>
              <button type="button" className="back-to-packages-btn" onClick={handleBackToList}>
                <i className="bi bi-arrow-left" />
                <span>Back to All Coupons</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleFormSubmit}>
            <div className="row g-4 mb-4">
              {/* Left Column: Form Fields */}
              <div className="col-lg-8">
                {/* Section 1: Code & Campaign Info */}
                <div className="card border-0 shadow-sm rounded-3 mb-4">
                  <div className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2">
                    <span
                      className="badge rounded-circle bg-danger text-white d-flex align-items-center justify-content-center"
                      style={{ width: "26px", height: "26px", fontSize: "0.85rem" }}
                    >
                      1
                    </span>
                    <h5 className="fw-bold mb-0 text-dark">Coupon Code & Campaign Info</h5>
                  </div>
                  <div className="card-body p-4">
                    <div className="mb-3">
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <label className="form-label fw-bold mb-0">
                          Coupon Promo Code <span className="text-danger">*</span>
                        </label>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-secondary"
                          onClick={handleGenerateCode}
                        >
                          <i className="bi bi-magic me-1" /> Auto Generate Code
                        </button>
                      </div>
                      <input
                        type="text"
                        className="form-control form-control-lg fw-bold"
                        required
                        style={{ textTransform: "uppercase", letterSpacing: "0.05em" }}
                        placeholder="e.g. SUMMER20 or FLAT3000"
                        value={formData.code}
                        onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      />
                    </div>

                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label fw-bold">Campaign / Offer Title</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="e.g. Summer Vacation Bonanza"
                          value={formData.title}
                          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-bold">Short Description</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="e.g. 20% off on all mountain trips"
                          value={formData.description}
                          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 2: Discount & Redemption Rules */}
                <div className="card border-0 shadow-sm rounded-3 mb-4">
                  <div className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2">
                    <span
                      className="badge rounded-circle bg-danger text-white d-flex align-items-center justify-content-center"
                      style={{ width: "26px", height: "26px", fontSize: "0.85rem" }}
                    >
                      2
                    </span>
                    <h5 className="fw-bold mb-0 text-dark">Discount Rules & Caps</h5>
                  </div>
                  <div className="card-body p-4">
                    <div className="row g-3 mb-3">
                      <div className="col-md-6">
                        <label className="form-label fw-bold">Discount Type</label>
                        <select
                          className="form-select"
                          value={formData.discountType}
                          onChange={(e) => setFormData({ ...formData, discountType: e.target.value })}
                        >
                          <option value="Percentage">Percentage Discount (%)</option>
                          <option value="Fixed">Fixed Amount Discount (₹)</option>
                        </select>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-bold">
                          Discount Value ({formData.discountType === "Percentage" ? "%" : "₹"}) *
                        </label>
                        <input
                          type="number"
                          min="1"
                          required
                          className="form-control"
                          value={formData.discountValue}
                          onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label fw-bold">Minimum Booking Amount (₹)</label>
                        <input
                          type="number"
                          min="0"
                          className="form-control"
                          value={formData.minBookingAmount}
                          onChange={(e) => setFormData({ ...formData, minBookingAmount: e.target.value })}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-bold">Maximum Discount Cap (₹)</label>
                        <input
                          type="number"
                          min="0"
                          className="form-control"
                          value={formData.maxDiscount}
                          onChange={(e) => setFormData({ ...formData, maxDiscount: e.target.value })}
                        />
                        <div className="form-text text-muted">Set 0 for unlimited cap.</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 3: Schedule & Usage Limits */}
                <div className="card border-0 shadow-sm rounded-3">
                  <div className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2">
                    <span
                      className="badge rounded-circle bg-danger text-white d-flex align-items-center justify-content-center"
                      style={{ width: "26px", height: "26px", fontSize: "0.85rem" }}
                    >
                      3
                    </span>
                    <h5 className="fw-bold mb-0 text-dark">Schedule & Redemption Limits</h5>
                  </div>
                  <div className="card-body p-4">
                    <div className="row g-3 mb-3">
                      <div className="col-md-6">
                        <label className="form-label fw-bold">Valid From *</label>
                        <input
                          type="date"
                          required
                          className="form-control"
                          value={formData.startDate}
                          onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-bold">Valid Until *</label>
                        <input
                          type="date"
                          required
                          className="form-control"
                          value={formData.endDate}
                          onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label fw-bold">Total Redemption Limit</label>
                        <input
                          type="number"
                          min="1"
                          required
                          className="form-control"
                          value={formData.usageLimit}
                          onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-bold">Usage Limit Per User</label>
                        <input
                          type="number"
                          min="1"
                          required
                          className="form-control"
                          value={formData.perUserLimit}
                          onChange={(e) => setFormData({ ...formData, perUserLimit: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Live Voucher Preview & Target Packages */}
              <div className="col-lg-4">
                {/* Live Coupon Voucher Preview */}
                <div className="card border-0 shadow-sm rounded-3 mb-4">
                  <div className="card-header bg-white py-3 border-bottom">
                    <h6 className="fw-bold mb-0 text-dark">
                      <i className="bi bi-eye-fill text-danger me-2" />
                      Live Coupon Card Preview
                    </h6>
                  </div>
                  <div className="card-body p-4">
                    <div
                      className="p-4 rounded-3 text-white shadow-sm position-relative overflow-hidden"
                      style={{
                        background: "linear-gradient(135deg, #e11d48 0%, #9f1239 100%)",
                      }}
                    >
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="badge bg-white text-danger fw-bold" style={{ fontSize: "0.75rem" }}>
                          RS HOLIDAYS VOUCHER
                        </span>
                        <span className="badge bg-dark text-white">{formData.status}</span>
                      </div>
                      <h2 className="fw-extrabold mb-1">
                        {formData.discountType === "Percentage"
                          ? `${formData.discountValue || 0}% OFF`
                          : `₹${formData.discountValue || 0} OFF`}
                      </h2>
                      <div className="fw-semibold mb-3">{formData.title || "Special Promotional Offer"}</div>
                      <div
                        className="bg-white text-dark py-2 px-3 rounded-2 fw-bold text-center border-dashed"
                        style={{ letterSpacing: "0.1em", fontSize: "1.1rem" }}
                      >
                        {formData.code || "COUPONCODE"}
                      </div>
                      <div className="small text-white-50 mt-3 d-flex justify-content-between">
                        <span>Min: ₹{Number(formData.minBookingAmount || 0).toLocaleString()}</span>
                        <span>Till: {formData.endDate}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 4: Target Packages & Status */}
                <div className="card border-0 shadow-sm rounded-3">
                  <div className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2">
                    <span
                      className="badge rounded-circle bg-danger text-white d-flex align-items-center justify-content-center"
                      style={{ width: "26px", height: "26px", fontSize: "0.85rem" }}
                    >
                      4
                    </span>
                    <h6 className="fw-bold mb-0 text-dark">Applicability & Status</h6>
                  </div>
                  <div className="card-body p-4">
                    <div className="form-check form-switch mb-3">
                      <input
                        className="form-check-input"
                        type="checkbox"
                        id="allPackagesSwitch"
                        checked={formData.allPackages}
                        onChange={(e) => {
                          const val = e.target.checked;
                          setFormData({
                            ...formData,
                            allPackages: val,
                            selectedPackages: val ? ["All Packages"] : [],
                            selectedPackageIds: [],
                          });
                        }}
                      />
                      <label className="form-check-label fw-semibold" htmlFor="allPackagesSwitch">
                        Apply to All Holiday Packages
                      </label>
                    </div>

                    {!formData.allPackages && (
                      <div className="mb-3">
                        <label className="form-label fw-bold small">Choose Specific Packages</label>
                        <select className="form-select form-select-sm mb-2" onChange={handleAddPackageFromSelect}>
                          <option value="">+ Add Package to Coupon</option>
                          {availablePackages.map((pkg) => (
                            <option key={pkg.id} value={pkg.id}>
                              {pkg.packageName}
                            </option>
                          ))}
                        </select>
                        <div className="d-flex flex-wrap gap-1">
                          {formData.selectedPackages.map((pkgName) => (
                            <span key={pkgName} className="badge bg-light text-dark border p-1">
                              {pkgName}
                              <button
                                type="button"
                                className="btn-close btn-close-sm ms-1"
                                style={{ fontSize: "0.6rem" }}
                                onClick={() => handleRemovePackage(pkgName)}
                              />
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mb-3">
                      <label className="form-label fw-bold">Coupon Campaign Status</label>
                      <select
                        className="form-select"
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      >
                        <option value="Active">Active (Redeemable)</option>
                        <option value="Inactive">Inactive (Disabled)</option>
                        <option value="Expired">Expired</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons Footer */}
            <div className="d-flex justify-content-end gap-3 p-3 bg-white border rounded-3 shadow-sm">
              <button type="button" className="btn btn-secondary px-4" onClick={handleBackToList}>
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="btn-rs-gradient"
                style={{ backgroundColor: "#e11d48", borderColor: "#e11d48" }}
              >
                {submitting
                  ? "Saving..."
                  : editingCoupon
                    ? "Save Coupon Changes"
                    : "Create Promotional Coupon"}
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* =========================================================
            PAGE 2: COUPONS LIST VIEW
            ========================================================= */
        <>
          {/* Header */}
          <div className="coupons-header-row">
            <div>
              <h1 className="coupons-page-title">
                Promotional Coupons & Discounts
                <span className="coupons-count-badge">{coupons.length} Campaigns</span>
              </h1>
              <p className="coupons-page-subtitle">
                Create promotional discount vouchers, set minimum spending requirements, and track redemptions.
              </p>
            </div>
            <button
              type="button"
              className="btn-create-coupon"
              onClick={handleOpenCreatePage}
            >
              <i className="bi bi-plus-lg" />
              <span>Create Coupon</span>
            </button>
          </div>

          {/* KPI Stats */}
          <div className="coupons-stats-grid">
            <div className="coupon-stat-card">
              <div className="stat-icon-circle" style={{ background: "#eff6ff", color: "#2563eb" }}>
                <i className="bi bi-tag-fill" />
              </div>
              <div className="stat-card-content">
                <span className="stat-card-title">Total Coupons</span>
                <span className="stat-card-val">{stats.total}</span>
                <span className="stat-card-badge positive">All promotions</span>
              </div>
            </div>

            <div className="coupon-stat-card">
              <div className="stat-icon-circle" style={{ background: "#ecfdf5", color: "#059669" }}>
                <i className="bi bi-check-circle-fill" />
              </div>
              <div className="stat-card-content">
                <span className="stat-card-title">Active Offers</span>
                <span className="stat-card-val">{stats.active}</span>
                <span className="stat-card-badge positive">Live & redeemable</span>
              </div>
            </div>

            <div className="coupon-stat-card">
              <div className="stat-icon-circle" style={{ background: "#faf5ff", color: "#7c3aed" }}>
                <i className="bi bi-people-fill" />
              </div>
              <div className="stat-card-content">
                <span className="stat-card-title">Total Redemptions</span>
                <span className="stat-card-val">{stats.totalUsed}</span>
                <span className="stat-card-badge positive">Times claimed</span>
              </div>
            </div>

            <div className="coupon-stat-card">
              <div className="stat-icon-circle" style={{ background: "#fff1f2", color: "#e11d48" }}>
                <i className="bi bi-clock-history" />
              </div>
              <div className="stat-card-content">
                <span className="stat-card-title">Expired Offers</span>
                <span className="stat-card-val">{stats.expired}</span>
                <span className="stat-card-badge alert">Campaigns ended</span>
              </div>
            </div>
          </div>

          {/* Toolbar */}
          <div className="coupons-toolbar-bar">
            <div className="coupons-search-box">
              <i className="bi bi-search search-icon" />
              <input
                type="text"
                placeholder="Search by code, title, or discount..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                className="coupons-search-input"
              />
              {localSearch && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => setLocalSearch("")}
                >
                  <i className="bi bi-x-lg" />
                </button>
              )}
            </div>

            <div className="coupons-filter-group">
              <select
                className="filter-dropdown-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="All">All Status</option>
                {couponStatusOptions
                  .filter((opt) => opt !== "All")
                  .map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
              </select>

              <select
                className="filter-dropdown-select"
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="All">All Discount Types</option>
                {discountTypes.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>

              <div className="view-toggle-btn-group">
                <button
                  type="button"
                  className={`view-toggle-btn ${viewMode === "cards" ? "active" : ""}`}
                  onClick={() => setViewMode("cards")}
                >
                  <i className="bi bi-grid-fill" />
                </button>
                <button
                  type="button"
                  className={`view-toggle-btn ${viewMode === "table" ? "active" : ""}`}
                  onClick={() => setViewMode("table")}
                >
                  <i className="bi bi-list-ul" />
                </button>
              </div>
            </div>
          </div>

          {/* Cards or Table */}
          {loading ? (
            <div className="text-center py-5 text-muted">
              <div className="spinner-border spinner-border-sm text-danger me-2" role="status" />
              Loading coupons...
            </div>
          ) : filteredCoupons.length === 0 ? (
            <div className="coupons-empty-state">
              <div className="coupons-empty-icon">
                <i className="bi bi-ticket-perforated" />
              </div>
              <h4>No coupons found</h4>
              <p>
                {coupons.length === 0
                  ? "Create your first promotional coupon or discount voucher to boost bookings."
                  : "No coupons match your current search or filter criteria."}
              </p>
              {coupons.length === 0 && (
                <button
                  type="button"
                  className="btn-create-coupon"
                  onClick={handleOpenCreatePage}
                >
                  <i className="bi bi-plus-lg" />
                  <span>Create First Coupon</span>
                </button>
              )}
            </div>
          ) : viewMode === "cards" ? (
            <>
              <div className="coupons-cards-grid">
                {paginatedCoupons.map((coupon) => {
                const usagePercent =
                  coupon.usageLimit > 0 ? Math.round((coupon.usedCount / coupon.usageLimit) * 100) : 0;
                return (
                  <div key={coupon.id} className="coupon-ticket-card">
                    <div className="coupon-ticket-header">
                      <div>
                        <span className="coupon-code-badge">
                          {coupon.code}
                          <button
                            type="button"
                            className="copy-id-btn"
                            onClick={(e) => handleCopyCode(e, coupon.code)}
                          >
                            <i className="bi bi-copy" />
                          </button>
                        </span>
                        <div className="coupon-ticket-title">{coupon.title}</div>
                      </div>
                      <span className={`coupon-status-tag ${coupon.status.toLowerCase()}`}>
                        {coupon.status}
                      </span>
                    </div>

                    <div className="coupon-ticket-body">
                      <div className="coupon-discount-headline">
                        {coupon.discountType === "Percentage"
                          ? `${coupon.discountValue}% OFF`
                          : `${formatCurrency(coupon.discountValue)} FLAT OFF`}
                      </div>
                      <p className="coupon-desc-text">{coupon.description}</p>

                      <div className="coupon-rules-list">
                        <div className="coupon-rule-item">
                          <span className="coupon-rule-label">Min. Booking:</span>
                          <span className="coupon-rule-val">{formatCurrency(coupon.minBookingAmount)}</span>
                        </div>
                        {coupon.discountType === "Percentage" && (
                          <div className="coupon-rule-item">
                            <span className="coupon-rule-label">Max. Discount:</span>
                            <span className="coupon-rule-val">{formatCurrency(coupon.maxDiscount)}</span>
                          </div>
                        )}
                        <div className="coupon-rule-item">
                          <span className="coupon-rule-label">Applicable:</span>
                          <span className="coupon-rule-val">{coupon.applicablePackages.join(", ")}</span>
                        </div>
                      </div>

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

                    <div className="coupon-card-footer">
                      <div className="validity-text">
                        <i className="bi bi-calendar-range" style={{ color: "#e11d48" }} />
                        <span>Valid till {coupon.endDate}</span>
                      </div>

                      <div className="coupon-card-actions">
                        <label className="switch-toggle-label" title="Toggle active status">
                          <input
                            type="checkbox"
                            checked={coupon.status === "Active"}
                            onChange={() => handleToggleStatus(coupon.id)}
                          />
                          <span className="switch-slider" />
                        </label>

                        <button
                          type="button"
                          className="action-icon-btn view"
                          title="View Analytics"
                          onClick={() => setViewingAnalyticsCoupon(coupon)}
                        >
                          <i className="bi bi-graph-up" />
                        </button>

                        <button
                          type="button"
                          className="action-icon-btn"
                          title="Edit Coupon Page"
                          onClick={() => handleOpenEditPage(coupon)}
                        >
                          <i className="bi bi-pencil" />
                        </button>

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
              })}
              </div>
              <div className="mt-3 border rounded-3 overflow-hidden shadow-sm">
                <AdminPagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={filteredCoupons.length}
                  itemsPerPage={itemsPerPage}
                  itemLabel="coupons"
                  onPageChange={setCurrentPage}
                />
              </div>
            </>
          ) : (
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
                      <th>Usage</th>
                      <th>Validity</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right", paddingRight: "1.25rem" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedCoupons.map((c) => (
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
                          <strong style={{ color: "#0f172a" }}>{c.title}</strong>
                          <div style={{ fontSize: "0.72rem", color: "#64748b" }}>{c.description}</div>
                        </td>
                        <td>{c.discountType}</td>
                        <td>
                          <strong>
                            {c.discountType === "Percentage"
                              ? `${c.discountValue}%`
                              : formatCurrency(c.discountValue)}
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
                          <span className="badge bg-light text-dark border">
                            {c.usedCount} / {c.usageLimit}
                          </span>
                        </td>
                        <td>{c.endDate}</td>
                        <td>
                          <span className={`coupon-status-tag ${c.status.toLowerCase()}`}>{c.status}</span>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <div className="d-flex justify-content-end gap-1">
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
                              title="Edit Coupon Page"
                              onClick={() => handleOpenEditPage(c)}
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
              <AdminPagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={filteredCoupons.length}
                itemsPerPage={itemsPerPage}
                itemLabel="coupons"
                onPageChange={setCurrentPage}
              />
            </div>
          )}
        </>
      )}

      {/* Analytics Modal */}
      {viewingAnalyticsCoupon && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg p-3">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold">Coupon Analytics — {viewingAnalyticsCoupon.code}</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setViewingAnalyticsCoupon(null)}
                />
              </div>
              <div className="modal-body">
                <div className="p-3 bg-light rounded mb-3">
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Total Claimed:</span>
                    <strong>{viewingAnalyticsCoupon.usedCount} times</strong>
                  </div>
                  <div className="d-flex justify-content-between mb-2">
                    <span className="text-muted">Campaign Limit:</span>
                    <strong>{viewingAnalyticsCoupon.usageLimit} redemptions</strong>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Validity Period:</span>
                    <strong>
                      {viewingAnalyticsCoupon.startDate} to {viewingAnalyticsCoupon.endDate}
                    </strong>
                  </div>
                </div>
                <div className="text-muted small">
                  Target Packages: {viewingAnalyticsCoupon.applicablePackages.join(", ")}
                </div>
              </div>
              <div className="modal-footer border-0 pt-0">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setViewingAnalyticsCoupon(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteModalCoupon && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-sm modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg text-center p-3">
              <div className="modal-body">
                <i className="bi bi-exclamation-triangle-fill text-danger fs-1 mb-2 d-block" />
                <h5 className="fw-bold">Delete Coupon?</h5>
                <p className="text-muted small mb-3">
                  Are you sure you want to delete coupon <strong>{deleteModalCoupon.code}</strong>?
                </p>
                <div className="d-flex justify-content-center gap-2">
                  <button
                    className="btn btn-sm btn-light border"
                    onClick={() => setDeleteModalCoupon(null)}
                  >
                    Cancel
                  </button>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDeleteCoupon(deleteModalCoupon.id)}
                  >
                    Yes, Delete
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CouponsView;
