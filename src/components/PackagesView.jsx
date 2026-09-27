import { useState, useRef } from "react";
import {
  initialPackages,
  destinationOptions,
  packageTypeOptions,
  availableTags,
} from "../data/packagesData";
import "../styles/Packages.css";

export function PackagesView({ currentView, setCurrentView, searchQuery }) {
  const [packagesList, setPackagesList] = useState(initialPackages);
  const [selectedPresetId, setSelectedPresetId] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  // Form State initialized matching screenshot
  const [formData, setFormData] = useState({
    id: "",
    name: "Kashmir Paradise",
    destination: "Jammu & Kashmir",
    packageType: "Family & Honeymoon",
    duration: "5 Days / 4 Nights",
    price: 24999,
    originalPrice: 29999,
    shortDescription: "Explore the picturesque valleys of Kashmir, Shikara rides on Dal Lake, and snow-capped peaks in Gulmarg.",
    description: "Immerse yourself in Kashmir's heavenly vistas. Visit Nishat and Shalimar Mughal Gardens, ride the iconic Gulmarg Gondola, and unwind on a traditional wooden houseboat on Dal Lake.",
    itinerary: [
      {
        day: "Day 1",
        title: "Srinagar Arrival & Mughal Gardens",
        details: "Arrive at Srinagar, check into hotel, explore Nishat and Shalimar gardens.",
      },
      {
        day: "Day 2",
        title: "Excursion to Gulmarg",
        details: "Scenic drive to Gulmarg, take the world's second-highest cable car (Gondola).",
      },
      {
        day: "Day 3",
        title: "Pahalgam Valley of Shepherds",
        details: "Drive to Pahalgam along saffron fields, visit Betaab Valley and Aru meadow.",
      },
      {
        day: "Day 4",
        title: "Dal Lake Shikara & Houseboat",
        details: "Shikara ride on Dal Lake, explore floating markets, overnight stay on luxury houseboat.",
      },
      {
        day: "Day 5",
        title: "Departure",
        details: "Morning breakfast, transfer to Srinagar airport. Tour concludes.",
      },
    ],
    inclusions: [
      "Hotel & Houseboat Stay",
      "Breakfast & Dinner",
      "All Local Sightseeing Transfers",
      "1-Hour Shikara Ride",
    ],
    exclusions: [
      "Airfare / Train tickets",
      "Personal Expenses & Shopping",
      "Gulmarg Gondola Tickets",
      "Pony / Horse rides",
    ],
    images: [
      "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
      "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=600&q=80",
    ],
    status: "Active",
    featured: true,
    bestTime: "Mar - Jun",
    groupSize: "2 - 10",
    tags: ["Adventure", "Family", "Honeymoon"],
    altitude: "1,585m - 2,650m",
    difficulty: "Easy",
  });

  const [formErrors, setFormErrors] = useState({});

  // Quick Preset from PDF catalog
  const handlePresetChange = (e) => {
    const pkgId = e.target.value;
    setSelectedPresetId(pkgId);
    if (!pkgId) return;

    const selected = packagesList.find((p) => p.id === pkgId);
    if (selected) {
      setFormData({
        ...selected,
        itinerary: selected.itinerary ? [...selected.itinerary] : [],
        inclusions: selected.inclusions ? [...selected.inclusions] : [],
        exclusions: selected.exclusions ? [...selected.exclusions] : [],
        images: selected.images ? [...selected.images] : [],
        tags: selected.tags ? [...selected.tags] : [],
      });
      triggerToast(`Loaded "${selected.name}" from PDF Catalogue`);
    }
  };

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleToggleFeatured = () => {
    setFormData((prev) => ({ ...prev, featured: !prev.featured }));
  };

  // Day-wise Itinerary methods
  const handleDayChange = (index, field, value) => {
    const updated = [...formData.itinerary];
    updated[index][field] = value;
    setFormData((prev) => ({ ...prev, itinerary: updated }));
  };

  const handleAddDay = () => {
    const nextDayNum = formData.itinerary.length;
    const newDay = {
      day: `Day ${nextDayNum}`,
      title: "",
      details: "",
    };
    setFormData((prev) => ({
      ...prev,
      itinerary: [...prev.itinerary, newDay],
    }));
  };

  const handleRemoveDay = (index) => {
    const updated = formData.itinerary.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, itinerary: updated }));
  };

  // Inclusions handlers
  const handleInclusionChange = (index, value) => {
    const updated = [...formData.inclusions];
    updated[index] = value;
    setFormData((prev) => ({ ...prev, inclusions: updated }));
  };

  const handleAddInclusion = () => {
    setFormData((prev) => ({
      ...prev,
      inclusions: [...prev.inclusions, ""],
    }));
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
    setFormData((prev) => ({
      ...prev,
      exclusions: [...prev.exclusions, ""],
    }));
  };

  const handleRemoveExclusion = (index) => {
    setFormData((prev) => ({
      ...prev,
      exclusions: prev.exclusions.filter((_, i) => i !== index),
    }));
  };

  // Image handlers
  const handleRemoveImage = (index) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleFilesUpload = (files) => {
    if (!files || files.length === 0) return;
    const fileArray = Array.from(files).filter((file) =>
      file.type.startsWith("image/")
    );

    if (fileArray.length === 0) {
      alert("Please select valid image files from your gallery (JPG, PNG, WebP, etc.).");
      return;
    }

    let loadedCount = 0;
    const newImages = [];

    fileArray.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target && event.target.result) {
          newImages.push(event.target.result);
        }
        loadedCount++;
        if (loadedCount === fileArray.length) {
          setFormData((prev) => ({
            ...prev,
            images: [...prev.images, ...newImages],
          }));
          triggerToast(`${fileArray.length} image(s) uploaded from gallery!`);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFileInputChange = (e) => {
    handleFilesUpload(e.target.files);
    e.target.value = ""; // Reset so same file can be selected again
  };

  const triggerGalleryPicker = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleAddImagePrompt = () => {
    const url = prompt(
      "Or enter image URL (e.g. Unsplash):",
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80"
    );
    if (url && url.trim()) {
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, url.trim()],
      }));
    }
  };

  // Tag handlers
  const handleTagToggle = (tag) => {
    setFormData((prev) => {
      const exists = prev.tags.includes(tag);
      return {
        ...prev,
        tags: exists ? prev.tags.filter((t) => t !== tag) : [...prev.tags, tag],
      };
    });
  };

  // Form Save
  const handleSavePackage = (e) => {
    e.preventDefault();
    const errors = {};
    if (!formData.name.trim()) errors.name = "Package Name is required";
    if (!formData.destination) errors.destination = "Destination is required";
    if (!formData.packageType) errors.packageType = "Package Type is required";
    if (!formData.duration) errors.duration = "Duration is required";
    if (!formData.price) errors.price = "Price is required";

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      alert("Please fill all required fields marked with *");
      return;
    }

    // Update list
    const existingIndex = packagesList.findIndex((p) => p.id === formData.id);
    if (existingIndex >= 0) {
      const updated = [...packagesList];
      updated[existingIndex] = { ...formData };
      setPackagesList(updated);
      triggerToast(`Package "${formData.name}" updated successfully!`);
    } else {
      const newPkg = {
        ...formData,
        id: `pkg-${Date.now()}`,
      };
      setPackagesList([newPkg, ...packagesList]);
      triggerToast(`Package "${formData.name}" saved successfully!`);
    }
  };

  const handleEditPackage = (pkg) => {
    setFormData({
      ...pkg,
      itinerary: pkg.itinerary ? [...pkg.itinerary] : [],
      inclusions: pkg.inclusions ? [...pkg.inclusions] : [],
      exclusions: pkg.exclusions ? [...pkg.exclusions] : [],
      images: pkg.images ? [...pkg.images] : [],
      tags: pkg.tags ? [...pkg.tags] : [],
    });
    setCurrentView("add-package");
  };

  const handleDeletePackage = (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
      setPackagesList(packagesList.filter((p) => p.id !== id));
      triggerToast(`Package deleted.`);
    }
  };

  // Filter packages for All Packages view
  const filteredPackages = packagesList.filter((pkg) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      pkg.name.toLowerCase().includes(query) ||
      pkg.destination.toLowerCase().includes(query) ||
      (pkg.packageType && pkg.packageType.toLowerCase().includes(query))
    );
  });

  return (
    <div className="packages-page-container">
      {/* Toast Notification */}
      {showToast && (
        <div className="save-toast-notification">
          <i
            className="bi bi-check-circle-fill"
            style={{ color: "#22c55e", fontSize: "1.2rem" }}
          />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Render Add Package or All Packages */}
      {currentView === "add-package" ? (
        <>


          {/* Quick-fill preset from PDF catalog */}
          <div className="pdf-preset-banner">
            {/* <div className="pdf-preset-left">
              <div className="pdf-icon-badge">
                <i className="bi bi-file-earmark-pdf-fill" />
              </div>
              <div>
                <strong style={{ fontSize: "0.875rem", color: "#0f172a" }}>
                  Load Itinerary from PDF Catalogue
                </strong>
                <div style={{ fontSize: "0.785rem", color: "#64748b" }}>
                  Select one of the 27 packages from the provided PDF document
                  to auto-fill all information.
                </div>
              </div>
            </div>
            <select
              className="pdf-select-dropdown"
              value={selectedPresetId}
              onChange={handlePresetChange}
            >
              <option value="">⚡ Select PDF Package to Auto-fill...</option>
              {packagesList.map((pkg) => (
                <option key={pkg.id} value={pkg.id}>
                  {pkg.name} ({pkg.destination}) - {pkg.duration}
                </option>
              ))}
            </select> */}
            {/* Breadcrumb */}
            <nav className="pkg-breadcrumb" aria-label="breadcrumb">
              <span
                style={{ cursor: "pointer" }}
                onClick={() => setCurrentView("all-packages")}
              >
                Packages
              </span>
              <span>&gt;</span>
              <span className="active">Add Package</span>
            </nav>

            {/* Page Header */}
            <div className="pkg-header-row">
              <div>
                <h1 className="pkg-header-title">Add New Package</h1>
                <p className="pkg-header-subtitle">
                  Create a new travel package with complete details.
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

          {/* Form Content - 2 Column Layout as in Screenshot */}
          <form onSubmit={handleSavePackage}>
            <div className="pkg-form-layout">
              {/* LEFT COLUMN: Section 1 & Section 2 */}
              <div className="pkg-left-col">
                {/* 1. Basic Information */}
                <div className="pkg-card">
                  <div className="pkg-card-header">
                    <div className="section-number-badge">1</div>
                    <div>
                      <h3>Basic Information</h3>
                      <p>Enter the main details of the travel package.</p>
                    </div>
                  </div>

                  {/* Row 1: Package Name & Destination */}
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
                        placeholder="e.g. Kashmir Paradise"
                        className="pkg-input"
                      />
                      {formErrors.name && (
                        <span
                          style={{
                            color: "#ef4444",
                            fontSize: "0.75rem",
                            marginTop: "3px",
                          }}
                        >
                          {formErrors.name}
                        </span>
                      )}
                    </div>

                    <div className="field-group no-mb">
                      <label className="field-label" htmlFor="destination">
                        Destination <span className="required-star">*</span>
                      </label>
                      <div className="field-input-box">
                        <i className="bi bi-geo-alt input-icon" />
                        <select
                          id="destination"
                          name="destination"
                          value={formData.destination}
                          onChange={handleInputChange}
                          className="pkg-input pkg-select has-icon"
                        >
                          <option value="">Select Destination</option>
                          {destinationOptions.map((dest) => (
                            <option key={dest} value={dest}>
                              {dest}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Package Type & Duration */}
                  <div className="form-row-2col">
                    <div className="field-group no-mb">
                      <label className="field-label" htmlFor="packageType">
                        Package Type <span className="required-star">*</span>
                      </label>
                      <select
                        id="packageType"
                        name="packageType"
                        value={formData.packageType}
                        onChange={handleInputChange}
                        className="pkg-input pkg-select"
                      >
                        <option value="">Select Package Type</option>
                        {packageTypeOptions.map((type) => (
                          <option key={type} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="field-group no-mb">
                      <label className="field-label" htmlFor="duration">
                        Duration <span className="required-star">*</span>
                      </label>
                      <div className="field-input-box">
                        <i className="bi bi-calendar3 input-icon" />
                        <input
                          type="text"
                          id="duration"
                          name="duration"
                          value={formData.duration}
                          onChange={handleInputChange}
                          placeholder="e.g. 5 Days / 4 Nights"
                          className="pkg-input has-icon"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 3: Price & Original Price */}
                  <div className="form-row-2col">
                    <div className="field-group no-mb">
                      <label className="field-label" htmlFor="price">
                        Price (INR) <span className="required-star">*</span>
                      </label>
                      <div className="field-input-box">
                        <span className="input-prefix-currency">₹</span>
                        <input
                          type="number"
                          id="price"
                          name="price"
                          value={formData.price}
                          onChange={handleInputChange}
                          placeholder="e.g. 24999"
                          className="pkg-input has-currency"
                        />
                      </div>
                    </div>

                    <div className="field-group no-mb">
                      <label className="field-label" htmlFor="originalPrice">
                        Original Price (INR)
                      </label>
                      <div className="field-input-box">
                        <span className="input-prefix-currency">₹</span>
                        <input
                          type="number"
                          id="originalPrice"
                          name="originalPrice"
                          value={formData.originalPrice || ""}
                          onChange={handleInputChange}
                          placeholder="e.g. 29999 (optional)"
                          className="pkg-input has-currency"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 4: Short Description */}
                  <div className="field-group" style={{ marginBottom: 0 }}>
                    <label className="field-label" htmlFor="shortDescription">
                      Short Description <span className="required-star">*</span>
                    </label>
                    <textarea
                      id="shortDescription"
                      name="shortDescription"
                      value={formData.shortDescription}
                      onChange={handleInputChange}
                      maxLength={300}
                      placeholder="Enter a brief description of the package..."
                      className="pkg-textarea"
                      rows={3}
                    />
                    <div className="char-count-meta">
                      {formData.shortDescription ? formData.shortDescription.length : 0}/300
                    </div>
                  </div>
                </div>

                {/* 2. Detailed Information */}
                <div className="pkg-card">
                  <div className="pkg-card-header">
                    <div className="section-number-badge">2</div>
                    <div>
                      <h3>Detailed Information</h3>
                      <p>Add detailed itinerary, inclusions and exclusions.</p>
                    </div>
                  </div>

                  {/* Package Description Rich Text Toolbar */}
                  <div className="field-group">
                    <label className="field-label" htmlFor="description">
                      Package Description <span className="required-star">*</span>
                    </label>
                    <div className="editor-toolbar">
                      <button type="button" className="editor-btn">
                        Paragraph <i className="bi bi-chevron-down" style={{ fontSize: "0.7rem" }} />
                      </button>
                      <span style={{ color: "#cbd5e1" }}>|</span>
                      <button type="button" className="editor-btn bold">
                        B
                      </button>
                      <button type="button" className="editor-btn italic">
                        I
                      </button>
                      <button type="button" className="editor-btn underline">
                        U
                      </button>
                      <span style={{ color: "#cbd5e1" }}>|</span>
                      <button type="button" className="editor-btn">
                        <i className="bi bi-list-ul" />
                      </button>
                      <button type="button" className="editor-btn">
                        <i className="bi bi-list-ol" />
                      </button>
                      <button type="button" className="editor-btn">
                        <i className="bi bi-link-45deg" />
                      </button>
                    </div>
                    <textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Describe the package in detail..."
                      className="pkg-textarea editor-textarea"
                      rows={4}
                    />
                  </div>

                  {/* DAY-WISE ITINERARY (Detailed PDF representation) */}
                  <div className="itinerary-section-box">
                    <div className="itinerary-header">
                      <div className="itinerary-title-badge">
                        <i className="bi bi-signpost-split" style={{ color: "#e11d48" }} />
                        <span>Day-wise Itinerary (from PDF structure)</span>
                      </div>
                      <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
                        {formData.itinerary.length} Days defined
                      </span>
                    </div>

                    <div className="day-timeline-list">
                      {formData.itinerary.map((item, index) => (
                        <div key={index} className="day-card-item">
                          <div className="day-tag-pill">{item.day}</div>
                          <div className="day-content-fields">
                            <input
                              type="text"
                              value={item.title}
                              onChange={(e) =>
                                handleDayChange(index, "title", e.target.value)
                              }
                              placeholder="Day Title (e.g. Delhi to Kasol Arrival)"
                              className="day-title-input"
                            />
                            <textarea
                              value={item.details}
                              onChange={(e) =>
                                handleDayChange(index, "details", e.target.value)
                              }
                              placeholder="Key activities, sightseeing, route details..."
                              className="day-details-input"
                              rows={2}
                            />
                          </div>
                          <button
                            type="button"
                            className="day-delete-btn"
                            onClick={() => handleRemoveDay(index)}
                            title="Delete Day"
                          >
                            <i className="bi bi-trash3" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      className="add-day-btn"
                      onClick={handleAddDay}
                    >
                      <i className="bi bi-plus-circle" />
                      <span>Add Day to Itinerary</span>
                    </button>
                  </div>

                  {/* Inclusions & Exclusions */}
                  <div className="inclusions-exclusions-grid">
                    {/* Inclusions */}
                    <div className="list-box-column">
                      <div className="list-box-header inc">
                        <i className="bi bi-check-circle-fill" />
                        <span>Inclusions</span>
                      </div>
                      <div className="inc-exc-items-list">
                        {formData.inclusions.map((item, index) => (
                          <div key={index} className="inc-exc-item-row">
                            <input
                              type="text"
                              value={item}
                              onChange={(e) =>
                                handleInclusionChange(index, e.target.value)
                              }
                              placeholder="e.g. Hotel Stay"
                              className="inc-exc-input"
                            />
                            <button
                              type="button"
                              className="delete-item-btn"
                              onClick={() => handleRemoveInclusion(index)}
                              title="Remove inclusion"
                            >
                              <i className="bi bi-trash3" />
                            </button>
                          </div>
                        ))}
                      </div>
                      <button
                        type="button"
                        className="add-item-action-btn inc-btn"
                        onClick={handleAddInclusion}
                      >
                        <i className="bi bi-plus" style={{ fontSize: "1.2rem" }} />
                        <span>Add Inclusion</span>
                      </button>
                    </div>

                    {/* Exclusions */}
                    <div className="list-box-column">
                      <div className="list-box-header exc">
                        <i className="bi bi-x-circle-fill" />
                        <span>Exclusions</span>
                      </div>
                      <div className="inc-exc-items-list">
                        {formData.exclusions.map((item, index) => (
                          <div key={index} className="inc-exc-item-row">
                            <input
                              type="text"
                              value={item}
                              onChange={(e) =>
                                handleExclusionChange(index, e.target.value)
                              }
                              placeholder="e.g. Airfare"
                              className="inc-exc-input"
                            />
                            <button
                              type="button"
                              className="delete-item-btn"
                              onClick={() => handleRemoveExclusion(index)}
                              title="Remove exclusion"
                            >
                              <i className="bi bi-trash3" />
                            </button>
                          </div>
                        ))}
                      </div>
                      <button
                        type="button"
                        className="add-item-action-btn exc-btn"
                        onClick={handleAddExclusion}
                      >
                        <i className="bi bi-plus" style={{ fontSize: "1.2rem" }} />
                        <span>Add Exclusion</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: Section 3 & Section 4 */}
              <div className="pkg-right-col">
                {/* 3. Images & Media */}
                <div className="pkg-card">
                  <div className="pkg-card-header">
                    <div className="section-number-badge">3</div>
                    <div>
                      <h3>Images & Media</h3>
                      <p>Upload images and videos for the package.</p>
                    </div>
                  </div>

                  {/* Hidden Gallery File Input */}
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileInputChange}
                    accept="image/*"
                    multiple
                    style={{ display: "none" }}
                  />

                  {/* Dropzone with Gallery upload and Drag & Drop */}
                  <div
                    className={`image-upload-dropzone ${isDragging ? "dragging" : ""}`}
                    onClick={triggerGalleryPicker}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      handleFilesUpload(e.dataTransfer.files);
                    }}
                    role="button"
                    tabIndex={0}
                    title="Click to open gallery or drop files here"
                  >
                    <i className="bi bi-cloud-arrow-up upload-icon-large" />
                    <div className="upload-title">Upload Images from Gallery</div>
                    <div className="upload-subtitle">
                      Drag & drop images here or <strong>click to browse gallery</strong>
                    </div>
                    <div className="upload-hint">
                      Supports: JPG, PNG, WebP, GIF (Max 5MB each)
                    </div>
                  </div>

                  {/* Image thumbnails row */}
                  <div className="image-previews-row">
                    {formData.images.map((imgUrl, index) => (
                      <div key={index} className="image-thumb-card">
                        <img src={imgUrl} alt={`Package preview ${index + 1}`} />
                        <button
                          type="button"
                          className="thumb-close-btn"
                          onClick={() => handleRemoveImage(index)}
                          title="Remove image"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      className="add-more-thumb-box"
                      onClick={triggerGalleryPicker}
                      title="Upload from gallery"
                    >
                      <i className="bi bi-plus-lg" />
                    </button>
                  </div>
                </div>

                {/* 4. Settings */}
                <div className="pkg-card">
                  <div className="pkg-card-header">
                    <div className="section-number-badge">4</div>
                    <div>
                      <h3>Settings</h3>
                      <p>Configure additional package settings.</p>
                    </div>
                  </div>

                  {/* Row 1: Status & Featured Package */}
                  <div className="form-row-2col">
                    <div className="field-group no-mb">
                      <label className="field-label" htmlFor="status">
                        Status
                      </label>
                      <select
                        id="status"
                        name="status"
                        value={formData.status}
                        onChange={handleInputChange}
                        className="pkg-input pkg-select"
                      >
                        <option value="Active">Active</option>
                        <option value="Draft">Draft</option>
                        <option value="Archived">Archived</option>
                      </select>
                    </div>

                    <div className="field-group no-mb">
                      <label className="field-label">Featured Package</label>
                      <div className="toggle-switch-wrapper">
                        <label className="toggle-switch">
                          <input
                            type="checkbox"
                            checked={formData.featured}
                            onChange={handleToggleFeatured}
                          />
                          <span className="toggle-slider" />
                        </label>
                        <span className="switch-label-text">
                          {formData.featured ? "Enabled" : "Disabled"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Best Time to Visit & Group Size */}
                  <div className="form-row-2col" style={{ marginTop: "1rem" }}>
                    <div className="field-group no-mb">
                      <label className="field-label" htmlFor="bestTime">
                        Best Time to Visit
                      </label>
                      <div className="field-input-box">
                        <i className="bi bi-calendar-event input-icon" />
                        <input
                          type="text"
                          id="bestTime"
                          name="bestTime"
                          value={formData.bestTime || ""}
                          onChange={handleInputChange}
                          placeholder="e.g. Mar - Jun"
                          className="pkg-input has-icon"
                        />
                      </div>
                    </div>

                    <div className="field-group no-mb">
                      <label className="field-label" htmlFor="groupSize">
                        Group Size <span style={{ color: "#94a3b8" }}>(Optional)</span>
                      </label>
                      <div className="field-input-box">
                        <i className="bi bi-people input-icon" />
                        <input
                          type="text"
                          id="groupSize"
                          name="groupSize"
                          value={formData.groupSize || ""}
                          onChange={handleInputChange}
                          placeholder="e.g. 2 - 10"
                          className="pkg-input has-icon"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 3: Tags */}
                  <div className="field-group" style={{ marginTop: "1rem", marginBottom: 0 }}>
                    <label className="field-label">
                      Tags <span style={{ color: "#94a3b8" }}>(Optional)</span>
                    </label>
                    <select
                      className="pkg-input pkg-select"
                      onChange={(e) => {
                        if (e.target.value) {
                          handleTagToggle(e.target.value);
                          e.target.value = "";
                        }
                      }}
                      defaultValue=""
                    >
                      <option value="" disabled>
                        Add tags (e.g. Adventure, Family, Honeymoon)
                      </option>
                      {availableTags.map((tag) => (
                        <option key={tag} value={tag}>
                          {formData.tags.includes(tag) ? `✓ ${tag}` : `+ ${tag}`}
                        </option>
                      ))}
                    </select>

                    {/* Tag badges */}
                    <div className="tags-chip-container">
                      {formData.tags.map((tag) => (
                        <span key={tag} className="tag-badge-chip">
                          {tag}
                          <span
                            className="remove-tag"
                            onClick={() => handleTagToggle(tag)}
                          >
                            ×
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Footer Action Buttons */}
                <div className="form-actions-footer">
                  <button
                    type="button"
                    className="btn-cancel"
                    onClick={() => setCurrentView("all-packages")}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-save-package">
                    <i className="bi bi-check2" />
                    <span>Save Package</span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        </>
      ) : (
        /* ALL PACKAGES VIEW */
        <div className="all-packages-view">
          {/* Header */}
          <div className="pkg-header-row">
            <div>
              <h1 className="pkg-header-title">Packages Management</h1>
              <p className="pkg-header-subtitle">
                Explore, manage, and edit all travel itineraries compiled from the catalog.
              </p>
            </div>
            <button
              type="button"
              className="btn-save-package"
              onClick={() => setCurrentView("add-package")}
            >
              <i className="bi bi-plus-lg" />
              <span>Add New Package</span>
            </button>
          </div>

          {/* Table Container */}
          <div className="packages-list-card">
            <div className="packages-list-toolbar">
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <strong style={{ fontSize: "1rem", color: "#0f172a" }}>
                  All Packages
                </strong>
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
                  {filteredPackages.length} Total
                </span>
              </div>
            </div>

            <div className="custom-table-wrapper">
              <table className="custom-pkg-table">
                <thead>
                  <tr>
                    <th>Package</th>
                    <th>Destination</th>
                    <th>Duration</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Featured</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPackages.map((pkg) => (
                    <tr key={pkg.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <img
                            src={
                              pkg.images && pkg.images.length > 0
                                ? pkg.images[0]
                                : "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=150&q=80"
                            }
                            alt={pkg.name}
                            style={{
                              width: 48,
                              height: 48,
                              borderRadius: 8,
                              objectFit: "cover",
                            }}
                          />
                          <div>
                            <strong style={{ display: "block", color: "#0f172a" }}>
                              {pkg.name}
                            </strong>
                            <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
                              {pkg.packageType}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                          <i className="bi bi-geo-alt" style={{ color: "#e11d48", fontSize: "0.85rem" }} />
                          {pkg.destination}
                        </span>
                      </td>
                      <td>{pkg.duration}</td>
                      <td>
                        <strong style={{ color: "#0f172a" }}>₹{pkg.price.toLocaleString("en-IN")}</strong>
                        {pkg.originalPrice && (
                          <span
                            style={{
                              textDecoration: "line-through",
                              fontSize: "0.75rem",
                              color: "#94a3b8",
                              marginLeft: 6,
                            }}
                          >
                            ₹{pkg.originalPrice.toLocaleString("en-IN")}
                          </span>
                        )}
                      </td>
                      <td>
                        <span
                          className={`status-badge ${pkg.status === "Active" ? "active" : "draft"
                            }`}
                        >
                          {pkg.status}
                        </span>
                      </td>
                      <td>
                        {pkg.featured ? (
                          <span
                            style={{
                              color: "#e11d48",
                              fontWeight: 600,
                              fontSize: "0.8rem",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                            }}
                          >
                            <i className="bi bi-star-fill" /> Yes
                          </span>
                        ) : (
                          <span style={{ color: "#94a3b8", fontSize: "0.8rem" }}>
                            No
                          </span>
                        )}
                      </td>
                      <td style={{ textAlign: "right" }}>
                        <div
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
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
          </div>
        </div>
      )}
    </div>
  );
}

export default PackagesView;
