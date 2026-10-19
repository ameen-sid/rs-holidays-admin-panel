import { useState, useMemo, useEffect } from "react";
import { getDeparturePassengers } from "../data/departurePassengers";
import "../styles/DepartureDetail.css";

export function DepartureDetailView({ trip, onBack, onEditTrip }) {
  const [passengers, setPassengers] = useState(() => getDeparturePassengers(trip));
  const [searchQuery, setSearchQuery] = useState("");
  const [checkInFilter, setCheckInFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [currentTripStatus, setCurrentTripStatus] = useState(trip?.status || "Open");

  // Selected passenger for detail modal
  const [viewingPassenger, setViewingPassenger] = useState(null);

  // Add passenger modal
  const [showAddPassengerModal, setShowAddPassengerModal] = useState(false);
  const [newPassengerData, setNewPassengerData] = useState({
    customerName: "",
    phone: "",
    email: "",
    city: "New Delhi",
    age: 26,
    gender: "Male",
    boardingPoint: trip?.pickupLocation || "Majnu Ka Tilla, Delhi",
    specialRequests: "",
    paymentStatus: "Paid",
    amountPaid: trip?.price || 8999,
  });

  // Toast feedback
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Lock background scroll when modal open
  useEffect(() => {
    if (viewingPassenger || showAddPassengerModal) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [viewingPassenger, showAddPassengerModal]);

  // Calculations
  const totalPassengersCount = passengers.reduce((sum, p) => sum + (p.travellersCount || 1), 0);
  const boardedCount = passengers.filter((p) => p.checkInStatus === "Boarded").reduce((sum, p) => sum + (p.travellersCount || 1), 0);
  const pendingCount = totalPassengersCount - boardedCount;
  const totalExpectedRevenue = (trip?.totalSeats || 25) * (trip?.price || 0);
  const totalReceivedRevenue = passengers.reduce((sum, p) => sum + (p.amountPaid || 0), 0);
  const totalPendingBalance = passengers.reduce((sum, p) => sum + (p.amountBalance || 0), 0);
  const occupancyPercent = trip?.totalSeats > 0 ? Math.round(((trip?.bookedSeats || passengers.length) / trip.totalSeats) * 100) : 0;

  // Filtered passenger roster
  const filteredPassengers = useMemo(() => {
    return passengers.filter((p) => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const nameMatch = p.customerName.toLowerCase().includes(q);
        const phoneMatch = p.phone.includes(q);
        const emailMatch = p.email.toLowerCase().includes(q);
        const bookingMatch = p.bookingId.toLowerCase().includes(q);
        const cityMatch = p.city?.toLowerCase().includes(q);
        if (!nameMatch && !phoneMatch && !emailMatch && !bookingMatch && !cityMatch) return false;
      }
      // Check-in filter
      if (checkInFilter !== "All" && p.checkInStatus !== checkInFilter) {
        return false;
      }
      // Payment filter
      if (paymentFilter !== "All" && p.paymentStatus !== paymentFilter) {
        return false;
      }
      return true;
    });
  }, [passengers, searchQuery, checkInFilter, paymentFilter]);

  // Toggle Check-in status
  const handleToggleCheckIn = (id) => {
    setPassengers((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const newStatus = p.checkInStatus === "Boarded" ? "Pending" : "Boarded";
          triggerToast(`${p.customerName} marked as ${newStatus}!`);
          return {
            ...p,
            checkInStatus: newStatus,
            checkInTime: newStatus === "Boarded" ? new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : null,
          };
        }
        return p;
      })
    );
  };

  // Add passenger submit
  const handleAddPassengerSubmit = (e) => {
    e.preventDefault();
    const nextSeat = `${Math.floor(passengers.length / 2) + 1}${passengers.length % 2 === 0 ? "A" : "B"}`;
    const newRecord = {
      id: `roster-new-${Date.now()}`,
      bookingId: `RSH${1050 + passengers.length}`,
      customerName: newPassengerData.customerName,
      avatar: null,
      phone: newPassengerData.phone,
      email: newPassengerData.email,
      city: newPassengerData.city,
      age: Number(newPassengerData.age) || 25,
      gender: newPassengerData.gender,
      travellersCount: 1,
      coTravellers: [],
      seatNo: nextSeat,
      boardingPoint: newPassengerData.boardingPoint,
      paymentStatus: newPassengerData.paymentStatus,
      amountTotal: Number(newPassengerData.amountPaid) || trip?.price || 8999,
      amountPaid: Number(newPassengerData.amountPaid) || trip?.price || 8999,
      amountBalance: 0,
      specialRequests: newPassengerData.specialRequests || "None",
      checkInStatus: "Boarded",
      checkInTime: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setPassengers([newRecord, ...passengers]);
    setShowAddPassengerModal(false);
    triggerToast(`Passenger ${newPassengerData.customerName} added to departure!`);
  };

  // Export Passenger Manifest
  const handleExportManifestCSV = () => {
    const headers = "Seat No,Booking ID,Customer Name,Phone,Email,City,Travellers,Boarding Point,Payment Status,Amount Paid,Check-in Status,Special Requests\n";
    const rows = passengers.map((p) =>
      `"${p.seatNo}","${p.bookingId}","${p.customerName}","${p.phone}","${p.email}","${p.city}","${p.travellersCount}","${p.boardingPoint}","${p.paymentStatus}","${p.amountPaid}","${p.checkInStatus}","${p.specialRequests}"`
    ).join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Manifest_${trip?.batchCode || "Departure"}.csv`;
    a.click();
    triggerToast("Departure passenger manifest exported successfully!");
  };

  const handlePrintManifest = () => {
    window.print();
  };

  if (!trip) {
    return (
      <div className="dep-detail-container" style={{ textAlign: "center", padding: "4rem" }}>
        <h3>No Departure Selected</h3>
        <button type="button" className="btn-back-departures" onClick={onBack}>
          ← Back to Departures List
        </button>
      </div>
    );
  }

  return (
    <div className="dep-detail-container">
      {/* Top Navigation & Breadcrumbs */}
      <div className="dep-nav-header">
        <button type="button" className="btn-back-departures" onClick={onBack}>
          <i className="bi bi-arrow-left" /> Back to All Departures
        </button>

        <div className="dep-header-actions">
          <select
            className="roster-select"
            value={currentTripStatus}
            onChange={(e) => {
              setCurrentTripStatus(e.target.value);
              triggerToast(`Departure status updated to ${e.target.value}`);
            }}
          >
            <option value="Open">Status: Open</option>
            <option value="Filling Fast">Status: Filling Fast</option>
            <option value="Sold Out">Status: Sold Out</option>
            <option value="In-Transit">Status: In-Transit</option>
            <option value="Completed">Status: Completed</option>
          </select>

          <button
            type="button"
            className="btn-secondary-white"
            onClick={handlePrintManifest}
            title="Print or Save PDF"
          >
            <i className="bi bi-printer" /> Print Manifest
          </button>

          <button
            type="button"
            className="btn-secondary-white"
            onClick={handleExportManifestCSV}
            title="Download CSV"
          >
            <i className="bi bi-download" /> Export CSV
          </button>

          {onEditTrip && (
            <button
              type="button"
              className="btn-primary-red"
              onClick={() => onEditTrip(trip)}
            >
              <i className="bi bi-pencil" /> Edit Departure
            </button>
          )}
        </div>
      </div>

      {/* Hero Overview Card */}
      <div className="dep-hero-card">
        <img
          src={trip.image || "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80"}
          alt={trip.packageName}
          className="dep-hero-bg"
        />
        <div className="dep-hero-overlay" />
        <div className="dep-hero-content">
          <div>
            <div className="dep-hero-badge-row">
              <span className="dep-batch-code-pill">
                <i className="bi bi-qr-code" style={{ marginRight: 5 }} />
                {trip.batchCode}
              </span>
              <span
                style={{
                  background: currentTripStatus === "Sold Out" ? "#ef4444" : currentTripStatus === "Filling Fast" ? "#f59e0b" : "#10b981",
                  color: "#ffffff",
                  fontSize: "0.75rem",
                  fontWeight: 700,
                  padding: "3px 10px",
                  borderRadius: "20px",
                }}
              >
                {currentTripStatus}
              </span>
            </div>
            <h1 className="dep-hero-title">{trip.packageName}</h1>
            <div className="dep-hero-meta-row">
              <span>
                <i className="bi bi-geo-alt-fill" style={{ color: "#e11d48" }} />
                {trip.destination}
              </span>
              <span>
                <i className="bi bi-clock-history" />
                {trip.duration}
              </span>
              <span>
                <i className="bi bi-calendar-event" />
                Departs: {trip.departureDate} at {trip.departureTime}
              </span>
              <span>
                <i className="bi bi-calendar-check" />
                Returns: {trip.returnDate} at {trip.returnTime}
              </span>
            </div>
          </div>

          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: "0.8rem", color: "#cbd5e1" }}>Package Price / Seat</div>
            <div style={{ fontSize: "1.75rem", fontWeight: 800, color: "#ffffff" }}>
              ₹{trip.price?.toLocaleString("en-IN")}
            </div>
            {trip.originalPrice && (
              <div style={{ fontSize: "0.8rem", color: "#94a3b8", textDecoration: "line-through" }}>
                ₹{trip.originalPrice?.toLocaleString("en-IN")}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4 Operations & Capacity Metrics */}
      <div className="dep-metrics-grid">
        {/* Metric 1: Boarding & Reporting */}
        <div className="dep-metric-box">
          <div className="dep-metric-header">
            <div className="dep-metric-icon" style={{ background: "#eff6ff", color: "#2563eb" }}>
              <i className="bi bi-pin-map-fill" />
            </div>
            <span className="dep-metric-title">Pickup & Boarding</span>
          </div>
          <div className="dep-metric-body">
            <span className="dep-metric-main" style={{ fontSize: "1.1rem" }}>
              {trip.pickupLocation || "Majnu Ka Tilla, Delhi"}
            </span>
            <span className="dep-metric-sub">
              <i className="bi bi-alarm" style={{ marginRight: 4 }} />
              Reporting: 30 mins before departure
            </span>
          </div>
        </div>

        {/* Metric 2: Transport & Coach */}
        <div className="dep-metric-box">
          <div className="dep-metric-header">
            <div className="dep-metric-icon" style={{ background: "#ecfdf5", color: "#059669" }}>
              <i className="bi bi-bus-front-fill" />
            </div>
            <span className="dep-metric-title">Vehicle & Transport</span>
          </div>
          <div className="dep-metric-body">
            <span className="dep-metric-main" style={{ fontSize: "1.1rem" }}>
              {trip.vehicleType || "Volvo 2x2 AC Semi-Sleeper"}
            </span>
            <span className="dep-metric-sub">
              Coach No: DL-01-AB-4492 (Driver: +91 98110 55441)
            </span>
          </div>
        </div>

        {/* Metric 3: Seats & Occupancy */}
        <div className="dep-metric-box">
          <div className="dep-metric-header">
            <div className="dep-metric-icon" style={{ background: "#fffbeb", color: "#d97706" }}>
              <i className="bi bi-people-fill" />
            </div>
            <span className="dep-metric-title">Capacity & Occupancy</span>
          </div>
          <div className="dep-metric-body">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <span className="dep-metric-main">
                {passengers.length} / {trip.totalSeats} seats
              </span>
              <strong style={{ color: occupancyPercent >= 100 ? "#ef4444" : "#059669" }}>
                {occupancyPercent}% Booked
              </strong>
            </div>
            <div style={{ height: 6, background: "#e2e8f0", borderRadius: 4, overflow: "hidden", marginTop: 4 }}>
              <div
                style={{
                  height: "100%",
                  width: `${occupancyPercent}%`,
                  background: occupancyPercent >= 100 ? "#ef4444" : occupancyPercent > 75 ? "#f59e0b" : "#10b981",
                }}
              />
            </div>
            <span className="dep-metric-sub" style={{ marginTop: 4 }}>
              {Math.max(0, (trip.totalSeats || 25) - passengers.length)} seats remaining for sale
            </span>
          </div>
        </div>

        {/* Metric 4: Financial Collection */}
        <div className="dep-metric-box">
          <div className="dep-metric-header">
            <div className="dep-metric-icon" style={{ background: "#faf5ff", color: "#7c3aed" }}>
              <i className="bi bi-cash-stack" />
            </div>
            <span className="dep-metric-title">Financial Collection</span>
          </div>
          <div className="dep-metric-body">
            <span className="dep-metric-main" style={{ color: "#059669" }}>
              ₹{totalReceivedRevenue.toLocaleString("en-IN")}
            </span>
            <span className="dep-metric-sub">
              Pending Balance: ₹{totalPendingBalance.toLocaleString("en-IN")} • Target: ₹{totalExpectedRevenue.toLocaleString("en-IN")}
            </span>
          </div>
        </div>
      </div>

      {/* Coordinator Contact Card */}
      <div className="coordinator-contact-banner">
        <div className="coord-profile-left">
          <div className="coord-avatar">
            {trip.tripCoordinator?.name ? trip.tripCoordinator.name.slice(0, 2).toUpperCase() : "TC"}
          </div>
          <div>
            <div style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "#64748b", fontWeight: 700 }}>
              Designated Trip Coordinator / Tour Captain
            </div>
            <div style={{ fontSize: "1.15rem", fontWeight: 800, color: "#0f172a" }}>
              {trip.tripCoordinator?.name || "Pending Assignment"}
            </div>
            <div style={{ fontSize: "0.825rem", color: "#475569" }}>
              {trip.tripCoordinator?.email || "coordinators@rsholidays.com"} • Senior Tour Lead (7+ Years Exp.)
            </div>
          </div>
        </div>

        <div className="coord-links-right">
          {trip.tripCoordinator?.phone && (
            <>
              <a href={`tel:${trip.tripCoordinator.phone}`} className="btn-coord-call">
                <i className="bi bi-telephone-fill" /> Call: {trip.tripCoordinator.phone}
              </a>
              <a
                href={`https://wa.me/${trip.tripCoordinator.phone.replace(/[^0-9]/g, "")}`}
                target="_blank"
                rel="noreferrer"
                className="btn-coord-whatsapp"
              >
                <i className="bi bi-whatsapp" /> WhatsApp
              </a>
            </>
          )}
        </div>
      </div>

      {/* =========================================================
         CUSTOMER DETAILS & PASSENGER MANIFEST (THE KEY REQUIREMENT)
         ========================================================= */}
      <div className="roster-card">
        {/* Header Bar */}
        <div className="roster-header-bar">
          <div className="roster-header-left">
            <h3>
              <i className="bi bi-people-fill" style={{ color: "#e11d48" }} />
              Customer Details & Passenger Roster
            </h3>
            <p>
              Verified booking details, traveler contact information, boarding checkpoints, and check-in statuses.
            </p>
          </div>

          <div className="roster-stats-summary">
            <span className="roster-stat-pill pill-total">
              <i className="bi bi-person-fill" /> Total: {totalPassengersCount} Travellers
            </span>
            <span className="roster-stat-pill pill-boarded">
              <i className="bi bi-check2-circle" /> {boardedCount} Boarded
            </span>
            <span className="roster-stat-pill pill-pending">
              <i className="bi bi-hourglass-split" /> {pendingCount} Pending Check-in
            </span>

            <button
              type="button"
              className="btn-primary-red"
              style={{ fontSize: "0.8rem", padding: "6px 12px" }}
              onClick={() => setShowAddPassengerModal(true)}
            >
              <i className="bi bi-person-plus-fill" /> Add Passenger
            </button>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="roster-filter-bar">
          <div className="roster-search-input">
            <i className="bi bi-search" />
            <input
              type="text"
              placeholder="Search customer name, phone, email, or booking ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="roster-filters-right">
            <select
              className="roster-select"
              value={checkInFilter}
              onChange={(e) => setCheckInFilter(e.target.value)}
            >
              <option value="All">All Boarding Statuses</option>
              <option value="Boarded">Boarded Only</option>
              <option value="Pending">Pending Only</option>
            </select>

            <select
              className="roster-select"
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
            >
              <option value="All">All Payment Statuses</option>
              <option value="Paid">Paid in Full</option>
              <option value="Partial">Partial Pending</option>
            </select>
          </div>
        </div>

        {/* Roster Table */}
        <div className="roster-table-wrapper">
          <table className="roster-custom-table">
            <thead>
              <tr>
                <th>Seat</th>
                <th>Customer / Lead Traveller</th>
                <th>Contact Details</th>
                <th>Booking ID</th>
                <th>Boarding Point</th>
                <th>Payment Status</th>
                <th>Special Notes</th>
                <th>Check-in Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPassengers.length === 0 ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: "center", padding: "3rem", color: "#64748b" }}>
                    <i className="bi bi-person-x" style={{ fontSize: "2rem", display: "block", marginBottom: 6 }} />
                    No customers match your search filters for this departure.
                  </td>
                </tr>
              ) : (
                filteredPassengers.map((p) => {
                  const isBoarded = p.checkInStatus === "Boarded";

                  return (
                    <tr key={p.id}>
                      {/* Seat No */}
                      <td>
                        <span className="roster-seat-badge">{p.seatNo}</span>
                      </td>

                      {/* Customer Name & Avatar */}
                      <td>
                        <div className="roster-customer-cell">
                          {p.avatar ? (
                            <img
                              src={p.avatar}
                              alt={p.customerName}
                              style={{ width: 36, height: 36, borderRadius: "50%", objectFit: "cover" }}
                            />
                          ) : (
                            <div className="roster-avatar-fallback">
                              {p.customerName.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <div className="roster-cust-name">{p.customerName}</div>
                            <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                              {p.age}Y • {p.gender} • {p.city}
                            </div>
                            {p.travellersCount > 1 && (
                              <span className="co-travellers-tag">
                                +{p.travellersCount - 1} Companion{p.travellersCount > 2 ? "s" : ""}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Contact Details */}
                      <td>
                        <div style={{ fontSize: "0.825rem", fontWeight: 600 }}>
                          <a href={`tel:${p.phone}`} style={{ color: "#0f172a", textDecoration: "none" }}>
                            <i className="bi bi-telephone-fill" style={{ color: "#2563eb", marginRight: 5 }} />
                            {p.phone}
                          </a>
                        </div>
                        <div style={{ fontSize: "0.75rem", color: "#64748b", marginTop: 2 }}>
                          <i className="bi bi-envelope-fill" style={{ color: "#94a3b8", marginRight: 4 }} />
                          {p.email}
                        </div>
                      </td>

                      {/* Booking ID */}
                      <td>
                        <span className="roster-booking-id">{p.bookingId}</span>
                      </td>

                      {/* Boarding Point */}
                      <td>
                        <span style={{ fontSize: "0.825rem", color: "#334155" }}>
                          <i className="bi bi-geo-alt-fill" style={{ color: "#e11d48", marginRight: 4 }} />
                          {p.boardingPoint}
                        </span>
                      </td>

                      {/* Payment Status */}
                      <td>
                        <span className={`payment-badge ${p.paymentStatus.toLowerCase()}`}>
                          {p.paymentStatus}
                        </span>
                        {p.amountBalance > 0 && (
                          <div style={{ fontSize: "0.72rem", color: "#e11d48", marginTop: 2 }}>
                            Bal: ₹{p.amountBalance.toLocaleString("en-IN")}
                          </div>
                        )}
                      </td>

                      {/* Special Requests */}
                      <td>
                        <span
                          style={{
                            fontSize: "0.75rem",
                            color: p.specialRequests && p.specialRequests !== "None" ? "#b45309" : "#64748b",
                            background: p.specialRequests && p.specialRequests !== "None" ? "#fef3c7" : "transparent",
                            padding: p.specialRequests && p.specialRequests !== "None" ? "2px 6px" : 0,
                            borderRadius: 4,
                          }}
                        >
                          {p.specialRequests}
                        </span>
                      </td>

                      {/* Check-in Interactive Toggle */}
                      <td>
                        <button
                          type="button"
                          className={`btn-checkin-toggle ${isBoarded ? "boarded" : "pending"}`}
                          onClick={() => handleToggleCheckIn(p.id)}
                          title="Click to toggle boarding check-in status"
                        >
                          <i className={isBoarded ? "bi bi-check-circle-fill" : "bi bi-clock"} />
                          {isBoarded ? "Boarded" : "Pending"}
                        </button>
                        {p.checkInTime && (
                          <div style={{ fontSize: "0.68rem", color: "#059669", marginTop: 2 }}>
                            {p.checkInTime}
                          </div>
                        )}
                      </td>

                      {/* Actions */}
                      <td style={{ textAlign: "right" }}>
                        <div className="roster-action-group">
                          <button
                            type="button"
                            className="btn-roster-icon"
                            onClick={() => setViewingPassenger(p)}
                            title="View Customer Details"
                          >
                            <i className="bi bi-eye" />
                          </button>
                          <a
                            href={`tel:${p.phone}`}
                            className="btn-roster-icon phone"
                            title="Call Customer"
                          >
                            <i className="bi bi-telephone" />
                          </a>
                          <a
                            href={`https://wa.me/${p.phone.replace(/[^0-9]/g, "")}`}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-roster-icon whatsapp"
                            title="WhatsApp Customer"
                          >
                            <i className="bi bi-whatsapp" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Detail Modal */}
      {viewingPassenger && (
        <div className="booking-modal-overlay" onClick={() => setViewingPassenger(null)}>
          <div className="booking-modal-box medium" onClick={(e) => e.stopPropagation()}>
            <div className="booking-modal-header">
              <div className="modal-header-title-box">
                <div className="modal-header-icon">
                  <i className="bi bi-person-badge-fill" />
                </div>
                <div>
                  <h3>Passenger Profile: {viewingPassenger.customerName}</h3>
                  <p>Booking ID: {viewingPassenger.bookingId} • Seat: {viewingPassenger.seatNo}</p>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-icon-btn"
                onClick={() => setViewingPassenger(null)}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <div className="audit-modal-body">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "16px" }}>
                <div className="form-group-item no-mb">
                  <label className="form-label-title">Full Name</label>
                  <div style={{ fontWeight: 700, color: "#0f172a" }}>{viewingPassenger.customerName}</div>
                </div>
                <div className="form-group-item no-mb">
                  <label className="form-label-title">Age & Gender</label>
                  <div>{viewingPassenger.age} Years, {viewingPassenger.gender}</div>
                </div>
                <div className="form-group-item no-mb">
                  <label className="form-label-title">Phone Number</label>
                  <div>
                    <a href={`tel:${viewingPassenger.phone}`} style={{ color: "#2563eb", fontWeight: 700 }}>
                      {viewingPassenger.phone}
                    </a>
                  </div>
                </div>
                <div className="form-group-item no-mb">
                  <label className="form-label-title">Email Address</label>
                  <div>{viewingPassenger.email}</div>
                </div>
                <div className="form-group-item no-mb">
                  <label className="form-label-title">City</label>
                  <div>{viewingPassenger.city}</div>
                </div>
                <div className="form-group-item no-mb">
                  <label className="form-label-title">Boarding Point</label>
                  <div>{viewingPassenger.boardingPoint}</div>
                </div>
              </div>

              {viewingPassenger.coTravellers && viewingPassenger.coTravellers.length > 0 && (
                <div style={{ marginBottom: "16px" }}>
                  <label className="form-label-title">Co-Travellers in this Booking:</label>
                  <div style={{ background: "#f8fafc", padding: "10px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                    {viewingPassenger.coTravellers.map((c, idx) => (
                      <div key={idx} style={{ fontSize: "0.825rem", color: "#334155", padding: "4px 0" }}>
                        <i className="bi bi-person-fill" style={{ color: "#e11d48", marginRight: 6 }} />
                        <strong>{c.name}</strong> ({c.age}Y, {c.gender})
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div style={{ background: "#f8fafc", padding: "12px", borderRadius: "10px", border: "1px solid #e2e8f0" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span>Total Amount:</span>
                  <strong>₹{viewingPassenger.amountTotal?.toLocaleString("en-IN")}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span>Paid Amount:</span>
                  <strong style={{ color: "#059669" }}>₹{viewingPassenger.amountPaid?.toLocaleString("en-IN")}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span>Pending Balance:</span>
                  <strong style={{ color: viewingPassenger.amountBalance > 0 ? "#dc2626" : "#059669" }}>
                    ₹{viewingPassenger.amountBalance?.toLocaleString("en-IN")}
                  </strong>
                </div>
              </div>
            </div>

            <div className="booking-modal-footer">
              <button
                type="button"
                className="btn-secondary-white"
                onClick={() => setViewingPassenger(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn-primary-red"
                onClick={() => {
                  handleToggleCheckIn(viewingPassenger.id);
                  setViewingPassenger(null);
                }}
              >
                Toggle Boarding Check-in
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Passenger Modal */}
      {showAddPassengerModal && (
        <div className="booking-modal-overlay" onClick={() => setShowAddPassengerModal(false)}>
          <div className="booking-modal-box medium" onClick={(e) => e.stopPropagation()}>
            <div className="booking-modal-header">
              <div className="modal-header-title-box">
                <div className="modal-header-icon">
                  <i className="bi bi-person-plus-fill" />
                </div>
                <div>
                  <h3>Add Passenger to Departure</h3>
                  <p>{trip.packageName} ({trip.batchCode})</p>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-icon-btn"
                onClick={() => setShowAddPassengerModal(false)}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <form onSubmit={handleAddPassengerSubmit}>
              <div className="booking-modal-body">
                <div className="form-group-item">
                  <label className="form-label-title">Customer Full Name <span className="required-dot">*</span></label>
                  <input
                    type="text"
                    required
                    className="form-input-field"
                    placeholder="e.g. Varun Kapoor"
                    value={newPassengerData.customerName}
                    onChange={(e) => setNewPassengerData({ ...newPassengerData, customerName: e.target.value })}
                  />
                </div>

                <div className="form-grid-2">
                  <div className="form-group-item">
                    <label className="form-label-title">Phone Number <span className="required-dot">*</span></label>
                    <input
                      type="tel"
                      required
                      className="form-input-field"
                      placeholder="+91 98765 00000"
                      value={newPassengerData.phone}
                      onChange={(e) => setNewPassengerData({ ...newPassengerData, phone: e.target.value })}
                    />
                  </div>

                  <div className="form-group-item">
                    <label className="form-label-title">Email Address</label>
                    <input
                      type="email"
                      className="form-input-field"
                      placeholder="varun@gmail.com"
                      value={newPassengerData.email}
                      onChange={(e) => setNewPassengerData({ ...newPassengerData, email: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group-item">
                    <label className="form-label-title">Age</label>
                    <input
                      type="number"
                      min="1"
                      className="form-input-field"
                      value={newPassengerData.age}
                      onChange={(e) => setNewPassengerData({ ...newPassengerData, age: e.target.value })}
                    />
                  </div>

                  <div className="form-group-item">
                    <label className="form-label-title">Gender</label>
                    <select
                      className="form-input-field"
                      value={newPassengerData.gender}
                      onChange={(e) => setNewPassengerData({ ...newPassengerData, gender: e.target.value })}
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group-item">
                    <label className="form-label-title">City</label>
                    <input
                      type="text"
                      className="form-input-field"
                      value={newPassengerData.city}
                      onChange={(e) => setNewPassengerData({ ...newPassengerData, city: e.target.value })}
                    />
                  </div>

                  <div className="form-group-item">
                    <label className="form-label-title">Boarding Point</label>
                    <input
                      type="text"
                      className="form-input-field"
                      value={newPassengerData.boardingPoint}
                      onChange={(e) => setNewPassengerData({ ...newPassengerData, boardingPoint: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group-item no-mb">
                  <label className="form-label-title">Special Requests / Notes</label>
                  <input
                    type="text"
                    className="form-input-field"
                    placeholder="e.g. Vegetarian meals only, window seat"
                    value={newPassengerData.specialRequests}
                    onChange={(e) => setNewPassengerData({ ...newPassengerData, specialRequests: e.target.value })}
                  />
                </div>
              </div>

              <div className="booking-modal-footer">
                <button
                  type="button"
                  className="btn-secondary-white"
                  onClick={() => setShowAddPassengerModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary-red">
                  <i className="bi bi-check-circle" /> Register Passenger
                </button>
              </div>
            </form>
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

export default DepartureDetailView;
