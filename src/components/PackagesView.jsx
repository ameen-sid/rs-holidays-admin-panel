import { useState, useEffect, useCallback } from "react";
import { packagesApi, uploadApi } from "../services/api";
import "../styles/Packages.css";

function parsePackageImages(rawImages) {
  if (Array.isArray(rawImages)) return rawImages.filter(Boolean);
  if (typeof rawImages === "string" && rawImages.trim()) {
    try {
      const parsed = JSON.parse(rawImages);
      return Array.isArray(parsed) ? parsed.filter(Boolean) : [];
    } catch {
      return rawImages.startsWith("http") || rawImages.startsWith("/") ? [rawImages] : [];
    }
  }
  return [];
}

function backendToAdminPackage(b) {
  let itineraryList = [];
  try {
    const raw = b.itenaries || b.itenary || "[]";
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) itineraryList = parsed;
    else if (raw) itineraryList = [{ day: "Day 1", title: `${b.fromPlace} to ${b.toPlace}`, details: raw }];
  } catch {
    itineraryList = [{ day: "Day 1", title: `${b.fromPlace} to ${b.toPlace}`, details: b.itenaries || b.itenary || "" }];
  }

  let inclusionsList = [];
  try {
    const parsed = JSON.parse(b.inclusions);
    if (Array.isArray(parsed)) inclusionsList = parsed;
    else inclusionsList = b.inclusions ? b.inclusions.split(",").map((s) => s.trim()) : [];
  } catch {
    inclusionsList = b.inclusions ? b.inclusions.split(",").map((s) => s.trim()) : [];
  }

  let exclusionsList = [];
  try {
    const parsed = JSON.parse(b.exclusions);
    if (Array.isArray(parsed)) exclusionsList = parsed;
    else exclusionsList = b.exclusions ? b.exclusions.split(",").map((s) => s.trim()) : [];
  } catch {
    exclusionsList = b.exclusions ? b.exclusions.split(",").map((s) => s.trim()) : [];
  }

  return {
    id: b.id,
    name: b.packageName,
    fromPlace: b.fromPlace,
    toPlace: b.toPlace,
    destination: b.toPlace || b.state || "India",
    state: b.state || "India",
    country: b.country || "India",
    packageType: b.isLuxury ? "Luxury Package" : b.isRomantic ? "Romantic Escape" : b.isDevine ? "Divine Pathway" : b.isHeritage ? "India Heritage" : "Domestic Escape",
    totalDays: b.totalDays || 5,
    totalNights: b.totalNights || 4,
    duration: `${b.totalDays} Days / ${b.totalNights} Nights`,
    price: b.prices ?? b.price ?? 0,
    originalPrice: 0,
    shortDescription: b.overview || b.packageDescription || "",
    description: b.overview || b.packageDescription || "",
    itinerary: itineraryList,
    inclusions: inclusionsList,
    exclusions: exclusionsList,
    images: parsePackageImages(b.images),
    status: b.isActive ? "Active" : "Draft",
    featured: Boolean(b.isLuxury || b.isLastMinute),
    isLuxury: Boolean(b.isLuxury),
    isDomestic: Boolean(b.isDomestic),
    isDevine: Boolean(b.isDevine),
    isRomantic: Boolean(b.isRomantic),
    isHeritage: Boolean(b.isHeritage),
    isLastMinute: Boolean(b.isLastMinute),
    activities: b.activities || "",
    importantDetails: b.importantDetails || "",
    tags: [b.toPlace, `${b.totalDays} Days`].filter(Boolean),
    raw: b,
  };
}

export function PackagesView({ currentView, setCurrentView, searchQuery }) {
  // Real backend packages list - NO DUMMY DATA
  const [packagesList, setPackagesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const pageSize = 8;

  // Form State
  const emptyForm = {
    id: "",
    name: "",
    fromPlace: "",
    toPlace: "",
    state: "",
    country: "",
    destination: "",
    packageType: "Domestic Escapes",
    totalDays: "",
    totalNights: "",
    duration: "",
    price: "",
    originalPrice: "",
    shortDescription: "",
    description: "",
    activities: "",
    itinerary: [],
    inclusions: [],
    exclusions: [],
    images: [],
    status: "Active",
    featured: false,
    isLuxury: false,
    isDomestic: true,
    isDevine: false,
    isRomantic: false,
    isHeritage: false,
    isLastMinute: false,
    tags: [],
    importantDetails: "",
  };

  const [formData, setFormData] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3500);
  };

  // Load packages directly from Backend API
  const loadPackages = useCallback(async () => {
    setLoading(true);
    try {
      const res = await packagesApi.getAll({
        page: currentPage,
        limit: pageSize,
        search: searchQuery || undefined,
      });

      if (res.success && Array.isArray(res.data)) {
        setPackagesList(res.data.map(backendToAdminPackage));
        if (res.pagination) {
          setTotalCount(res.pagination.total);
          setTotalPages(res.pagination.totalPages);
        } else {
          setTotalCount(res.data.length);
          setTotalPages(1);
        }
      } else {
        setPackagesList([]);
        setTotalCount(0);
        setTotalPages(1);
      }
    } catch (err) {
      console.error("Backend packages error:", err);
      setPackagesList([]);
      setTotalCount(0);
      setTotalPages(1);
    } finally {
      setLoading(false);
    }
  }, [currentPage, searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  useEffect(() => {
    loadPackages();
  }, [loadPackages]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  // Itinerary handlers
  const handleDayChange = (index, field, value) => {
    const updated = [...formData.itinerary];
    updated[index][field] = value;
    setFormData((prev) => ({ ...prev, itinerary: updated }));
  };

  const handleAddDay = () => {
    const nextNum = formData.itinerary.length + 1;
    setFormData((prev) => ({
      ...prev,
      itinerary: [...prev.itinerary, { day: `Day ${nextNum}`, title: "", details: "" }],
    }));
  };

  const handleRemoveDay = (index) => {
    setFormData((prev) => ({
      ...prev,
      itinerary: prev.itinerary.filter((_, i) => i !== index),
    }));
  };

  // Inclusions handlers
  const handleInclusionChange = (index, value) => {
    const updated = [...formData.inclusions];
    updated[index] = value;
    setFormData((prev) => ({ ...prev, inclusions: updated }));
  };

  const handleAddInclusion = () => {
    setFormData((prev) => ({ ...prev, inclusions: [...prev.inclusions, ""] }));
  };

  const handleRemoveInclusion = (index) => {
    setFormData((prev) => ({
      ...prev,
      inclusions: prev.inclusions.filter((_, i) => i !== index),
    }));
  };

  // Exclusions handlers
  const handleExclusionChange = (index, value) => {
    const updated = [...formData.exclusions];
    updated[index] = value;
    setFormData((prev) => ({ ...prev, exclusions: updated }));
  };

  const handleAddExclusion = () => {
    setFormData((prev) => ({ ...prev, exclusions: [...prev.exclusions, ""] }));
  };

  const handleRemoveExclusion = (index) => {
    setFormData((prev) => ({
      ...prev,
      exclusions: prev.exclusions.filter((_, i) => i !== index),
    }));
  };

  // Package Image Upload (real backend /api/upload/multiple)
  const [uploadingImages, setUploadingImages] = useState(false);

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadingImages(true);
    try {
      const res = await uploadApi.uploadMultiple(files);
      const uploadedUrls = Array.isArray(res?.urls) ? res.urls : res?.url ? [res.url] : [];
      if (uploadedUrls.length > 0) {
        setFormData((prev) => ({
          ...prev,
          images: [...(prev.images || []), ...uploadedUrls],
        }));
        triggerToast(`${uploadedUrls.length} package image(s) uploaded.`);
      }
    } catch (err) {
      alert(err.message || "Failed to upload package images.");
    } finally {
      setUploadingImages(false);
      e.target.value = "";
    }
  };

  const handleRemoveImage = (index) => {
    setFormData((prev) => ({
      ...prev,
      images: (prev.images || []).filter((_, i) => i !== index),
    }));
  };

  // CRUD: Save Package to Backend
  const handleSavePackage = async (e) => {
    e.preventDefault();
    const errors = {};
    if (!formData.name.trim()) errors.name = "Package Name is required";
    if (!formData.destination) errors.destination = "Destination is required";
    if (!formData.price) errors.price = "Price is required";

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      alert("Please fill all required fields marked with *");
      return;
    }

    setSubmitting(true);

    const payload = {
      packageName: formData.name.trim(),
      state: formData.state || formData.destination || "",
      country: formData.country || "",
      fromPlace: formData.fromPlace || "",
      toPlace: formData.toPlace || formData.destination || "",
      totalDays: Number(formData.totalDays) || 1,
      totalNights: Number(formData.totalNights) || 0,
      activities: formData.activities || "",
      ratings: 0,
      prices: Number(formData.price || 0),
      overview: formData.description || formData.shortDescription || "",
      itenaries: JSON.stringify(formData.itinerary || []),
      inclusions: JSON.stringify(formData.inclusions || []),
      exclusions: JSON.stringify(formData.exclusions || []),
      importantDetails: formData.importantDetails || "",
      isLuxury: Boolean(formData.isLuxury || formData.featured),
      isDomestic: Boolean(formData.isDomestic),
      isDevine: Boolean(formData.isDevine),
      isRomantic: Boolean(formData.isRomantic),
      isHeritage: Boolean(formData.isHeritage),
      images: Array.isArray(formData.images) ? formData.images.filter(Boolean) : [],
      isActive: formData.status !== "Draft",
    };

    try {
      if (formData.id && typeof formData.id === "number") {
        await packagesApi.update(formData.id, payload);
        triggerToast(`Package "${formData.name}" updated successfully!`);
      } else {
        await packagesApi.create(payload);
        triggerToast(`Package "${formData.name}" created successfully!`);
      }
      setCurrentView("all-packages");
      await loadPackages();
    } catch (err) {
      alert(err.message || "Failed to save package.");
    } finally {
      setSubmitting(false);
    }
  };

  // CRUD: Edit Package
  const handleEditPackage = (pkg) => {
    setFormData({
      id: pkg.id,
      name: pkg.name,
      fromPlace: pkg.raw?.fromPlace || "",
      toPlace: pkg.raw?.toPlace || pkg.destination || "",
      state: pkg.raw?.state || pkg.destination || "",
      country: pkg.raw?.country || "",
      destination: pkg.destination,
      packageType: pkg.packageType,
      totalDays: pkg.totalDays,
      totalNights: pkg.totalNights,
      duration: pkg.duration,
      price: pkg.price,
      originalPrice: pkg.originalPrice,
      shortDescription: pkg.shortDescription,
      description: pkg.description,
      activities: pkg.raw?.activities || "",
      itinerary: pkg.itinerary ? [...pkg.itinerary] : [],
      inclusions: pkg.inclusions ? [...pkg.inclusions] : [],
      exclusions: pkg.exclusions ? [...pkg.exclusions] : [],
      images: pkg.images ? [...pkg.images] : [],
      tags: pkg.tags ? [...pkg.tags] : [],
      status: pkg.status,
      featured: pkg.featured,
      isLuxury: pkg.isLuxury,
      isDomestic: pkg.isDomestic,
      isDevine: pkg.isDevine,
      isRomantic: pkg.isRomantic,
      isHeritage: pkg.isHeritage,
      isLastMinute: pkg.isLastMinute,
      importantDetails: pkg.raw?.importantDetails || "",
    });
    setCurrentView("add-package");
  };

  // CRUD: Delete Package from Backend
  const handleDeletePackage = async (id, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete "${name}"?`)) {
      return;
    }
    try {
      await packagesApi.delete(id);
      triggerToast(`Package "${name}" deleted successfully.`);
      await loadPackages();
    } catch (err) {
      alert(err.message || "Failed to delete package.");
    }
  };

  return (
    <div className="packages-page-container">
      {/* Toast Notification */}
      {showToast && (
        <div className="save-toast-notification">
          <i className="bi bi-check-circle-fill" style={{ color: "#22c55e", fontSize: "1.2rem" }} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Render Add Package or All Packages */}
      {currentView === "add-package" ? (
        <>
          <div className="pdf-preset-banner">
            <nav className="pkg-breadcrumb" aria-label="breadcrumb">
              <span style={{ cursor: "pointer" }} onClick={() => setCurrentView("all-packages")}>
                Packages
              </span>
              <span>&gt;</span>
              <span className="active">{formData.id ? "Edit Package" : "Add Package"}</span>
            </nav>

            <div className="pkg-header-row">
              <div>
                <h1 className="pkg-header-title">{formData.id ? "Edit Package" : "Add New Package"}</h1>
                <p className="pkg-header-subtitle">
                  {formData.id
                    ? `Update tour package #${formData.id} details.`
                    : "Create a new holiday package."}
                </p>
              </div>
              <button
                type="button"
                className="back-to-packages-btn"
                onClick={() => setCurrentView("all-packages")}
              >
                <i className="bi bi-arrow-left" />
                <span>Back to Packages</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSavePackage}>
            <div className="pkg-form-layout">
              {/* LEFT COLUMN: Main Details */}
              <div className="pkg-left-col">
                <div className="pkg-card">
                  <div className="pkg-card-header">
                    <div className="section-number-badge">1</div>
                    <div>
                      <h3>Basic Information</h3>
                      <p>Enter the main details of the travel package.</p>
                    </div>
                  </div>

                  <div className="form-row-2col">
                    <div className="field-group no-mb">
                      <label className="field-label" htmlFor="name">
                        Package Name <span className="required-star">*</span>
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="e.g. Kashmir Paradise Special"
                        className="pkg-input"
                        required
                      />
                      {formErrors.name && (
                        <span style={{ color: "#ef4444", fontSize: "0.75rem" }}>{formErrors.name}</span>
                      )}
                    </div>

                    <div className="field-group no-mb">
                      <label className="field-label" htmlFor="destination">
                        Destination City / Region <span className="required-star">*</span>
                      </label>
                      <input
                        type="text"
                        id="destination"
                        name="destination"
                        value={formData.destination}
                        onChange={(e) => {
                          handleInputChange(e);
                          setFormData((p) => ({ ...p, toPlace: e.target.value, state: e.target.value }));
                        }}
                        placeholder="e.g. Srinagar, Manali, Bali"
                        className="pkg-input"
                        required
                      />
                    </div>
                  </div>

                  <div className="form-row-2col" style={{ marginTop: "1rem" }}>
                    <div className="field-group no-mb">
                      <label className="field-label" htmlFor="fromPlace">
                        Departure City (From Place)
                      </label>
                      <input
                        type="text"
                        id="fromPlace"
                        name="fromPlace"
                        value={formData.fromPlace}
                        onChange={handleInputChange}
                        placeholder="e.g. Delhi, Mumbai"
                        className="pkg-input"
                      />
                    </div>

                    <div className="field-group no-mb">
                      <label className="field-label" htmlFor="country">
                        Country
                      </label>
                      <input
                        type="text"
                        id="country"
                        name="country"
                        value={formData.country}
                        onChange={handleInputChange}
                        placeholder="e.g. India, Indonesia"
                        className="pkg-input"
                      />
                    </div>
                  </div>

                  <div className="form-row-2col" style={{ marginTop: "1rem" }}>
                    <div className="field-group no-mb">
                      <label className="field-label">Total Days</label>
                      <input
                        type="number"
                        min="1"
                        name="totalDays"
                        value={formData.totalDays}
                        onChange={(e) => {
                          const d = Number(e.target.value);
                          setFormData((p) => ({
                            ...p,
                            totalDays: d,
                            duration: `${d} Days / ${p.totalNights} Nights`,
                          }));
                        }}
                        className="pkg-input"
                      />
                    </div>

                    <div className="field-group no-mb">
                      <label className="field-label">Total Nights</label>
                      <input
                        type="number"
                        min="0"
                        name="totalNights"
                        value={formData.totalNights}
                        onChange={(e) => {
                          const n = Number(e.target.value);
                          setFormData((p) => ({
                            ...p,
                            totalNights: n,
                            duration: `${p.totalDays} Days / ${n} Nights`,
                          }));
                        }}
                        className="pkg-input"
                      />
                    </div>
                  </div>

                  <div className="field-group" style={{ marginTop: "1rem" }}>
                    <label className="field-label">Overview / Description</label>
                    <textarea
                      rows={3}
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Highlight what makes this package special..."
                      className="pkg-input"
                    />
                  </div>

                  <div className="field-group">
                    <label className="field-label">Key Activities</label>
                    <input
                      type="text"
                      name="activities"
                      value={formData.activities}
                      onChange={handleInputChange}
                      placeholder="e.g. Shikara ride, Gondola cable car, Trekking"
                      className="pkg-input"
                    />
                  </div>

                  <div className="field-group">
                    <label className="field-label">Important Details</label>
                    <textarea
                      rows={2}
                      name="importantDetails"
                      value={formData.importantDetails}
                      onChange={handleInputChange}
                      placeholder="e.g. Carry valid ID proof, check-in timings, permit requirements..."
                      className="pkg-input"
                    />
                  </div>
                </div>

                {/* Itinerary */}
                <div className="pkg-card">
                  <div className="pkg-card-header" style={{ justifyContent: "space-between" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div className="section-number-badge">2</div>
                      <div>
                        <h3>Day-wise Itinerary</h3>
                        <p>Provide day-by-day plan for the trip.</p>
                      </div>
                    </div>
                    <button type="button" className="btn-add-item" onClick={handleAddDay}>
                      + Add Day
                    </button>
                  </div>

                  <div className="itinerary-list">
                    {formData.itinerary.map((dayItem, idx) => (
                      <div key={idx} className="itinerary-day-box p-3 border rounded-3 mb-2 bg-light">
                        <div className="d-flex justify-content-between align-items-center mb-2">
                          <strong className="text-danger">{dayItem.day}</strong>
                          {formData.itinerary.length > 1 && (
                            <button
                              type="button"
                              className="btn-remove-item"
                              onClick={() => handleRemoveDay(idx)}
                            >
                              <i className="bi bi-x-lg" />
                            </button>
                          )}
                        </div>
                        <input
                          type="text"
                          placeholder="Day Title (e.g. Arrival in Srinagar)"
                          className="pkg-input mb-2"
                          value={dayItem.title}
                          onChange={(e) => handleDayChange(idx, "title", e.target.value)}
                        />
                        <textarea
                          rows={2}
                          placeholder="Details of the day's plan..."
                          className="pkg-input"
                          value={dayItem.details}
                          onChange={(e) => handleDayChange(idx, "details", e.target.value)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: Pricing & Features */}
              <div className="pkg-right-col">
                <div className="pkg-card mb-3">
                  <div className="pkg-card-header">
                    <div className="section-number-badge">
                      <i className="bi bi-images" />
                    </div>
                    <div>
                      <h3>Package Images</h3>
                      <p>Upload real tour photos (JPEG, PNG, WebP).</p>
                    </div>
                  </div>
                  <div className="field-group">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      multiple
                      className="form-control form-control-sm"
                      disabled={uploadingImages}
                      onChange={handleImageUpload}
                    />
                    {uploadingImages && (
                      <small className="text-primary d-block mt-1">Uploading images...</small>
                    )}
                    {Array.isArray(formData.images) && formData.images.length > 0 && (
                      <div className="d-flex flex-wrap gap-2 mt-2">
                        {formData.images.map((imgUrl, idx) => (
                          <div key={idx} className="position-relative" style={{ width: 72, height: 54 }}>
                            <img
                              src={imgUrl}
                              alt={`Package ${idx + 1}`}
                              className="w-100 h-100 rounded border"
                              style={{ objectFit: "cover" }}
                            />
                            <button
                              type="button"
                              className="btn btn-danger btn-sm p-0 position-absolute top-0 end-0"
                              style={{ width: 18, height: 18, lineHeight: 1, fontSize: 10 }}
                              onClick={() => handleRemoveImage(idx)}
                              title="Remove image"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="pkg-card">
                  <div className="pkg-card-header">
                    <div className="section-number-badge">3</div>
                    <div>
                      <h3>Pricing & Availability</h3>
                      <p>Set price and category attributes.</p>
                    </div>
                  </div>

                  <div className="field-group">
                    <label className="field-label">Package Price (₹) *</label>
                    <input
                      type="number"
                      required
                      min="0"
                      name="price"
                      value={formData.price}
                      onChange={handleInputChange}
                      className="pkg-input"
                    />
                  </div>

                  {/* Feature Checkboxes */}
                  <div className="field-group">
                    <label className="field-label">Category Badges</label>
                    <div className="d-flex flex-column gap-2 p-3 bg-light rounded-3">
                      <label className="d-flex align-items-center gap-2 small fw-semibold">
                        <input
                          type="checkbox"
                          name="isLuxury"
                          checked={formData.isLuxury}
                          onChange={handleInputChange}
                        />
                        <span><i className="bi bi-gem text-warning me-1" /> Luxury Package</span>
                      </label>
                      <label className="d-flex align-items-center gap-2 small fw-semibold">
                        <input
                          type="checkbox"
                          name="isDomestic"
                          checked={formData.isDomestic}
                          onChange={handleInputChange}
                        />
                        <span><i className="bi bi-compass text-primary me-1" /> Domestic Escape</span>
                      </label>
                      <label className="d-flex align-items-center gap-2 small fw-semibold">
                        <input
                          type="checkbox"
                          name="isDevine"
                          checked={formData.isDevine}
                          onChange={handleInputChange}
                        />
                        <span><i className="bi bi-flower1 text-info me-1" /> Divine Pathway</span>
                      </label>
                      <label className="d-flex align-items-center gap-2 small fw-semibold">
                        <input
                          type="checkbox"
                          name="isRomantic"
                          checked={formData.isRomantic}
                          onChange={handleInputChange}
                        />
                        <span><i className="bi bi-heart-fill text-danger me-1" /> Romantic Escape</span>
                      </label>
                      <label className="d-flex align-items-center gap-2 small fw-semibold">
                        <input
                          type="checkbox"
                          name="isHeritage"
                          checked={formData.isHeritage}
                          onChange={handleInputChange}
                        />
                        <span><i className="bi bi-bank text-secondary me-1" /> India Heritage</span>
                      </label>
                      <label className="d-flex align-items-center gap-2 small fw-semibold text-danger">
                        <input
                          type="checkbox"
                          name="isLastMinute"
                          checked={formData.isLastMinute}
                          onChange={handleInputChange}
                        />
                        <span><i className="bi bi-lightning-charge-fill text-warning me-1" /> Last Minute Deal</span>
                      </label>
                    </div>
                  </div>

                  {/* Status Selection */}
                  <div className="field-group">
                    <label className="field-label">Publish Status</label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="pkg-input pkg-select"
                    >
                      <option value="Active">Active / Published</option>
                      <option value="Draft">Draft</option>
                    </select>
                  </div>
                </div>

                {/* Inclusions & Exclusions */}
                <div className="pkg-card">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <strong className="small">Inclusions</strong>
                    <button type="button" className="btn-add-item" onClick={handleAddInclusion}>
                      + Add
                    </button>
                  </div>
                  {formData.inclusions.map((inc, i) => (
                    <div key={i} className="d-flex gap-2 mb-1">
                      <input
                        type="text"
                        className="pkg-input"
                        value={inc}
                        onChange={(e) => handleInclusionChange(i, e.target.value)}
                      />
                      <button
                        type="button"
                        className="btn-remove-item"
                        onClick={() => handleRemoveInclusion(i)}
                      >
                        <i className="bi bi-x-lg" />
                      </button>
                    </div>
                  ))}

                  <div className="d-flex justify-content-between align-items-center mt-3 mb-2">
                    <strong className="small">Exclusions</strong>
                    <button type="button" className="btn-add-item" onClick={handleAddExclusion}>
                      + Add
                    </button>
                  </div>
                  {formData.exclusions.map((exc, i) => (
                    <div key={i} className="d-flex gap-2 mb-1">
                      <input
                        type="text"
                        className="pkg-input"
                        value={exc}
                        onChange={(e) => handleExclusionChange(i, e.target.value)}
                      />
                      <button
                        type="button"
                        className="btn-remove-item"
                        onClick={() => handleRemoveExclusion(i)}
                      >
                        <i className="bi bi-x-lg" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="form-actions-footer">
                  <button
                    type="button"
                    className="btn-cancel"
                    onClick={() => setCurrentView("all-packages")}
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={submitting} className="btn-save-package">
                    <i className="bi bi-check2" />
                    <span>{submitting ? "Saving..." : formData.id ? "Update Package" : "Create Package"}</span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        </>
      ) : (
        /* ALL PACKAGES VIEW */
        <div className="all-packages-view">
          <div className="pkg-header-row">
            <div>
              <h1 className="pkg-header-title">Packages Management</h1>
              <p className="pkg-header-subtitle">
                Browse and manage all tour packages.
              </p>
            </div>
            <button
              type="button"
              className="btn-save-package"
              onClick={() => {
                setFormData(emptyForm);
                setCurrentView("add-package");
              }}
            >
              <i className="bi bi-plus-lg" />
              <span>Add New Package</span>
            </button>
          </div>

          <div className="packages-list-card">
            <div className="packages-list-toolbar">
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <strong style={{ fontSize: "1rem", color: "#0f172a" }}>All Live Packages</strong>
                <span
                  style={{
                    background: "#f1f5f9",
                    padding: "2px 8px",
                    borderRadius: "6px",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    color: "#475569",
                  }}
                >
                  {totalCount} Total
                </span>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-danger mb-2" role="status" />
                <p className="text-muted small">Loading packages...</p>
              </div>
            ) : packagesList.length === 0 ? (
              <div className="text-center py-5">
                <p className="text-muted fs-5 mb-3">No packages found.</p>
                <button
                  type="button"
                  className="btn-save-package"
                  onClick={() => {
                    setFormData(emptyForm);
                    setCurrentView("add-package");
                  }}
                >
                  Create First Package
                </button>
              </div>
            ) : (
              <div className="custom-table-wrapper">
                <table className="custom-pkg-table">
                  <thead>
                    <tr>
                      <th>Package Name</th>
                      <th>Destination</th>
                      <th>Duration</th>
                      <th>Price</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {packagesList.map((pkg) => (
                      <tr key={pkg.id}>
                        <td>
                          <div>
                            <strong style={{ display: "block", color: "#0f172a" }}>{pkg.name}</strong>
                            <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
                              {pkg.fromPlace} → {pkg.toPlace}
                            </span>
                          </div>
                        </td>
                        <td>
                          <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                            <i className="bi bi-geo-alt text-danger" />
                            {pkg.destination}
                          </span>
                        </td>
                        <td>{pkg.duration}</td>
                        <td>
                          <strong style={{ color: "#0f172a" }}>₹{pkg.price.toLocaleString("en-IN")}</strong>
                        </td>
                        <td>
                          <span className="badge bg-light text-dark border rounded-pill">
                            {pkg.packageType}
                          </span>
                          {pkg.isLastMinute && (
                            <span className="badge bg-danger text-white rounded-pill ms-1 d-inline-flex align-items-center gap-1">
                              <i className="bi bi-lightning-charge-fill" style={{ fontSize: "0.7rem" }} /> Last Min
                            </span>
                          )}
                        </td>
                        <td>
                          <span className={`status-badge ${pkg.status === "Active" ? "active" : "draft"}`}>
                            {pkg.status}
                          </span>
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <div style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-secondary"
                              onClick={() => handleEditPackage(pkg)}
                              title="Edit Package"
                            >
                              <i className="bi bi-pencil-square" /> Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => handleDeletePackage(pkg.id, pkg.name)}
                              title="Delete Package"
                            >
                              <i className="bi bi-trash3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination Controls */}
            <div className="d-flex flex-wrap align-items-center justify-content-between p-3 border-top bg-light">
              <span className="small text-muted">
                Showing <strong>{packagesList.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}</strong> to{" "}
                <strong>{Math.min(currentPage * pageSize, totalCount)}</strong> of <strong>{totalCount}</strong> packages
              </span>

              <div className="d-flex align-items-center gap-2">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  ← Previous
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setCurrentPage(num)}
                    className={`btn btn-sm rounded-circle ${
                      currentPage === num ? "btn-danger fw-bold text-white" : "btn-white text-dark"
                    }`}
                    style={{ width: 32, height: 32 }}
                  >
                    {num}
                  </button>
                ))}

                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary rounded-pill px-3"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next →
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default PackagesView;
