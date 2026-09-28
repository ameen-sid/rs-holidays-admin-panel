import { useState, useMemo } from "react";
import {
  initialTrips,
  tripStatusOptions,
  pickupLocationOptions,
  vehicleTypeOptions,
  coordinatorPresets,
} from "../data/tripsData";
import { initialPackages } from "../data/packagesData";
import "../styles/UpcomingTrips.css";

export function UpcomingTripsView({ currentView, setCurrentView, searchQuery: globalSearch = "" }) {
  const [tripsList, setTripsList] = useState(initialTrips);
  const [localSearch, setLocalSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [packageFilter, setPackageFilter] = useState("All");
  const [viewMode, setViewMode] = useState("cards"); // "cards" or "table"
  const [editingTripId, setEditingTripId] = useState(null);
  const [selectedManifestTrip, setSelectedManifestTrip] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  // Form State
  const emptyForm = {
    id: "",
    batchCode: "",
    packageId: "",
    packageName: "",
    destination: "",
    duration: "",
    image: "",
    departureDate: "",
    departureTime: "06:30 PM",
    returnDate: "",
    returnTime: "08:00 AM",
    pickupLocation: "Majnu Ka Tilla, Delhi",
    price: 8999,
    originalPrice: 11499,
    totalSeats: 25,
    bookedSeats: 0,
    bookingDeadline: "",
    tripCoordinator: {
      name: "Rohit Sharma",
      phone: "+91 98765 12340",
      email: "rohit@rsholidays.com",
    },
    status: "Open",
    vehicleType: "Volvo 2x2 AC Semi-Sleeper",
    notes: "Reporting time: 30 minutes before departure. Carry government photo ID proof.",
  };

  const [formData, setFormData] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Helper: auto-generate batch code
  const generateBatchCode = (pkgName, depDate) => {
    if (!pkgName || !depDate) return "";
    const prefix = pkgName
      .replace(/[^a-zA-Z]/g, "")
      .substring(0, 3)
      .toUpperCase();
    const d = new Date(depDate);
    if (isNaN(d.getTime())) return `${prefix}-BATCH`;
    const month = d.toLocaleString("en-US", { month: "short" }).toUpperCase();
    const day = String(d.getDate()).padStart(2, "0");
    const yearShort = String(d.getFullYear()).slice(-2);
    return `${prefix}-${yearShort}${month}${day}`;
  };

  // When package dropdown changes in form
  const handlePackageSelect = (e) => {
    const pkgId = e.target.value;
    if (!pkgId) {
      setFormData((prev) => ({
        ...prev,
        packageId: "",
        packageName: "",
        destination: "",
        duration: "",
        image: "",
      }));
      return;
    }

    const selectedPkg = initialPackages.find((p) => p.id === pkgId);
    if (selectedPkg) {
      const generatedCode = generateBatchCode(selectedPkg.name, formData.departureDate || "2026-10-10");
      setFormData((prev) => ({
        ...prev,
        packageId: selectedPkg.id,
        packageName: selectedPkg.name,
        destination: selectedPkg.destination,
        duration: selectedPkg.duration,
        price: selectedPkg.price || prev.price,
        originalPrice: selectedPkg.originalPrice || prev.originalPrice,
        image:
          selectedPkg.images && selectedPkg.images.length > 0
            ? selectedPkg.images[0]
            : prev.image,
        batchCode: prev.batchCode || generatedCode,
      }));
    }
  };

  // Real-time calculation of available seats for form
  const formAvailableSeats = useMemo(() => {
    const total = parseInt(formData.totalSeats, 10) || 0;
    const booked = parseInt(formData.bookedSeats, 10) || 0;
    return Math.max(0, total - booked);
  }, [formData.totalSeats, formData.bookedSeats]);

  // Form input change handler
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };

      // Auto update batch code if departureDate changed
      if (name === "departureDate" && prev.packageName) {
        updated.batchCode = generateBatchCode(prev.packageName, value);

        // Auto suggest deadline 2 days prior
        if (value && !prev.bookingDeadline) {
          const depD = new Date(value);
          depD.setDate(depD.getDate() - 2);
          const y = depD.getFullYear();
          const m = String(depD.getMonth() + 1).padStart(2, "0");
          const day = String(depD.getDate()).padStart(2, "0");
          updated.bookingDeadline = `${y}-${m}-${day}T18:00`;
        }
      }

      // Auto update status suggestion when seats change
      if (name === "totalSeats" || name === "bookedSeats") {
        const total = name === "totalSeats" ? parseInt(value, 10) || 0 : parseInt(prev.totalSeats, 10) || 0;
        const booked = name === "bookedSeats" ? parseInt(value, 10) || 0 : parseInt(prev.bookedSeats, 10) || 0;
        const avail = Math.max(0, total - booked);

        if (avail === 0 && total > 0) {
          updated.status = "Sold Out";
        } else if (avail > 0 && avail <= 5) {
          updated.status = "Filling Fast";
        } else if (avail > 5) {
          if (prev.status === "Sold Out" || prev.status === "Filling Fast") {
            updated.status = "Open";
          }
        }
      }

      return updated;
    });

    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  // Coordinator input change
  const handleCoordinatorChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      tripCoordinator: {
        ...prev.tripCoordinator,
        [field]: value,
      },
    }));
  };

  // Quick preset coordinator
  const handleApplyCoordinatorPreset = (preset) => {
    setFormData((prev) => ({
      ...prev,
      tripCoordinator: { ...preset },
    }));
    triggerToast(`Selected coordinator: ${preset.name}`);
  };

  // Validate form
  const validateForm = () => {
    const errors = {};
    if (!formData.packageName) errors.packageName = "Package selection is required";
    if (!formData.departureDate) errors.departureDate = "Departure date is required";
    if (!formData.returnDate) errors.returnDate = "Return date is required";
    if (!formData.pickupLocation) errors.pickupLocation = "Pickup location is required";
    if (!formData.price || Number(formData.price) <= 0) errors.price = "Valid price is required";
    if (!formData.totalSeats || Number(formData.totalSeats) <= 0) errors.totalSeats = "Total seats capacity required";
    if (Number(formData.bookedSeats) > Number(formData.totalSeats)) {
      errors.bookedSeats = "Booked seats cannot exceed total capacity";
    }
    if (!formData.tripCoordinator.name) {
      errors.coordinatorName = "Trip coordinator name is required";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Save Trip (Create or Edit)
  const handleSaveTrip = (e) => {
    e.preventDefault();
    if (!validateForm()) {
      triggerToast("Please fill all required departure fields correctly");
      return;
    }

    const total = parseInt(formData.totalSeats, 10);
    const booked = parseInt(formData.bookedSeats, 10) || 0;
    const avail = Math.max(0, total - booked);

    const tripPayload = {
      ...formData,
      price: Number(formData.price),
      originalPrice: formData.originalPrice ? Number(formData.originalPrice) : null,
      totalSeats: total,
      bookedSeats: booked,
      availableSeats: avail,
      id: editingTripId || `trip-${Date.now()}`,
      batchCode:
        formData.batchCode ||
        generateBatchCode(formData.packageName, formData.departureDate),
      image:
        formData.image ||
        "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
    };

    if (editingTripId) {
      setTripsList((prev) =>
        prev.map((t) => (t.id === editingTripId ? tripPayload : t))
      );
      triggerToast(`Departure ${tripPayload.batchCode} updated successfully!`);
    } else {
      setTripsList((prev) => [tripPayload, ...prev]);
      triggerToast(`New Departure ${tripPayload.batchCode} scheduled!`);
    }

    setEditingTripId(null);
    setFormData(emptyForm);
    setCurrentView("all-trips");
  };

  // Edit Trip
  const handleEditTrip = (trip) => {
    setEditingTripId(trip.id);
    setFormData({
      ...trip,
      tripCoordinator: { ...trip.tripCoordinator },
    });
    setCurrentView("add-trip");
  };

  // Duplicate Trip
  const handleDuplicateTrip = (trip) => {
    const nextDep = new Date(trip.departureDate || Date.now());
    nextDep.setDate(nextDep.getDate() + 7);
    const depStr = nextDep.toISOString().split("T")[0];

    const nextRet = new Date(trip.returnDate || Date.now());
    nextRet.setDate(nextRet.getDate() + 7);
    const retStr = nextRet.toISOString().split("T")[0];

    const duplicated = {
      ...trip,
      id: `trip-${Date.now()}`,
      batchCode: generateBatchCode(trip.packageName, depStr),
      departureDate: depStr,
      returnDate: retStr,
      bookedSeats: 0,
      availableSeats: trip.totalSeats,
      status: "Open",
    };

    setTripsList((prev) => [duplicated, ...prev]);
    triggerToast(`Duplicated into new batch: ${duplicated.batchCode}`);
  };

  // Delete Trip
  const handleDeleteTrip = (id, batchCode) => {
    if (window.confirm(`Are you sure you want to cancel & delete departure "${batchCode}"?`)) {
      setTripsList((prev) => prev.filter((t) => t.id !== id));
      triggerToast(`Departure ${batchCode} removed`);
    }
  };

  // Quick Seat Adjustment (+ / -)
  const handleQuickSeatChange = (tripId, delta) => {
    setTripsList((prev) =>
      prev.map((trip) => {
        if (trip.id !== tripId) return trip;
        const newBooked = Math.max(0, Math.min(trip.totalSeats, trip.bookedSeats + delta));
        const newAvail = trip.totalSeats - newBooked;
        let newStatus = trip.status;

        if (newAvail === 0) newStatus = "Sold Out";
        else if (newAvail <= 5 && trip.status !== "Cancelled" && trip.status !== "Completed") {
          newStatus = "Filling Fast";
        } else if (newAvail > 5 && (trip.status === "Sold Out" || trip.status === "Filling Fast")) {
          newStatus = "Open";
        }

        return {
          ...trip,
          bookedSeats: newBooked,
          availableSeats: newAvail,
          status: newStatus,
        };
      })
    );
  };

  // Quick Status change directly from table
  const handleQuickStatusChange = (tripId, newStatus) => {
    setTripsList((prev) =>
      prev.map((trip) => (trip.id === tripId ? { ...trip, status: newStatus } : trip))
    );
    triggerToast(`Status updated to "${newStatus}"`);
  };

  // Filtered trips list
  const filteredTrips = useMemo(() => {
    const activeSearch = (localSearch || globalSearch).toLowerCase().trim();

    return tripsList.filter((trip) => {
      // Status filter
      if (statusFilter !== "All" && trip.status !== statusFilter) {
        return false;
      }

      // Package filter
      if (packageFilter !== "All" && trip.packageName !== packageFilter) {
        return false;
      }

      // Search match
      if (activeSearch) {
        const matchesPkg = trip.packageName.toLowerCase().includes(activeSearch);
        const matchesBatch = trip.batchCode.toLowerCase().includes(activeSearch);
        const matchesDest = trip.destination.toLowerCase().includes(activeSearch);
        const matchesPickup = trip.pickupLocation.toLowerCase().includes(activeSearch);
        const matchesCoord = trip.tripCoordinator.name.toLowerCase().includes(activeSearch);

        if (!matchesPkg && !matchesBatch && !matchesDest && !matchesPickup && !matchesCoord) {
          return false;
        }
      }

      return true;
    });
  }, [tripsList, localSearch, globalSearch, statusFilter, packageFilter]);

  // Overall Statistics
  const stats = useMemo(() => {
    const total = tripsList.length;
    const openTrips = tripsList.filter((t) => t.status === "Open").length;
    const fillingFast = tripsList.filter((t) => t.status === "Filling Fast").length;
    const soldOut = tripsList.filter((t) => t.status === "Sold Out").length;
    const totalCapacity = tripsList.reduce((acc, t) => acc + (t.totalSeats || 0), 0);
    const totalBooked = tripsList.reduce((acc, t) => acc + (t.bookedSeats || 0), 0);
    const occupancyRate = totalCapacity > 0 ? Math.round((totalBooked / totalCapacity) * 100) : 0;
    const revenue = tripsList.reduce((acc, t) => acc + (t.bookedSeats || 0) * (t.price || 0), 0);

    return {
      total,
      openTrips,
      fillingFast,
      soldOut,
      totalCapacity,
      totalBooked,
      occupancyRate,
      revenue,
    };
  }, [tripsList]);

  // Unique package names for filter dropdown
  const uniquePackageNames = useMemo(() => {
    const set = new Set(tripsList.map((t) => t.packageName));
    return Array.from(set);
  }, [tripsList]);

  // Format date helper
  const formatDateDisplay = (dateStr) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (st) => {
    switch (st) {
      case "Open":
        return "open";
      case "Filling Fast":
        return "filling-fast";
      case "Sold Out":
        return "sold-out";
      case "Completed":
        return "completed";
      case "Cancelled":
        return "cancelled";
      default:
        return "open";
    }
  };

  return (
    <div className="trips-page-container">
      {/* Toast Alert */}
      {showToast && (
        <div
          style={{
            position: "fixed",
            bottom: "24px",
            right: "24px",
            background: "#0f172a",
            color: "#ffffff",
            padding: "12px 20px",
            borderRadius: "10px",
            boxShadow: "0 10px 25px rgba(0,0,0,0.25)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontSize: "0.875rem",
            fontWeight: 600,
            borderLeft: "4px solid #e11d48",
          }}
        >
          <i className="bi bi-check-circle-fill" style={{ color: "#10b981", fontSize: "1.1rem" }} />
          <span>{toastMessage}</span>
        </div>
      )}

      {currentView === "add-trip" ? (
        /* =========================================================================
           SCHEDULE NEW DEPARTURE / EDIT TRIP FORM
           ========================================================================= */
        <div className="trip-form-view">
          {/* Form Header */}
          <div className="trips-header-row">
            <div className="trips-header-left">
              <h1 className="trips-header-title">
                {editingTripId ? "Edit Upcoming Departure" : "Schedule New Trip Departure"}
              </h1>
              <p className="trips-header-subtitle">
                Configure departure dates, seat capacity, pickup point, pricing, and trip coordinator.
              </p>
            </div>
            <div className="trips-header-actions">
              <button
                type="button"
                className="btn-secondary-white"
                onClick={() => {
                  setEditingTripId(null);
                  setFormData(emptyForm);
                  setCurrentView("all-trips");
                }}
              >
                <i className="bi bi-arrow-left" />
                <span>Back to Departures</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSaveTrip}>
            <div className="trip-form-layout">
              {/* LEFT COLUMN: Package details, dates, pickup */}
              <div className="trip-form-col">
                {/* 1. Package Selection */}
                <div className="trip-form-card">
                  <div className="trip-card-header">
                    <div className="form-badge-num">1</div>
                    <div>
                      <h3>Select Tour Package</h3>
                      <p>Pick the tour product this departure batch belongs to.</p>
                    </div>
                  </div>

                  <div className="form-group-item">
                    <label className="form-label-title" htmlFor="packageId">
                      Tour Package <span className="required-dot">*</span>
                    </label>
                    <select
                      id="packageId"
                      name="packageId"
                      value={formData.packageId}
                      onChange={handlePackageSelect}
                      className={`form-input-field ${formErrors.packageName ? "input-error" : ""}`}
                    >
                      <option value="">-- Choose Existing Package --</option>
                      {initialPackages.map((pkg) => (
                        <option key={pkg.id} value={pkg.id}>
                          {pkg.name} ({pkg.destination}) - ₹{pkg.price.toLocaleString("en-IN")}
                        </option>
                      ))}
                    </select>
                    {formErrors.packageName && (
                      <span className="field-error-msg">{formErrors.packageName}</span>
                    )}
                  </div>

                  {/* Selected Package Visual Confirmation */}
                  {formData.packageName && (
                    <div className="selected-pkg-preview">
                      <img
                        src={formData.image || "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=150&q=80"}
                        alt={formData.packageName}
                      />
                      <div className="preview-pkg-details">
                        <span className="preview-pkg-title">{formData.packageName}</span>
                        <div className="preview-pkg-meta">
                          <span>
                            <i className="bi bi-geo-alt" style={{ color: "#e11d48", marginRight: 4 }} />
                            {formData.destination}
                          </span>
                          <span>
                            <i className="bi bi-clock" style={{ color: "#2563eb", marginRight: 4 }} />
                            {formData.duration}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Batch Code Field */}
                  <div className="form-grid-2" style={{ marginTop: "1rem" }}>
                    <div className="form-group-item no-mb">
                      <label className="form-label-title" htmlFor="batchCode">
                        Batch Identifier Code
                      </label>
                      <input
                        type="text"
                        id="batchCode"
                        name="batchCode"
                        value={formData.batchCode}
                        onChange={handleInputChange}
                        placeholder="e.g. MNL-26OCT10"
                        className="form-input-field"
                      />
                    </div>

                    <div className="form-group-item no-mb">
                      <label className="form-label-title" htmlFor="vehicleType">
                        Transport Vehicle
                      </label>
                      <select
                        id="vehicleType"
                        name="vehicleType"
                        value={formData.vehicleType}
                        onChange={handleInputChange}
                        className="form-input-field"
                      >
                        {vehicleTypeOptions.map((v) => (
                          <option key={v} value={v}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* 2. Schedule, Dates & Pickup */}
                <div className="trip-form-card">
                  <div className="trip-card-header">
                    <div className="form-badge-num">2</div>
                    <div>
                      <h3>Dates & Pickup Schedule</h3>
                      <p>Specify the departure, return timeline, and boarding point.</p>
                    </div>
                  </div>

                  {/* Departure Date & Time */}
                  <div className="form-grid-2">
                    <div className="form-group-item no-mb">
                      <label className="form-label-title" htmlFor="departureDate">
                        Departure Date <span className="required-dot">*</span>
                      </label>
                      <div className="form-input-icon-wrap">
                        <i className="bi bi-calendar-event" />
                        <input
                          type="date"
                          id="departureDate"
                          name="departureDate"
                          value={formData.departureDate}
                          onChange={handleInputChange}
                          className={`form-input-field ${formErrors.departureDate ? "input-error" : ""}`}
                        />
                      </div>
                      {formErrors.departureDate && (
                        <span className="field-error-msg">{formErrors.departureDate}</span>
                      )}
                    </div>

                    <div className="form-group-item no-mb">
                      <label className="form-label-title" htmlFor="departureTime">
                        Departure Time
                      </label>
                      <div className="form-input-icon-wrap">
                        <i className="bi bi-clock" />
                        <input
                          type="text"
                          id="departureTime"
                          name="departureTime"
                          value={formData.departureTime}
                          onChange={handleInputChange}
                          placeholder="e.g. 06:30 PM"
                          className="form-input-field"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Return Date & Time */}
                  <div className="form-grid-2">
                    <div className="form-group-item no-mb">
                      <label className="form-label-title" htmlFor="returnDate">
                        Return Date <span className="required-dot">*</span>
                      </label>
                      <div className="form-input-icon-wrap">
                        <i className="bi bi-calendar-check" />
                        <input
                          type="date"
                          id="returnDate"
                          name="returnDate"
                          value={formData.returnDate}
                          onChange={handleInputChange}
                          className={`form-input-field ${formErrors.returnDate ? "input-error" : ""}`}
                        />
                      </div>
                      {formErrors.returnDate && (
                        <span className="field-error-msg">{formErrors.returnDate}</span>
                      )}
                    </div>

                    <div className="form-group-item no-mb">
                      <label className="form-label-title" htmlFor="returnTime">
                        Return Time
                      </label>
                      <div className="form-input-icon-wrap">
                        <i className="bi bi-clock" />
                        <input
                          type="text"
                          id="returnTime"
                          name="returnTime"
                          value={formData.returnTime}
                          onChange={handleInputChange}
                          placeholder="e.g. 08:00 AM"
                          className="form-input-field"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Pickup Location */}
                  <div className="form-group-item">
                    <label className="form-label-title" htmlFor="pickupLocation">
                      Pickup Location <span className="required-dot">*</span>
                    </label>
                    <div className="form-input-icon-wrap">
                      <i className="bi bi-geo-alt" />
                      <input
                        type="text"
                        id="pickupLocation"
                        name="pickupLocation"
                        value={formData.pickupLocation}
                        onChange={handleInputChange}
                        list="pickup-suggestions"
                        placeholder="e.g. Majnu Ka Tilla, Delhi"
                        className={`form-input-field ${formErrors.pickupLocation ? "input-error" : ""}`}
                      />
                      <datalist id="pickup-suggestions">
                        {pickupLocationOptions.map((opt) => (
                          <option key={opt} value={opt} />
                        ))}
                      </datalist>
                    </div>
                    {formErrors.pickupLocation && (
                      <span className="field-error-msg">{formErrors.pickupLocation}</span>
                    )}
                  </div>

                  {/* Booking Deadline */}
                  <div className="form-group-item no-mb">
                    <label className="form-label-title" htmlFor="bookingDeadline">
                      Booking Deadline Cutoff <span style={{ color: "#94a3b8" }}>(Closes Bookings)</span>
                    </label>
                    <div className="form-input-icon-wrap">
                      <i className="bi bi-hourglass-split" />
                      <input
                        type="datetime-local"
                        id="bookingDeadline"
                        name="bookingDeadline"
                        value={formData.bookingDeadline}
                        onChange={handleInputChange}
                        className="form-input-field"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: Pricing, Seat Inventory, Coordinator, Status */}
              <div className="trip-form-col">
                {/* 3. Pricing & Seats */}
                <div className="trip-form-card">
                  <div className="trip-card-header">
                    <div className="form-badge-num">3</div>
                    <div>
                      <h3>Pricing & Seat Inventory</h3>
                      <p>Set price for this batch and manage seat allocations.</p>
                    </div>
                  </div>

                  {/* Price & Original Price */}
                  <div className="form-grid-2">
                    <div className="form-group-item no-mb">
                      <label className="form-label-title" htmlFor="price">
                        Price (INR) <span className="required-dot">*</span>
                      </label>
                      <div className="form-input-icon-wrap">
                        <span className="prefix-currency">₹</span>
                        <input
                          type="number"
                          id="price"
                          name="price"
                          value={formData.price}
                          onChange={handleInputChange}
                          placeholder="e.g. 8999"
                          className={`form-input-field ${formErrors.price ? "input-error" : ""}`}
                        />
                      </div>
                      {formErrors.price && (
                        <span className="field-error-msg">{formErrors.price}</span>
                      )}
                    </div>

                    <div className="form-group-item no-mb">
                      <label className="form-label-title" htmlFor="originalPrice">
                        Original Price (INR)
                      </label>
                      <div className="form-input-icon-wrap">
                        <span className="prefix-currency">₹</span>
                        <input
                          type="number"
                          id="originalPrice"
                          name="originalPrice"
                          value={formData.originalPrice || ""}
                          onChange={handleInputChange}
                          placeholder="e.g. 11499"
                          className="form-input-field"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Total Seats & Booked Seats */}
                  <div className="form-grid-2" style={{ marginTop: "1rem" }}>
                    <div className="form-group-item no-mb">
                      <label className="form-label-title" htmlFor="totalSeats">
                        Total Seats <span className="required-dot">*</span>
                      </label>
                      <div className="form-input-icon-wrap">
                        <i className="bi bi-people" />
                        <input
                          type="number"
                          id="totalSeats"
                          name="totalSeats"
                          value={formData.totalSeats}
                          onChange={handleInputChange}
                          min="1"
                          placeholder="e.g. 25"
                          className={`form-input-field ${formErrors.totalSeats ? "input-error" : ""}`}
                        />
                      </div>
                      {formErrors.totalSeats && (
                        <span className="field-error-msg">{formErrors.totalSeats}</span>
                      )}
                    </div>

                    <div className="form-group-item no-mb">
                      <label className="form-label-title" htmlFor="bookedSeats">
                        Booked Seats
                      </label>
                      <div className="form-input-icon-wrap">
                        <i className="bi bi-person-check" />
                        <input
                          type="number"
                          id="bookedSeats"
                          name="bookedSeats"
                          value={formData.bookedSeats}
                          onChange={handleInputChange}
                          min="0"
                          max={formData.totalSeats}
                          placeholder="e.g. 18"
                          className={`form-input-field ${formErrors.bookedSeats ? "input-error" : ""}`}
                        />
                      </div>
                      {formErrors.bookedSeats && (
                        <span className="field-error-msg">{formErrors.bookedSeats}</span>
                      )}
                    </div>
                  </div>

                  {/* Real-time Available Seats Indicator */}
                  <div className="seats-calculation-banner">
                    <div className="calc-left">
                      <i className="bi bi-info-circle-fill" />
                      <span>Available Seats for Booking:</span>
                    </div>
                    <span
                      className={`calc-avail-pill ${
                        formAvailableSeats > 0 ? "positive" : "zero"
                      }`}
                    >
                      {formAvailableSeats} Seats Left
                    </span>
                  </div>
                </div>

                {/* 4. Trip Coordinator & Status */}
                <div className="trip-form-card">
                  <div className="trip-card-header">
                    <div className="form-badge-num">4</div>
                    <div>
                      <h3>Coordinator & Operations</h3>
                      <p>Designate point of contact and departure operational status.</p>
                    </div>
                  </div>

                  {/* Coordinator Quick Presets */}
                  <div className="form-group-item">
                    <label className="form-label-title">Quick Select Coordinator</label>
                    <div className="coord-presets-row">
                      {coordinatorPresets.map((preset) => (
                        <button
                          key={preset.name}
                          type="button"
                          className="coord-preset-chip"
                          onClick={() => handleApplyCoordinatorPreset(preset)}
                        >
                          + {preset.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Coordinator Name & Phone */}
                  <div className="form-grid-2">
                    <div className="form-group-item no-mb">
                      <label className="form-label-title" htmlFor="coordName">
                        Coordinator Name <span className="required-dot">*</span>
                      </label>
                      <div className="form-input-icon-wrap">
                        <i className="bi bi-person-badge" />
                        <input
                          type="text"
                          id="coordName"
                          value={formData.tripCoordinator.name}
                          onChange={(e) => handleCoordinatorChange("name", e.target.value)}
                          placeholder="e.g. Rohit Sharma"
                          className={`form-input-field ${formErrors.coordinatorName ? "input-error" : ""}`}
                        />
                      </div>
                      {formErrors.coordinatorName && (
                        <span className="field-error-msg">{formErrors.coordinatorName}</span>
                      )}
                    </div>

                    <div className="form-group-item no-mb">
                      <label className="form-label-title" htmlFor="coordPhone">
                        Phone / WhatsApp
                      </label>
                      <div className="form-input-icon-wrap">
                        <i className="bi bi-telephone" />
                        <input
                          type="text"
                          id="coordPhone"
                          value={formData.tripCoordinator.phone}
                          onChange={(e) => handleCoordinatorChange("phone", e.target.value)}
                          placeholder="+91 98765 12340"
                          className="form-input-field"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Status Selector */}
                  <div className="form-group-item" style={{ marginTop: "1rem" }}>
                    <label className="form-label-title" htmlFor="status">
                      Departure Status <span className="required-dot">*</span>
                    </label>
                    <select
                      id="status"
                      name="status"
                      value={formData.status}
                      onChange={handleInputChange}
                      className="form-input-field"
                    >
                      {tripStatusOptions.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Special Notes / Guidelines */}
                  <div className="form-group-item no-mb">
                    <label className="form-label-title" htmlFor="notes">
                      Departure Notes / Passenger Instructions
                    </label>
                    <textarea
                      id="notes"
                      name="notes"
                      rows={2}
                      value={formData.notes}
                      onChange={handleInputChange}
                      placeholder="e.g. Reporting time, luggage guidelines, identification documents..."
                      className="form-input-field"
                    />
                  </div>
                </div>

                {/* Form Footer Action Buttons */}
                <div className="form-footer-actions">
                  <button
                    type="button"
                    className="btn-secondary-white"
                    onClick={() => {
                      setEditingTripId(null);
                      setFormData(emptyForm);
                      setCurrentView("all-trips");
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary-red">
                    <i className="bi bi-check2-circle" />
                    <span>{editingTripId ? "Update Departure" : "Schedule Departure"}</span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      ) : (
        /* =========================================================================
           ALL UPCOMING TRIPS & DEPARTURES VIEW
           ========================================================================= */
        <div className="trips-list-view">
          {/* Top Header */}
          <div className="trips-header-row">
            <div className="trips-header-left">
              <h1 className="trips-header-title">
                Upcoming Trips & Departures
                <span className="title-badge">{tripsList.length} Scheduled</span>
              </h1>
              <p className="trips-header-subtitle">
                Manage upcoming batch departures, seat availability, pickup stations, and trip captains.
              </p>
            </div>
            <div className="trips-header-actions">
              <button
                type="button"
                className="btn-primary-red"
                onClick={() => {
                  setEditingTripId(null);
                  setFormData(emptyForm);
                  setCurrentView("add-trip");
                }}
              >
                <i className="bi bi-calendar-plus" />
                <span>Schedule New Trip</span>
              </button>
            </div>
          </div>

          {/* KPI Summary Banner */}
          <div className="trips-stats-grid">
            <div className="trip-stat-card">
              <div className="stat-icon-box stat-icon-blue">
                <i className="bi bi-calendar3" />
              </div>
              <div className="stat-content">
                <span className="stat-label">Total Departures</span>
                <span className="stat-value">{stats.total}</span>
                <span className="stat-meta">Across all packages</span>
              </div>
            </div>

            <div className="trip-stat-card">
              <div className="stat-icon-box stat-icon-green">
                <i className="bi bi-ticket-perforated-fill" />
              </div>
              <div className="stat-content">
                <span className="stat-label">Open for Booking</span>
                <span className="stat-value">{stats.openTrips}</span>
                <span className="stat-meta">{stats.fillingFast} Filling Fast</span>
              </div>
            </div>

            <div className="trip-stat-card">
              <div className="stat-icon-box stat-icon-amber">
                <i className="bi bi-people-fill" />
              </div>
              <div className="stat-content">
                <span className="stat-label">Seat Occupancy</span>
                <span className="stat-value">{stats.occupancyRate}%</span>
                <span className="stat-meta">
                  {stats.totalBooked} / {stats.totalCapacity} seats booked
                </span>
              </div>
            </div>

            <div className="trip-stat-card">
              <div className="stat-icon-box stat-icon-purple">
                <i className="bi bi-currency-rupee" />
              </div>
              <div className="stat-content">
                <span className="stat-label">Pipeline Revenue</span>
                <span className="stat-value">₹{stats.revenue.toLocaleString("en-IN")}</span>
                <span className="stat-meta">From booked seats</span>
              </div>
            </div>
          </div>

          {/* Toolbar: Search, Status Tabs, Package filter, View Mode */}
          <div className="trips-toolbar-wrapper">
            <div className="toolbar-top-row">
              {/* Status Filter Tabs */}
              <div className="status-tabs-list">
                {["All", "Open", "Filling Fast", "Sold Out", "Completed", "Cancelled"].map(
                  (status) => {
                    const count =
                      status === "All"
                        ? tripsList.length
                        : tripsList.filter((t) => t.status === status).length;
                    return (
                      <button
                        key={status}
                        type="button"
                        className={`status-tab-btn ${statusFilter === status ? "active" : ""}`}
                        onClick={() => setStatusFilter(status)}
                      >
                        <span>{status}</span>
                        <span className="status-tab-badge">{count}</span>
                      </button>
                    );
                  }
                )}
              </div>

              {/* View Mode Switcher */}
              <div className="view-mode-toggle">
                <button
                  type="button"
                  className={`view-toggle-btn ${viewMode === "cards" ? "active" : ""}`}
                  onClick={() => setViewMode("cards")}
                  title="Card Grid View"
                >
                  <i className="bi bi-grid" />
                  <span>Cards</span>
                </button>
                <button
                  type="button"
                  className={`view-toggle-btn ${viewMode === "table" ? "active" : ""}`}
                  onClick={() => setViewMode("table")}
                  title="Table View"
                >
                  <i className="bi bi-table" />
                  <span>Table</span>
                </button>
              </div>
            </div>

            <div className="toolbar-bottom-row">
              {/* Live Search */}
              <div className="trips-search-box">
                <i className="bi bi-search trips-search-icon" />
                <input
                  type="text"
                  placeholder="Search package, batch code, pickup, coordinator..."
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  className="trips-search-input"
                />
              </div>

              {/* Package Dropdown Filter */}
              <select
                value={packageFilter}
                onChange={(e) => setPackageFilter(e.target.value)}
                className="filter-select"
              >
                <option value="All">All Packages</option>
                {uniquePackageNames.map((pkg) => (
                  <option key={pkg} value={pkg}>
                    {pkg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Trips Content */}
          {filteredTrips.length === 0 ? (
            <div className="trips-empty-state">
              <div className="empty-icon-circle">
                <i className="bi bi-calendar-x" />
              </div>
              <h3>No scheduled departures found</h3>
              <p>Try changing your search terms or filters, or schedule a new upcoming departure.</p>
              <button
                type="button"
                className="btn-primary-red"
                onClick={() => {
                  setStatusFilter("All");
                  setPackageFilter("All");
                  setLocalSearch("");
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : viewMode === "cards" ? (
            /* =========================================================
               CARDS VIEW (Visual Website-style Cards)
               ========================================================= */
            <div className="trips-cards-grid">
              {filteredTrips.map((trip) => {
                const occupancyPercent =
                  trip.totalSeats > 0
                    ? Math.round((trip.bookedSeats / trip.totalSeats) * 100)
                    : 0;

                return (
                  <div key={trip.id} className="trip-card-item">
                    {/* Hero Header */}
                    <div className="trip-card-hero">
                      <img src={trip.image} alt={trip.packageName} className="trip-card-img" />
                      <div className="trip-card-hero-gradient" />

                      {/* Status Badge */}
                      <div className="trip-card-status-badge">
                        <span className={`status-pill ${getStatusClass(trip.status)}`}>
                          <span className="status-dot" />
                          {trip.status}
                        </span>
                      </div>

                      {/* Batch Code */}
                      <span className="trip-card-batch-code">{trip.batchCode}</span>

                      {/* Destination & Title */}
                      <div className="trip-card-hero-info">
                        <span className="trip-card-destination-tag">
                          <i className="bi bi-geo-alt-fill" /> {trip.destination}
                        </span>
                        <h3 className="trip-card-pkg-name">{trip.packageName}</h3>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="trip-card-body">
                      {/* Dates Timeline */}
                      <div className="trip-dates-timeline">
                        <div className="date-col">
                          <span className="date-label">Departs</span>
                          <span className="date-val">{formatDateDisplay(trip.departureDate)}</span>
                          <span className="date-time">{trip.departureTime || "Evening"}</span>
                        </div>
                        <div className="date-divider">
                          <span className="duration-badge">{trip.duration}</span>
                          <i className="bi bi-arrow-right" />
                        </div>
                        <div className="date-col" style={{ textAlign: "right" }}>
                          <span className="date-label">Returns</span>
                          <span className="date-val">{formatDateDisplay(trip.returnDate)}</span>
                          <span className="date-time">{trip.returnTime || "Morning"}</span>
                        </div>
                      </div>

                      {/* Pickup & Coordinator */}
                      <div className="trip-details-list">
                        <div className="trip-detail-item">
                          <i className="bi bi-pin-map-fill" />
                          <span>
                            Pickup: <strong>{trip.pickupLocation}</strong>
                          </span>
                        </div>
                        <div className="trip-detail-item">
                          <i className="bi bi-person-badge" />
                          <span>
                            Captain: <strong>{trip.tripCoordinator.name}</strong>{" "}
                            <span style={{ color: "#64748b" }}>({trip.tripCoordinator.phone})</span>
                          </span>
                        </div>
                        {trip.bookingDeadline && (
                          <div className="trip-detail-item">
                            <i className="bi bi-alarm" />
                            <span>
                              Closes:{" "}
                              <strong>
                                {new Date(trip.bookingDeadline).toLocaleString("en-IN", {
                                  day: "2-digit",
                                  month: "short",
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </strong>
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Seats Utilization Bar */}
                      <div className="seats-gauge-block">
                        <div className="seats-gauge-header">
                          <span>
                            Booked: <strong>{trip.bookedSeats}</strong> / {trip.totalSeats} seats
                          </span>
                          <span
                            className="seats-status-text"
                            style={{
                              color:
                                trip.availableSeats === 0
                                  ? "#dc2626"
                                  : trip.availableSeats <= 5
                                  ? "#d97706"
                                  : "#059669",
                            }}
                          >
                            {trip.availableSeats === 0
                              ? "Sold Out"
                              : `${trip.availableSeats} Seats Left`}
                          </span>
                        </div>
                        <div className="seats-gauge-bar">
                          <div
                            className={`seats-gauge-fill ${getStatusClass(trip.status)}`}
                            style={{ width: `${occupancyPercent}%` }}
                          />
                        </div>
                        <div className="seats-quick-stepper">
                          <span style={{ fontSize: "0.72rem", color: "#64748b", marginRight: "auto" }}>
                            Quick seat adjust:
                          </span>
                          <button
                            type="button"
                            className="stepper-btn"
                            disabled={trip.bookedSeats <= 0}
                            onClick={() => handleQuickSeatChange(trip.id, -1)}
                            title="Decrease booked seats"
                          >
                            -
                          </button>
                          <button
                            type="button"
                            className="stepper-btn"
                            disabled={trip.bookedSeats >= trip.totalSeats}
                            onClick={() => handleQuickSeatChange(trip.id, +1)}
                            title="Increase booked seats"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Footer: Price & Quick Action buttons */}
                      <div className="trip-card-footer">
                        <div className="trip-card-price-box">
                          <span className="trip-card-price-label">Price / Seat</span>
                          <div>
                            <span className="trip-card-price-amount">
                              ₹{trip.price.toLocaleString("en-IN")}
                            </span>
                            {trip.originalPrice && (
                              <span className="trip-card-price-original">
                                ₹{trip.originalPrice.toLocaleString("en-IN")}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="trip-card-actions">
                          <button
                            type="button"
                            className="btn-icon-action primary"
                            onClick={() => setSelectedManifestTrip(trip)}
                            title="View Departure Manifest & Details"
                          >
                            <i className="bi bi-file-earmark-text" />
                          </button>
                          <button
                            type="button"
                            className="btn-icon-action"
                            onClick={() => handleDuplicateTrip(trip)}
                            title="Duplicate Departure (Next Week)"
                          >
                            <i className="bi bi-copy" />
                          </button>
                          <button
                            type="button"
                            className="btn-icon-action"
                            onClick={() => handleEditTrip(trip)}
                            title="Edit Departure"
                          >
                            <i className="bi bi-pencil" />
                          </button>
                          <button
                            type="button"
                            className="btn-icon-action delete"
                            onClick={() => handleDeleteTrip(trip.id, trip.batchCode)}
                            title="Delete Departure"
                          >
                            <i className="bi bi-trash" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* =========================================================
               TABLE VIEW (Dense Operations Grid)
               ========================================================= */
            <div className="trips-table-card">
              <div className="trips-table-wrapper">
                <table className="trips-custom-table">
                  <thead>
                    <tr>
                      <th>Batch</th>
                      <th>Package & Destination</th>
                      <th>Departure Date</th>
                      <th>Return Date</th>
                      <th>Pickup Location</th>
                      <th>Price</th>
                      <th>Seat Capacity</th>
                      <th>Coordinator</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTrips.map((trip) => {
                      const occupancyPercent =
                        trip.totalSeats > 0
                          ? Math.round((trip.bookedSeats / trip.totalSeats) * 100)
                          : 0;

                      return (
                        <tr key={trip.id}>
                          <td>
                            <span className="table-batch-pill">{trip.batchCode}</span>
                          </td>
                          <td>
                            <div className="table-pkg-cell">
                              <img
                                src={trip.image}
                                alt={trip.packageName}
                                className="table-pkg-img"
                              />
                              <div>
                                <span className="table-pkg-name">{trip.packageName}</span>
                                <span className="table-pkg-dest">
                                  <i className="bi bi-geo-alt-fill" style={{ color: "#e11d48" }} />
                                  {trip.destination} • {trip.duration}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <strong>{formatDateDisplay(trip.departureDate)}</strong>
                            <div style={{ fontSize: "0.72rem", color: "#64748b" }}>
                              {trip.departureTime}
                            </div>
                          </td>
                          <td>
                            <strong>{formatDateDisplay(trip.returnDate)}</strong>
                            <div style={{ fontSize: "0.72rem", color: "#64748b" }}>
                              {trip.returnTime}
                            </div>
                          </td>
                          <td>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                              <i className="bi bi-pin-map" style={{ color: "#2563eb" }} />
                              {trip.pickupLocation}
                            </span>
                          </td>
                          <td>
                            <strong style={{ color: "#0f172a" }}>
                              ₹{trip.price.toLocaleString("en-IN")}
                            </strong>
                            {trip.originalPrice && (
                              <div
                                style={{
                                  fontSize: "0.72rem",
                                  color: "#94a3b8",
                                  textDecoration: "line-through",
                                }}
                              >
                                ₹{trip.originalPrice.toLocaleString("en-IN")}
                              </div>
                            )}
                          </td>
                          <td className="table-seats-cell">
                            <div className="table-seats-ratio">
                              <span>
                                {trip.bookedSeats}/{trip.totalSeats}
                              </span>
                              <strong
                                style={{
                                  color:
                                    trip.availableSeats === 0
                                      ? "#dc2626"
                                      : trip.availableSeats <= 5
                                      ? "#d97706"
                                      : "#059669",
                                }}
                              >
                                {trip.availableSeats} left
                              </strong>
                            </div>
                            <div className="table-seats-bar">
                              <div
                                className={`table-seats-fill ${getStatusClass(trip.status)}`}
                                style={{
                                  width: `${occupancyPercent}%`,
                                  background:
                                    trip.availableSeats === 0
                                      ? "#ef4444"
                                      : trip.availableSeats <= 5
                                      ? "#f59e0b"
                                      : "#10b981",
                                }}
                              />
                            </div>
                          </td>
                          <td>
                            <div>
                              <strong>{trip.tripCoordinator.name}</strong>
                              <div style={{ fontSize: "0.72rem", color: "#64748b" }}>
                                {trip.tripCoordinator.phone}
                              </div>
                            </div>
                          </td>
                          <td>
                            <select
                              value={trip.status}
                              onChange={(e) => handleQuickStatusChange(trip.id, e.target.value)}
                              className={`status-dropdown-compact ${getStatusClass(trip.status)}`}
                            >
                              {tripStatusOptions.map((st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            <div style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                              <button
                                type="button"
                                className="btn-icon-action primary"
                                onClick={() => setSelectedManifestTrip(trip)}
                                title="View Manifest"
                              >
                                <i className="bi bi-file-earmark-text" />
                              </button>
                              <button
                                type="button"
                                className="btn-icon-action"
                                onClick={() => handleDuplicateTrip(trip)}
                                title="Duplicate"
                              >
                                <i className="bi bi-copy" />
                              </button>
                              <button
                                type="button"
                                className="btn-icon-action"
                                onClick={() => handleEditTrip(trip)}
                                title="Edit"
                              >
                                <i className="bi bi-pencil" />
                              </button>
                              <button
                                type="button"
                                className="btn-icon-action delete"
                                onClick={() => handleDeleteTrip(trip.id, trip.batchCode)}
                                title="Delete"
                              >
                                <i className="bi bi-trash" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* =========================================================
         TRIP MANIFEST / DETAILS MODAL
         ========================================================= */}
      {selectedManifestTrip && (
        <div
          className="modal-backdrop-overlay"
          onClick={() => setSelectedManifestTrip(null)}
        >
          <div
            className="modal-dialog-box"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-dialog-header">
              <div>
                <h3 className="modal-dialog-title">Departure Manifest</h3>
                <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
                  Batch Code: {selectedManifestTrip.batchCode}
                </span>
              </div>
              <button
                type="button"
                className="modal-close-btn"
                onClick={() => setSelectedManifestTrip(null)}
              >
                ✕
              </button>
            </div>

            <div className="modal-dialog-body">
              <div className="manifest-hero-card">
                <img
                  src={selectedManifestTrip.image}
                  alt={selectedManifestTrip.packageName}
                />
                <div>
                  <h4 style={{ margin: "0 0 4px 0", color: "#0f172a" }}>
                    {selectedManifestTrip.packageName}
                  </h4>
                  <div style={{ fontSize: "0.8rem", color: "#64748b", marginBottom: 6 }}>
                    {selectedManifestTrip.destination} • {selectedManifestTrip.duration}
                  </div>
                  <span className={`status-pill ${getStatusClass(selectedManifestTrip.status)}`}>
                    <span className="status-dot" />
                    {selectedManifestTrip.status}
                  </span>
                </div>
              </div>

              <div className="manifest-grid">
                <div className="manifest-item">
                  <span className="manifest-item-label">Departure</span>
                  <span className="manifest-item-val">
                    {formatDateDisplay(selectedManifestTrip.departureDate)} at {selectedManifestTrip.departureTime}
                  </span>
                </div>
                <div className="manifest-item">
                  <span className="manifest-item-label">Return</span>
                  <span className="manifest-item-val">
                    {formatDateDisplay(selectedManifestTrip.returnDate)} at {selectedManifestTrip.returnTime}
                  </span>
                </div>
                <div className="manifest-item">
                  <span className="manifest-item-label">Boarding Station</span>
                  <span className="manifest-item-val">{selectedManifestTrip.pickupLocation}</span>
                </div>
                <div className="manifest-item">
                  <span className="manifest-item-label">Vehicle Assigned</span>
                  <span className="manifest-item-val">{selectedManifestTrip.vehicleType || "Volvo AC Semi-Sleeper"}</span>
                </div>
                <div className="manifest-item">
                  <span className="manifest-item-label">Seat Inventory</span>
                  <span className="manifest-item-val">
                    {selectedManifestTrip.bookedSeats} Booked / {selectedManifestTrip.totalSeats} Total ({selectedManifestTrip.availableSeats} Available)
                  </span>
                </div>
                <div className="manifest-item">
                  <span className="manifest-item-label">Batch Price</span>
                  <span className="manifest-item-val" style={{ color: "#e11d48" }}>
                    ₹{selectedManifestTrip.price.toLocaleString("en-IN")} per traveller
                  </span>
                </div>
                <div className="manifest-item">
                  <span className="manifest-item-label">Trip Coordinator</span>
                  <span className="manifest-item-val">
                    {selectedManifestTrip.tripCoordinator.name} ({selectedManifestTrip.tripCoordinator.phone})
                  </span>
                </div>
                <div className="manifest-item">
                  <span className="manifest-item-label">Booking Deadline</span>
                  <span className="manifest-item-val">
                    {selectedManifestTrip.bookingDeadline
                      ? new Date(selectedManifestTrip.bookingDeadline).toLocaleString("en-IN")
                      : "48 hours prior"}
                  </span>
                </div>
              </div>

              {selectedManifestTrip.notes && (
                <div
                  style={{
                    background: "#fffbeb",
                    border: "1px solid #fef3c7",
                    borderRadius: "8px",
                    padding: "10px 14px",
                    fontSize: "0.825rem",
                    color: "#92400e",
                  }}
                >
                  <strong>Passenger Notice: </strong>
                  {selectedManifestTrip.notes}
                </div>
              )}
            </div>

            <div className="modal-dialog-footer">
              <button
                type="button"
                className="btn-secondary-white"
                onClick={() => window.print()}
              >
                <i className="bi bi-printer" />
                <span>Print Manifest</span>
              </button>
              <button
                type="button"
                className="btn-primary-red"
                onClick={() => {
                  triggerToast("Traveller passenger list exported to CSV");
                  setSelectedManifestTrip(null);
                }}
              >
                <i className="bi bi-download" />
                <span>Export Passenger CSV</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UpcomingTripsView;
