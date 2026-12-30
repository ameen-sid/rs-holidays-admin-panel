import { useState, useMemo, useEffect, useCallback } from "react";
import { bookingsApi, packagesApi } from "../services/api";
import "../styles/Bookings.css";

const statusBadgeClasses = {
  OPEN: "badge-status-confirmed",
  FAST_FILLING: "badge-status-payment-pending",
  FULL: "badge-status-cancelled",
  COMPLETED: "badge-status-completed",
  CANCELLED: "badge-status-cancelled",
};

const statusDisplayLabels = {
  OPEN: "Open",
  FAST_FILLING: "Fast Filling",
  FULL: "Fully Booked",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export function BookingsView({ currentView, setCurrentView, searchQuery: globalSearch = "" }) {
  // Master Bookings state from API
  const [bookings, setBookings] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters & Search
  const [localSearch, setLocalSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [tripTypeFilter, setTripTypeFilter] = useState("All"); // All, Weekend, LastMinute
  const [selectedPackageFilter, setSelectedPackageFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Active Selections
  const [viewingBooking, setViewingBooking] = useState(null);
  const [manifestData, setManifestData] = useState(null);
  const [manifestLoading, setManifestLoading] = useState(false);

  useEffect(() => {
    if (!viewingBooking?.id) {
      setManifestData(null);
      return;
    }
    let active = true;
    setManifestLoading(true);
    bookingsApi
      .getManifest(viewingBooking.id)
      .then((res) => {
        if (active) setManifestData(res?.data || null);
      })
      .catch(() => {
        if (active) setManifestData(null);
      })
      .finally(() => {
        if (active) setManifestLoading(false);
      });
    return () => {
      active = false;
    };
  }, [viewingBooking]);
  const [editingBooking, setEditingBooking] = useState(null);
  const [deleteModalBooking, setDeleteModalBooking] = useState(null);

  // Form State for Create / Edit
  const initialFormData = {
    packageId: "",
    departureTime: "",
    departurePlace: "",
    arrivalTime: "",
    arrivalPlace: "",
    captianName: "",
    vehicleNumber: "",
    vehicleName: "",
    totalSeats: 12,
    bookedSeats: 0,
    isWeekendTrip: false,
    isLastMinute: false,
    status: "OPEN",
    tripPrice: "",
  };

  const [formData, setFormData] = useState(initialFormData);
  const [submitting, setSubmitting] = useState(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState("");
  const [showToast, setShowToast] = useState(false);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3500);
  };

  // Fetch all packages for dropdown and filters
  const loadPackages = useCallback(async () => {
    try {
      const res = await packagesApi.getAll({ limit: 100 });
      const pkgList = Array.isArray(res.data) ? res.data : [];
      setPackages(pkgList);
      if (pkgList.length > 0 && !formData.packageId) {
        setFormData((prev) => ({
          ...prev,
          packageId: pkgList[0].id,
          departurePlace: pkgList[0].fromPlace || "",
          arrivalPlace: pkgList[0].toPlace || "",
          tripPrice: pkgList[0].prices ?? "",
        }));
      }
    } catch (err) {
      console.error("Failed to fetch packages for booking dropdown:", err);
    }
  }, []);

  // Fetch real bookings from backend API
  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await bookingsApi.getAll({ limit: 100 });
      const bookingList = Array.isArray(res.data) ? res.data : [];
      setBookings(bookingList);
    } catch (err) {
      console.error("Failed to fetch package bookings:", err);
      setError(err.message || "Failed to load scheduled departures");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPackages();
    loadBookings();
  }, [loadPackages, loadBookings]);

  // Reset edit state when leaving edit mode or opening a fresh add-departure form
  useEffect(() => {
    if (currentView === "all-departures") {
      setEditingBooking(null);
    } else if ((currentView === "add-departure" || currentView === "add-booking") && !editingBooking) {
      setFormData((prev) => ({
        ...prev,
        bookedSeats: 0,
      }));
    }
  }, [currentView, editingBooking]);

  // Combined search term
  const effectiveSearch = (globalSearch || localSearch).trim().toLowerCase();

  // Filtered Bookings in-memory
  const filteredBookings = useMemo(() => {
    return bookings.filter((item) => {
      // Status Filter
      if (statusFilter !== "All" && item.status !== statusFilter) {
        return false;
      }
      // Trip Type Filter
      if (tripTypeFilter === "Weekend" && !item.isWeekendTrip) return false;
      if (tripTypeFilter === "LastMinute" && !item.isLastMinute) return false;

      // Package Filter
      if (selectedPackageFilter !== "All" && String(item.packageId) !== String(selectedPackageFilter)) {
        return false;
      }

      // Search term
      if (effectiveSearch) {
        const idMatch = String(item.id).includes(effectiveSearch);
        const pkgMatch = (item.package?.packageName || "").toLowerCase().includes(effectiveSearch);
        const captainMatch = (item.captianName || "").toLowerCase().includes(effectiveSearch);
        const vehicleMatch =
          (item.vehicleName || "").toLowerCase().includes(effectiveSearch) ||
          (item.vehicleNumber || "").toLowerCase().includes(effectiveSearch);
        const depPlaceMatch = (item.departurePlace || "").toLowerCase().includes(effectiveSearch);
        const arrPlaceMatch = (item.arrivalPlace || "").toLowerCase().includes(effectiveSearch);

        return idMatch || pkgMatch || captainMatch || vehicleMatch || depPlaceMatch || arrPlaceMatch;
      }
      return true;
    });
  }, [bookings, statusFilter, tripTypeFilter, selectedPackageFilter, effectiveSearch]);

  // Pagination
  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage) || 1;
  const paginatedBookings = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredBookings.slice(start, start + itemsPerPage);
  }, [filteredBookings, currentPage, itemsPerPage]);

  // KPI Calculations
  const kpiStats = useMemo(() => {
    const totalDepartures = bookings.length;
    const openTrips = bookings.filter((b) => b.status === "OPEN" || b.status === "FAST_FILLING").length;
    const weekendTrips = bookings.filter((b) => b.isWeekendTrip).length;
    const totalSeats = bookings.reduce((sum, b) => sum + (b.totalSeats || 0), 0);
    const totalBookedSeats = bookings.reduce((sum, b) => sum + (b.bookedSeats || 0), 0);
    const occupancyPercent = totalSeats > 0 ? Math.round((totalBookedSeats / totalSeats) * 100) : 0;
    return { totalDepartures, openTrips, weekendTrips, totalSeats, totalBookedSeats, occupancyPercent };
  }, [bookings]);

  // Navigate to Create Page
  const handleOpenCreatePage = () => {
    const defaultPkg = packages[0] || {};
    const now = new Date();
    const defaultDep = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const defaultArr = new Date(defaultDep.getTime() + 3 * 24 * 60 * 60 * 1000);

    setEditingBooking(null);
    setFormData({
      packageId: defaultPkg.id || "",
      departureTime: "",
      departurePlace: defaultPkg.fromPlace || "",
      arrivalTime: "",
      arrivalPlace: defaultPkg.toPlace || "",
      captianName: "",
      vehicleNumber: "",
      vehicleName: "",
      totalSeats: "",
      bookedSeats: 0,
      isWeekendTrip: false,
      isLastMinute: false,
      status: "OPEN",
      tripPrice: defaultPkg.prices ?? "",
    });
    if (setCurrentView) setCurrentView("add-departure");
  };

  // Open Edit Page
  const handleOpenEditPage = (booking) => {
    setEditingBooking(booking);
    setFormData({
      packageId: booking.packageId,
      departureTime: booking.departureTime ? new Date(booking.departureTime).toISOString().slice(0, 16) : "",
      departurePlace: booking.departurePlace || "",
      arrivalTime: booking.arrivalTime ? new Date(booking.arrivalTime).toISOString().slice(0, 16) : "",
      arrivalPlace: booking.arrivalPlace || "",
      captianName: booking.captianName || "",
      vehicleNumber: booking.vehicleNumber || "",
      vehicleName: booking.vehicleName || "",
      totalSeats: booking.totalSeats || 10,
      bookedSeats: booking.bookedSeats || 0,
      isWeekendTrip: Boolean(booking.isWeekendTrip),
      isLastMinute: Boolean(booking.isLastMinute),
      status: booking.status || "OPEN",
      tripPrice: booking.tripPrice || booking.package?.prices || "",
    });
    if (setCurrentView) setCurrentView("add-departure");
  };

  // Return to list view
  const handleBackToList = () => {
    setEditingBooking(null);
    if (setCurrentView) setCurrentView("all-departures");
  };

  // Submit Create or Edit Booking Departure
  const handleSubmitBooking = async (e) => {
    e.preventDefault();
    if (!formData.packageId) {
      alert("Please select a package.");
      return;
    }
    if (!formData.departureTime || !formData.arrivalTime) {
      alert("Please specify departure and arrival date/time.");
      return;
    }
    if (new Date(formData.arrivalTime) <= new Date(formData.departureTime)) {
      alert("Arrival time must be after departure time.");
      return;
    }
    if (Number(formData.bookedSeats) > Number(formData.totalSeats)) {
      alert("Booked seats cannot exceed total seats.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        packageId: Number(formData.packageId),
        departureTime: new Date(formData.departureTime).toISOString(),
        departurePlace: formData.departurePlace.trim(),
        arrivalTime: new Date(formData.arrivalTime).toISOString(),
        arrivalPlace: formData.arrivalPlace.trim(),
        captianName: formData.captianName.trim(),
        vehicleNumber: formData.vehicleNumber.trim(),
        vehicleName: formData.vehicleName.trim(),
        totalSeats: Number(formData.totalSeats),
        bookedSeats: editingBooking ? Number(formData.bookedSeats || 0) : 0,
        isWeekendTrip: Boolean(formData.isWeekendTrip),
        isLastMinute: Boolean(formData.isLastMinute),
        status: formData.status,
        tripPrice: formData.tripPrice ? Number(formData.tripPrice) : null,
      };

      if (editingBooking) {
        await bookingsApi.update(editingBooking.id, payload);
        triggerToast(`Trip Departure #${editingBooking.id} updated successfully!`);
      } else {
        await bookingsApi.create(payload);
        triggerToast("New Package Departure scheduled successfully!");
      }

      handleBackToList();
      await loadBookings();
    } catch (err) {
      console.error("Booking save error:", err);
      alert(err.message || "Failed to save booking");
    } finally {
      setSubmitting(false);
    }
  };

  // Quick Status Update
  const handleQuickStatusChange = async (bookingId, newStatus) => {
    try {
      await bookingsApi.update(bookingId, { status: newStatus });
      triggerToast(`Departure #${bookingId} status changed to ${newStatus}`);
      await loadBookings();
    } catch (err) {
      alert(err.message || "Failed to update status");
    }
  };

  // Delete Booking
  const handleDeleteBooking = async () => {
    if (!deleteModalBooking) return;
    try {
      await bookingsApi.delete(deleteModalBooking.id);
      triggerToast(`Departure #${deleteModalBooking.id} deleted successfully.`);
      setDeleteModalBooking(null);
      await loadBookings();
    } catch (err) {
      alert(err.message || "Failed to delete booking");
    }
  };

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "N/A";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const isCreateOrEditMode =
    currentView === "add-departure" || currentView === "add-booking" || editingBooking !== null;

  return (
    <div className="bookings-page-container">
      {/* Toast Feedback */}
      {showToast && (
        <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 9999 }}>
          <div className="toast show align-items-center text-white bg-dark border-0 shadow-lg" role="alert">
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
          PAGE 1: DEDICATED ADD / EDIT DEPARTURE PAGE (NOT A MODAL)
          ========================================================= */}
      {isCreateOrEditMode ? (
        <div className="add-booking-page-section">
          {/* Breadcrumb & Header Banner */}
          <div className="pdf-preset-banner">
            <nav className="pkg-breadcrumb" aria-label="breadcrumb">
              <span style={{ cursor: "pointer" }} onClick={handleBackToList}>
                Upcoming Departures
              </span>
              <span>&gt;</span>
              <span className="active">
                {editingBooking ? `Edit Departure #${editingBooking.id}` : "Schedule New Departure"}
              </span>
            </nav>

            <div className="pkg-header-row">
              <div>
                <h1 className="pkg-header-title">
                  {editingBooking ? `Edit Departure #${editingBooking.id}` : "Schedule Upcoming Departure"}
                </h1>
                <p className="pkg-header-subtitle">
                  {editingBooking
                    ? "Update departure details, fleet vehicle, captain, or seat occupancy."
                    : "Schedule a new upcoming departure linked to a package with dedicated fleet, captain, and seating inventory."}
                </p>
              </div>
              <button type="button" className="back-to-packages-btn" onClick={handleBackToList}>
                <i className="bi bi-arrow-left" />
                <span>Back to Upcoming Departures</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmitBooking}>
            <div className="row g-4 mb-4">
              {/* Left Column: Route & Timings */}
              <div className="col-lg-7">
                {/* Section 1: Package & Route */}
                <div className="card border-0 shadow-sm rounded-3 mb-4">
                  <div className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2">
                    <span
                      className="badge rounded-circle bg-danger text-white d-flex align-items-center justify-content-center"
                      style={{ width: "26px", height: "26px", fontSize: "0.85rem" }}
                    >
                      1
                    </span>
                    <h5 className="fw-bold mb-0 text-dark">Package & Route Selection</h5>
                  </div>
                  <div className="card-body p-4">
                    <div className="mb-3">
                      <label className="form-label fw-bold text-dark">
                        Select Holiday Package <span className="text-danger">*</span>
                      </label>
                      <select
                        className="form-select"
                        required
                        value={formData.packageId}
                        onChange={(e) => {
                          const sel = packages.find((p) => String(p.id) === String(e.target.value));
                          setFormData((prev) => ({
                            ...prev,
                            packageId: e.target.value,
                            departurePlace: sel?.fromPlace || prev.departurePlace,
                            arrivalPlace: sel?.toPlace || prev.arrivalPlace,
                            tripPrice: sel?.prices || prev.tripPrice,
                          }));
                        }}
                      >
                        <option value="">-- Choose a Holiday Package --</option>
                        {packages.map((pkg) => (
                          <option key={pkg.id} value={pkg.id}>
                            {pkg.packageName} ({pkg.toPlace || pkg.state}) - ₹{pkg.prices?.toLocaleString("en-IN")}
                          </option>
                        ))}
                      </select>
                      <div className="form-text text-muted">
                        Selecting a package will automatically pre-fill origin, destination, and default price.
                      </div>
                    </div>

                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label fw-bold">Departure Pickup Point *</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="e.g. Majnu Ka Tilla, Delhi / Airport T3"
                          required
                          value={formData.departurePlace}
                          onChange={(e) => setFormData({ ...formData, departurePlace: e.target.value })}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-bold">Arrival Drop Point *</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="e.g. Mall Road Manali / Dal Lake Gate 2"
                          required
                          value={formData.arrivalPlace}
                          onChange={(e) => setFormData({ ...formData, arrivalPlace: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 2: Date & Time Schedule */}
                <div className="card border-0 shadow-sm rounded-3">
                  <div className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2">
                    <span
                      className="badge rounded-circle bg-danger text-white d-flex align-items-center justify-content-center"
                      style={{ width: "26px", height: "26px", fontSize: "0.85rem" }}
                    >
                      2
                    </span>
                    <h5 className="fw-bold mb-0 text-dark">Schedule & Timings</h5>
                  </div>
                  <div className="card-body p-4">
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label fw-bold">Departure Date & Time *</label>
                        <input
                          type="datetime-local"
                          className="form-control"
                          required
                          value={formData.departureTime}
                          onChange={(e) => setFormData({ ...formData, departureTime: e.target.value })}
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-bold">Arrival Date & Time *</label>
                        <input
                          type="datetime-local"
                          className="form-control"
                          required
                          value={formData.arrivalTime}
                          onChange={(e) => setFormData({ ...formData, arrivalTime: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Fleet, Inventory & Settings */}
              <div className="col-lg-5">
                {/* Section 3: Fleet & Captain Allocation */}
                <div className="card border-0 shadow-sm rounded-3 mb-4">
                  <div className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2">
                    <span
                      className="badge rounded-circle bg-danger text-white d-flex align-items-center justify-content-center"
                      style={{ width: "26px", height: "26px", fontSize: "0.85rem" }}
                    >
                      3
                    </span>
                    <h5 className="fw-bold mb-0 text-dark">Captain & Fleet Vehicle</h5>
                  </div>
                  <div className="card-body p-4">
                    <div className="mb-3">
                      <label className="form-label fw-bold">Captain / Driver Name *</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. Captain Rajesh Sharma"
                        required
                        value={formData.captianName}
                        onChange={(e) => setFormData({ ...formData, captianName: e.target.value })}
                      />
                    </div>
                    <div className="mb-3">
                      <label className="form-label fw-bold">Vehicle Model / Type *</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. Toyota Innova Crysta / Volvo Semi-Sleeper"
                        required
                        value={formData.vehicleName}
                        onChange={(e) => setFormData({ ...formData, vehicleName: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="form-label fw-bold">Vehicle Number Plate *</label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="e.g. DL-01-AB-1234"
                        required
                        value={formData.vehicleNumber}
                        onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                {/* Section 4: Inventory, Pricing & Categorization */}
                <div className="card border-0 shadow-sm rounded-3">
                  <div className="card-header bg-white py-3 border-bottom d-flex align-items-center gap-2">
                    <span
                      className="badge rounded-circle bg-danger text-white d-flex align-items-center justify-content-center"
                      style={{ width: "26px", height: "26px", fontSize: "0.85rem" }}
                    >
                      4
                    </span>
                    <h5 className="fw-bold mb-0 text-dark">Seats, Price & Status</h5>
                  </div>
                  <div className="card-body p-4">
                    <div className="row g-3 mb-3">
                      <div className="col-6">
                        <label className="form-label fw-bold">Total Capacity *</label>
                        <input
                          type="number"
                          className="form-control"
                          min="1"
                          required
                          value={formData.totalSeats}
                          onChange={(e) => setFormData({ ...formData, totalSeats: e.target.value })}
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label fw-bold">
                          Booked Seats <small className="text-muted fw-normal">(Auto-derived)</small>
                        </label>
                        <input
                          type="number"
                          className="form-control bg-light"
                          min="0"
                          value={formData.bookedSeats}
                          readOnly
                          disabled
                          title="Derived automatically from confirmed & pending customer bookings"
                        />
                      </div>
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold">Trip Price Per Seat (₹)</label>
                      <input
                        type="number"
                        className="form-control"
                        placeholder="e.g. 15000"
                        value={formData.tripPrice}
                        onChange={(e) => setFormData({ ...formData, tripPrice: e.target.value })}
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-bold">Departure Status</label>
                      <select
                        className="form-select"
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      >
                        <option value="OPEN">OPEN (Accepting Bookings)</option>
                        <option value="FAST_FILLING">FAST FILLING (Few Seats Left)</option>
                        <option value="FULL">FULL (Sold Out)</option>
                        <option value="COMPLETED">COMPLETED (Trip Finished)</option>
                        <option value="CANCELLED">CANCELLED</option>
                      </select>
                    </div>

                    <div className="pt-2 border-top">
                      <div className="form-check form-switch mb-2">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="isWeekendTripToggle"
                          checked={formData.isWeekendTrip}
                          onChange={(e) => setFormData({ ...formData, isWeekendTrip: e.target.checked })}
                        />
                        <label className="form-check-label fw-semibold" htmlFor="isWeekendTripToggle">
                          <i className="bi bi-calendar2-week text-primary me-1" /> Weekend Getaway Trip
                        </label>
                      </div>

                      <div className="form-check form-switch">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          id="isLastMinuteToggle"
                          checked={formData.isLastMinute}
                          onChange={(e) => setFormData({ ...formData, isLastMinute: e.target.checked })}
                        />
                        <label className="form-check-label fw-semibold" htmlFor="isLastMinuteToggle">
                          <i className="bi bi-lightning-charge-fill text-warning me-1" /> Last Minute Departure
                        </label>
                      </div>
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
                className="btn btn-danger px-4"
                style={{ backgroundColor: "#e11d48", borderColor: "#e11d48" }}
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Saving Departure...
                  </>
                ) : editingBooking ? (
                  "Save Changes"
                ) : (
                  "Schedule Departure"
                )}
              </button>
            </div>
          </form>
        </div>
      ) : (
        /* =========================================================
            PAGE 2: DEPARTURES / BOOKINGS LIST VIEW
            ========================================================= */
        <>
          {/* Header Row */}
          <div className="bookings-header-row">
            <div className="bookings-header-left">
              <h1 className="bookings-header-title">
                Upcoming Departures
                <span className="title-badge">{bookings.length} Live Departures</span>
              </h1>
              <p className="bookings-header-subtitle">
                Manage upcoming scheduled departures, captains, vehicles, and real-time seat inventory.
              </p>
            </div>
            <div className="bookings-header-actions">
              <button
                className="btn-rs-gradient"
                onClick={handleOpenCreatePage}
              >
                <i className="bi bi-calendar-plus-fill"></i> Schedule Departure
              </button>
            </div>
          </div>

          {/* KPI Cards Grid */}
          <div className="bookings-stats-grid">
            <div className="booking-stat-card">
              <div className="booking-stat-icon-box icon-box-blue">
                <i className="bi bi-bus-front"></i>
              </div>
              <div className="booking-stat-content">
                <span className="booking-stat-label">Total Departures</span>
                <span className="booking-stat-value">{kpiStats.totalDepartures}</span>
                <span className="booking-stat-meta">Scheduled trips</span>
              </div>
            </div>

            <div className="booking-stat-card">
              <div className="booking-stat-icon-box icon-box-green">
                <i className="bi bi-speedometer2"></i>
              </div>
              <div className="booking-stat-content">
                <span className="booking-stat-label">Active / Open Trips</span>
                <span className="booking-stat-value">{kpiStats.openTrips}</span>
                <span className="booking-stat-meta">Accepting seat reservations</span>
              </div>
            </div>

            <div className="booking-stat-card">
              <div className="booking-stat-icon-box icon-box-rose">
                <i className="bi bi-people-fill"></i>
              </div>
              <div className="booking-stat-content">
                <span className="booking-stat-label">Seats Booked / Total</span>
                <span className="booking-stat-value">
                  {kpiStats.totalBookedSeats} / {kpiStats.totalSeats}
                </span>
                <span className="booking-stat-meta">{kpiStats.occupancyPercent}% Fleet occupancy</span>
              </div>
            </div>

            <div className="booking-stat-card">
              <div className="booking-stat-icon-box icon-box-amber">
                <i className="bi bi-calendar-week"></i>
              </div>
              <div className="booking-stat-content">
                <span className="booking-stat-label">Weekend Getaways</span>
                <span className="booking-stat-value">{kpiStats.weekendTrips}</span>
                <span className="booking-stat-meta">Special departures</span>
              </div>
            </div>
          </div>

          {/* Filter & Toolbar Bar */}
          <div className="bookings-toolbar-wrapper">
            <div className="bookings-toolbar-top">
              {/* Status Tabs */}
              <div className="bookings-status-tabs">
                {["All", "OPEN", "FAST_FILLING", "FULL", "COMPLETED", "CANCELLED"].map((st) => (
                  <button
                    key={st}
                    className={`booking-tab-btn ${statusFilter === st ? "active" : ""}`}
                    onClick={() => {
                      setStatusFilter(st);
                      setCurrentPage(1);
                    }}
                  >
                    {st === "All" ? "All Status" : statusDisplayLabels[st] || st}
                    <span className="booking-tab-badge">
                      {st === "All" ? bookings.length : bookings.filter((b) => b.status === st).length}
                    </span>
                  </button>
                ))}
              </div>

              {/* Trip Type Tabs */}
              <div className="d-flex align-items-center gap-2">
                <button
                  className={`btn btn-sm ${tripTypeFilter === "All" ? "btn-dark" : "btn-light border"}`}
                  onClick={() => {
                    setTripTypeFilter("All");
                    setCurrentPage(1);
                  }}
                >
                  All Types
                </button>
                <button
                  className={`btn btn-sm ${tripTypeFilter === "Weekend" ? "btn-dark" : "btn-light border"}`}
                  onClick={() => {
                    setTripTypeFilter("Weekend");
                    setCurrentPage(1);
                  }}
                >
                  <i className="bi bi-calendar2-week me-1" /> Weekend Trips
                </button>
                <button
                  className={`btn btn-sm ${tripTypeFilter === "LastMinute" ? "btn-dark" : "btn-light border"}`}
                  onClick={() => {
                    setTripTypeFilter("LastMinute");
                    setCurrentPage(1);
                  }}
                >
                  <i className="bi bi-lightning-charge-fill text-warning me-1" /> Last Minute
                </button>
              </div>
            </div>

            {/* Search & Package Dropdown Filter */}
            <div className="bookings-toolbar-bottom">
              <div className="bookings-search-box">
                <i className="bi bi-search bookings-search-icon"></i>
                <input
                  type="text"
                  className="bookings-search-input"
                  placeholder="Search by package, captain, vehicle, or route..."
                  value={localSearch}
                  onChange={(e) => {
                    setLocalSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                />
                {localSearch && (
                  <button
                    className="btn btn-sm btn-link text-muted position-absolute end-0 me-2"
                    style={{ textDecoration: "none" }}
                    onClick={() => setLocalSearch("")}
                  >
                    <i className="bi bi-x-lg" />
                  </button>
                )}
              </div>

              <select
                className="bookings-filter-select"
                value={selectedPackageFilter}
                onChange={(e) => {
                  setSelectedPackageFilter(e.target.value);
                  setCurrentPage(1);
                }}
              >
                <option value="All">All Packages ({packages.length})</option>
                {packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.packageName} ({pkg.toPlace || pkg.state})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Table Card */}
          <div className="bookings-table-card">
            {loading ? (
              <div className="text-center py-5">
                <div className="spinner-border text-danger" role="status">
                  <span className="visually-hidden">Loading departures...</span>
                </div>
                <p className="text-muted mt-3 mb-0">Loading upcoming departures...</p>
              </div>
            ) : error ? (
              <div className="alert alert-danger m-4 d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-2">
                  <i className="bi bi-exclamation-triangle-fill fs-4"></i>
                  <div>
                    <strong>Error loading upcoming departures:</strong> {error}
                  </div>
                </div>
                <button className="btn btn-sm btn-outline-danger" onClick={loadBookings}>
                  Retry
                </button>
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="text-center py-5">
                <i className="bi bi-inbox text-muted fs-1 mb-2 d-block"></i>
                <h5 className="fw-bold">No Upcoming Departures Found</h5>
                <p className="text-muted mb-3">No upcoming departures match your selected filters or search query.</p>
                <button className="btn btn-danger btn-sm" onClick={handleOpenCreatePage}>
                  <i className="bi bi-calendar-plus-fill me-1"></i> Schedule Departure Now
                </button>
              </div>
            ) : (
              <>
                <div className="bookings-table-wrapper">
                  <table className="bookings-table">
                    <thead>
                      <tr>
                        <th>Trip ID</th>
                        <th>Package Details</th>
                        <th>Departure & Route</th>
                        <th>Arrival & Destination</th>
                        <th>Captain & Vehicle</th>
                        <th>Seats Inventory</th>
                        <th>Price</th>
                        <th>Status</th>
                        <th className="text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedBookings.map((b) => {
                        const availableSeats = (b.totalSeats || 0) - (b.bookedSeats || 0);
                        const seatPercent = b.totalSeats > 0 ? Math.round((b.bookedSeats / b.totalSeats) * 100) : 0;
                        const pkg = b.package || {};

                        return (
                          <tr key={b.id}>
                            {/* Trip ID */}
                            <td>
                              <span className="booking-id-tag">#{b.id}</span>
                              <div className="d-flex gap-1 mt-1">
                                {b.isWeekendTrip && (
                                  <span className="badge bg-purple text-dark border" style={{ fontSize: "0.65rem" }}>
                                    Weekend
                                  </span>
                                )}
                                {b.isLastMinute && (
                                  <span className="badge bg-warning text-dark border" style={{ fontSize: "0.65rem" }}>
                                    Last-Min
                                  </span>
                                )}
                              </div>
                            </td>

                            {/* Package */}
                            <td>
                              <div className="fw-bold text-dark">{pkg.packageName || `Package #${b.packageId}`}</div>
                              <div className="text-muted small">
                                <i className="bi bi-geo-alt me-1"></i>
                                {pkg.fromPlace || "Origin"} → {pkg.toPlace || "Destination"}
                              </div>
                              <div className="text-secondary" style={{ fontSize: "0.75rem" }}>
                                {pkg.totalDays ? `${pkg.totalDays}D / ${pkg.totalNights}N` : "Standard Duration"}
                              </div>
                            </td>

                            {/* Departure */}
                            <td>
                              <div className="fw-semibold text-primary">{formatDateTime(b.departureTime)}</div>
                              <div className="text-muted small">
                                <i className="bi bi-pin-map-fill me-1 text-danger"></i>
                                {b.departurePlace}
                              </div>
                            </td>

                            {/* Arrival */}
                            <td>
                              <div className="fw-semibold text-success">{formatDateTime(b.arrivalTime)}</div>
                              <div className="text-muted small">
                                <i className="bi bi-geo-fill me-1 text-success"></i>
                                {b.arrivalPlace}
                              </div>
                            </td>

                            {/* Captain & Vehicle */}
                            <td>
                              <div className="fw-bold text-dark">
                                <i className="bi bi-person-badge me-1 text-primary"></i>
                                {b.captianName}
                              </div>
                              <div className="text-muted small">
                                <i className="bi bi-truck me-1"></i>
                                {b.vehicleName} ({b.vehicleNumber})
                              </div>
                            </td>

                            {/* Seats */}
                            <td style={{ minWidth: "140px" }}>
                              <div className="d-flex justify-content-between small fw-bold mb-1">
                                <span>{b.bookedSeats} booked</span>
                                <span className="text-muted">{availableSeats} left</span>
                              </div>
                              <div className="progress" style={{ height: "6px" }}>
                                <div
                                  className={`progress-bar ${
                                    seatPercent >= 100
                                      ? "bg-danger"
                                      : seatPercent >= 75
                                      ? "bg-warning"
                                      : "bg-success"
                                  }`}
                                  style={{ width: `${Math.min(seatPercent, 100)}%` }}
                                ></div>
                              </div>
                              <div className="text-muted mt-1" style={{ fontSize: "0.7rem" }}>
                                Total: {b.totalSeats} seats
                              </div>
                            </td>

                            {/* Price */}
                            <td>
                              <div className="fw-bold text-dark">
                                ₹{(b.tripPrice ?? pkg.prices ?? 0).toLocaleString("en-IN")}
                              </div>
                              <div className="text-muted" style={{ fontSize: "0.7rem" }}>
                                per traveller
                              </div>
                            </td>

                            {/* Status */}
                            <td>
                              <div className="dropdown">
                                <button
                                  className={`badge border-0 dropdown-toggle ${
                                    statusBadgeClasses[b.status] || "bg-secondary"
                                  }`}
                                  type="button"
                                  data-bs-toggle="dropdown"
                                  style={{ cursor: "pointer", padding: "6px 10px" }}
                                >
                                  {statusDisplayLabels[b.status] || b.status}
                                </button>
                                <ul className="dropdown-menu shadow-sm">
                                  {["OPEN", "FAST_FILLING", "FULL", "COMPLETED", "CANCELLED"].map((st) => (
                                    <li key={st}>
                                      <button
                                        className="dropdown-item small"
                                        onClick={() => handleQuickStatusChange(b.id, st)}
                                      >
                                        Mark as {statusDisplayLabels[st] || st}
                                      </button>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </td>

                            {/* Actions */}
                            <td className="text-end">
                              <div className="btn-group btn-group-sm">
                                <button
                                  className="btn btn-outline-secondary"
                                  title="View Departure Details"
                                  onClick={() => setViewingBooking(b)}
                                >
                                  <i className="bi bi-eye"></i>
                                </button>
                                <button
                                  className="btn btn-outline-primary"
                                  title="Edit Departure Page"
                                  onClick={() => handleOpenEditPage(b)}
                                >
                                  <i className="bi bi-pencil"></i>
                                </button>
                                <button
                                  className="btn btn-outline-danger"
                                  title="Delete Departure"
                                  onClick={() => setDeleteModalBooking(b)}
                                >
                                  <i className="bi bi-trash"></i>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Controls */}
                <div className="d-flex align-items-center justify-content-between p-3 border-top flex-wrap gap-2">
                  <span className="text-muted small">
                    Showing {Math.min(filteredBookings.length, (currentPage - 1) * itemsPerPage + 1)} to{" "}
                    {Math.min(filteredBookings.length, currentPage * itemsPerPage)} of {filteredBookings.length}{" "}
                    departures
                  </span>

                  <div className="d-flex gap-1">
                    <button
                      className="btn btn-sm btn-outline-secondary"
                      disabled={currentPage <= 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    >
                      Previous
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                      <button
                        key={p}
                        className={`btn btn-sm ${p === currentPage ? "btn-danger" : "btn-outline-secondary"}`}
                        style={p === currentPage ? { backgroundColor: "#e11d48", borderColor: "#e11d48" } : {}}
                        onClick={() => setCurrentPage(p)}
                      >
                        {p}
                      </button>
                    ))}
                    <button
                      className="btn btn-sm btn-outline-secondary"
                      disabled={currentPage >= totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    >
                      Next
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </>
      )}

      {/* =========================================================
          VIEW DEPARTURE DETAILS MODAL
          ========================================================= */}
      {viewingBooking && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title fw-bold">Departure #{viewingBooking.id} Details</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setViewingBooking(null)}
                ></button>
              </div>
              <div className="modal-body p-4">
                <div className="d-flex align-items-center justify-content-between mb-3 border-bottom pb-2">
                  <h6 className="fw-bold mb-0 text-danger fs-5">
                    {viewingBooking.package?.packageName || `Package #${viewingBooking.packageId}`}
                  </h6>
                  <span className={`badge ${statusBadgeClasses[viewingBooking.status] || "bg-secondary"}`}>
                    {statusDisplayLabels[viewingBooking.status] || viewingBooking.status}
                  </span>
                </div>

                <div className="mb-3">
                  <div className="text-muted small">Route & Destination:</div>
                  <div className="fw-semibold">
                    {viewingBooking.package?.fromPlace || "Origin"} → {viewingBooking.package?.toPlace || "Destination"}
                  </div>
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <div className="p-2 border rounded bg-light">
                      <div className="text-muted small">Departure:</div>
                      <div className="fw-bold small">{formatDateTime(viewingBooking.departureTime)}</div>
                      <div className="text-secondary small">{viewingBooking.departurePlace}</div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="p-2 border rounded bg-light">
                      <div className="text-muted small">Arrival:</div>
                      <div className="fw-bold small">{formatDateTime(viewingBooking.arrivalTime)}</div>
                      <div className="text-secondary small">{viewingBooking.arrivalPlace}</div>
                    </div>
                  </div>
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <div className="text-muted small">Captain:</div>
                    <div className="fw-semibold">{viewingBooking.captianName}</div>
                  </div>
                  <div className="col-6">
                    <div className="text-muted small">Vehicle:</div>
                    <div className="fw-semibold">
                      {viewingBooking.vehicleName} ({viewingBooking.vehicleNumber})
                    </div>
                  </div>
                </div>

                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <div className="text-muted small">Seats Booked:</div>
                    <div className="fw-semibold">
                      {viewingBooking.bookedSeats} / {viewingBooking.totalSeats} seats
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="text-muted small">Trip Price:</div>
                    <div className="fw-semibold text-success">
                      ₹{(viewingBooking.tripPrice ?? viewingBooking.package?.prices ?? 0).toLocaleString("en-IN")}
                    </div>
                  </div>
                </div>

                <div className="d-flex gap-2 mt-3">
                  {viewingBooking.isWeekendTrip && (
                    <span className="badge bg-purple text-dark border">Weekend Trip</span>
                  )}
                  {viewingBooking.isLastMinute && (
                    <span className="badge bg-warning text-dark border">Last Minute Trip</span>
                  )}
                </div>

                {/* Linked Customer Bookings & Passenger Manifest */}
                <hr className="my-3" />
                <h6 className="fw-bold mb-2">
                  Passenger Manifest ({manifestData?.passengers?.length ?? 0})
                </h6>
                {manifestLoading ? (
                  <div className="text-muted small py-2">
                    <div className="spinner-border spinner-border-sm me-2" />
                    Loading manifest...
                  </div>
                ) : manifestData?.passengers?.length > 0 ? (
                  <div className="table-responsive">
                    <table className="table table-sm table-bordered small mb-0">
                      <thead className="table-light">
                        <tr>
                          <th>Passenger</th>
                          <th>Ref</th>
                          <th>Age/Gender</th>
                          <th>Contact</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {manifestData.passengers.map((p) => (
                          <tr key={p.id}>
                            <td className="fw-semibold">
                              {p.firstName} {p.lastName}
                              {p.isPrimary && (
                                <span className="badge bg-primary-subtle text-primary ms-1">Primary</span>
                              )}
                            </td>
                            <td>{p.bookingReference}</td>
                            <td>
                              {p.age || "—"} / {p.gender || "—"}
                            </td>
                            <td>{p.phone || p.email || "—"}</td>
                            <td>
                              <span className="badge bg-light text-dark border">{p.bookingStatus}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-muted small mb-0">
                    No customer bookings linked to this departure yet.
                  </p>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setViewingBooking(null)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => {
                    const target = viewingBooking;
                    setViewingBooking(null);
                    handleOpenEditPage(target);
                  }}
                >
                  Edit Departure Page
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          DELETE CONFIRMATION MODAL
          ========================================================= */}
      {deleteModalBooking && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered modal-sm">
            <div className="modal-content border-0 shadow-lg text-center p-3">
              <div className="modal-body">
                <i className="bi bi-exclamation-triangle-fill text-danger fs-1 mb-2 d-block"></i>
                <h5 className="fw-bold">Delete Departure?</h5>
                <p className="text-muted small mb-3">
                  Are you sure you want to delete departure #{deleteModalBooking.id} (
                  {deleteModalBooking.package?.packageName || "Package Trip"})? This action cannot be undone.
                </p>
                <div className="d-flex justify-content-center gap-2">
                  <button
                    className="btn btn-sm btn-light border"
                    onClick={() => setDeleteModalBooking(null)}
                  >
                    Cancel
                  </button>
                  <button className="btn btn-sm btn-danger" onClick={handleDeleteBooking}>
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

export default BookingsView;
