import { useState, useMemo, useEffect } from "react";
import { initialPackages } from "../data/packagesData";
import { initialTrips } from "../data/tripsData";
import { initialBookings, formatINR } from "../data/bookingsData";
import { initialEnquiries, userStats } from "../data/dashboardData";
import "../styles/Dashboard.css";

export function DashboardView({ setCurrentView, searchQuery = "" }) {
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);

  // Toast feedback
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Lock background scroll when modal is open
  useEffect(() => {
    if (selectedEnquiry || selectedBooking) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [selectedEnquiry, selectedBooking]);

  // KPI Calculations
  const totalPackages = initialPackages.length;
  const activeTrips = initialTrips.filter((t) => t.status !== "Cancelled" && t.status !== "Completed").length;
  const totalBookings = initialBookings.length;
  const newEnquiriesCount = enquiries.filter((e) => e.status === "New").length;
  const totalRegisteredUsers = userStats.totalRegistered;
  const totalRevenue = initialBookings.reduce((sum, b) => sum + (b.amountPaid || 0), 0);
  const totalPendingPayments = initialBookings.reduce((sum, b) => sum + (b.amountBalance || 0), 0);

  // Upcoming departures (next 4)
  const upcomingDepartures = useMemo(() => {
    let list = [...initialTrips].filter((t) => t.status !== "Cancelled");
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((t) =>
        t.packageName.toLowerCase().includes(q) ||
        t.tripCode?.toLowerCase().includes(q) ||
        t.destination?.toLowerCase().includes(q)
      );
    }
    return list.slice(0, 4);
  }, [searchQuery]);

  // Recent bookings (latest 5)
  const recentBookings = useMemo(() => {
    let list = [...initialBookings];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((b) =>
        b.customerName.toLowerCase().includes(q) ||
        b.bookingId.toLowerCase().includes(q) ||
        b.packageName.toLowerCase().includes(q)
      );
    }
    return list.slice(0, 5);
  }, [searchQuery]);

  // Filtered Enquiries
  const displayEnquiries = useMemo(() => {
    if (!searchQuery.trim()) return enquiries;
    const q = searchQuery.toLowerCase();
    return enquiries.filter((e) =>
      e.customerName.toLowerCase().includes(q) ||
      e.destination.toLowerCase().includes(q) ||
      e.phone.includes(q) ||
      e.email.toLowerCase().includes(q)
    );
  }, [enquiries, searchQuery]);

  // Update Enquiry Status
  const handleUpdateEnquiryStatus = (id, newStatus) => {
    setEnquiries((prev) =>
      prev.map((e) => (e.id === id ? { ...e, status: newStatus } : e))
    );
    if (selectedEnquiry && selectedEnquiry.id === id) {
      setSelectedEnquiry((prev) => ({ ...prev, status: newStatus }));
    }
    triggerToast(`Enquiry status updated to ${newStatus}`);
  };

  return (
    <div className="dashboard-page-container">
      {/* 1. Welcome Header Banner */}
      <div className="dashboard-welcome-banner">
        <div className="welcome-text-col">
          <h1>
            Welcome back, Admin 👋
          </h1>
          <p>
            Here is the real-time operational overview of RS Holidays packages, departures, reservations, and customer enquiries.
          </p>
        </div>

        <div className="quick-actions-toolbar">
          <button
            type="button"
            className="btn-quick-shortcut primary"
            onClick={() => setCurrentView && setCurrentView("add-booking")}
          >
            <i className="bi bi-ticket-perforated" /> New Booking
          </button>
          <button
            type="button"
            className="btn-quick-shortcut"
            onClick={() => setCurrentView && setCurrentView("add-trip")}
          >
            <i className="bi bi-calendar-plus" /> Schedule Trip
          </button>
          <button
            type="button"
            className="btn-quick-shortcut"
            onClick={() => setCurrentView && setCurrentView("add-package")}
          >
            <i className="bi bi-plus-circle" /> Add Package
          </button>
          <button
            type="button"
            className="btn-quick-shortcut"
            onClick={() => setCurrentView && setCurrentView("add-coupon")}
          >
            <i className="bi bi-tag" /> Create Coupon
          </button>
        </div>
      </div>

      {/* 2. Key Metrics Grid (The 7 requested metrics) */}
      <div className="dashboard-kpi-grid">
        {/* Metric 1: Total Packages */}
        <div
          className="kpi-card"
          onClick={() => setCurrentView && setCurrentView("all-packages")}
          title="Click to view Tour Packages"
        >
          <div className="kpi-icon-circle" style={{ background: "#eff6ff", color: "#2563eb" }}>
            <i className="bi bi-map-fill" />
          </div>
          <div className="kpi-content-box">
            <span className="kpi-title-label">Total Packages</span>
            <span className="kpi-metric-val">{totalPackages}</span>
            <span className="kpi-meta-badge">Active tour catalog</span>
          </div>
        </div>

        {/* Metric 2: Active / Upcoming Trips */}
        <div
          className="kpi-card"
          onClick={() => setCurrentView && setCurrentView("all-trips")}
          title="Click to view Upcoming Trips"
        >
          <div className="kpi-icon-circle" style={{ background: "#ecfdf5", color: "#059669" }}>
            <i className="bi bi-calendar2-week-fill" />
          </div>
          <div className="kpi-content-box">
            <span className="kpi-title-label">Active / Upcoming Trips</span>
            <span className="kpi-metric-val">{activeTrips}</span>
            <span className="kpi-meta-badge positive">Departures scheduled</span>
          </div>
        </div>

        {/* Metric 3: Total Bookings */}
        <div
          className="kpi-card"
          onClick={() => setCurrentView && setCurrentView("all-bookings")}
          title="Click to view Bookings"
        >
          <div className="kpi-icon-circle" style={{ background: "#faf5ff", color: "#7c3aed" }}>
            <i className="bi bi-ticket-perforated-fill" />
          </div>
          <div className="kpi-content-box">
            <span className="kpi-title-label">Total Bookings</span>
            <span className="kpi-metric-val">{totalBookings}</span>
            <span className="kpi-meta-badge positive">Passenger reservations</span>
          </div>
        </div>

        {/* Metric 4: New Enquiries */}
        <div
          className="kpi-card"
          title="Customer travel inquiries"
        >
          <div className="kpi-icon-circle" style={{ background: "#fffbeb", color: "#d97706" }}>
            <i className="bi bi-chat-left-dots-fill" />
          </div>
          <div className="kpi-content-box">
            <span className="kpi-title-label">New Enquiries</span>
            <span className="kpi-metric-val">{enquiries.length}</span>
            <span className="kpi-meta-badge alert">{newEnquiriesCount} Pending response</span>
          </div>
        </div>

        {/* Metric 5: Registered Users */}
        <div
          className="kpi-card"
          title="Customer user accounts"
        >
          <div className="kpi-icon-circle" style={{ background: "#f1f5f9", color: "#334155" }}>
            <i className="bi bi-people-fill" />
          </div>
          <div className="kpi-content-box">
            <span className="kpi-title-label">Registered Users</span>
            <span className="kpi-metric-val">{totalRegisteredUsers.toLocaleString()}</span>
            <span className="kpi-meta-badge positive">+{userStats.newThisMonth} this month</span>
          </div>
        </div>

        {/* Metric 6: Revenue */}
        <div
          className="kpi-card"
          onClick={() => setCurrentView && setCurrentView("all-bookings")}
          title="Collected revenue"
        >
          <div className="kpi-icon-circle" style={{ background: "#fff1f2", color: "#e11d48" }}>
            <i className="bi bi-currency-rupee" />
          </div>
          <div className="kpi-content-box">
            <span className="kpi-title-label">Gross Revenue</span>
            <span className="kpi-metric-val">{formatINR(totalRevenue)}</span>
            <span className="kpi-meta-badge positive">Collected in account</span>
          </div>
        </div>

        {/* Metric 7: Pending Payments */}
        <div
          className="kpi-card"
          onClick={() => setCurrentView && setCurrentView("all-bookings")}
          title="Pending balances"
        >
          <div className="kpi-icon-circle" style={{ background: "#fef2f2", color: "#dc2626" }}>
            <i className="bi bi-hourglass-split" />
          </div>
          <div className="kpi-content-box">
            <span className="kpi-title-label">Pending Payments</span>
            <span className="kpi-metric-val">{formatINR(totalPendingPayments)}</span>
            <span className="kpi-meta-badge alert">Awaiting balance collection</span>
          </div>
        </div>

        {/* Quick Shortcut Card: Coupons */}
        <div
          className="kpi-card"
          onClick={() => setCurrentView && setCurrentView("all-coupons")}
          title="View active promotional offers"
        >
          <div className="kpi-icon-circle" style={{ background: "#eff6ff", color: "#2563eb" }}>
            <i className="bi bi-tag-fill" />
          </div>
          <div className="kpi-content-box">
            <span className="kpi-title-label">Active Promos</span>
            <span className="kpi-metric-val">5 Offers</span>
            <span className="kpi-meta-badge">Discount campaigns</span>
          </div>
        </div>
      </div>

      {/* 3. Row 1: Upcoming Departures & Financial Highlights */}
      <div className="dashboard-main-row">
        {/* Left: Upcoming Departures */}
        <div className="dashboard-panel-card">
          <div className="panel-header-bar">
            <h3>
              <i className="bi bi-bus-front-fill" /> Upcoming Departures
            </h3>
            <button
              type="button"
              className="panel-action-link"
              onClick={() => setCurrentView && setCurrentView("all-trips")}
            >
              View All Departures <i className="bi bi-chevron-right" />
            </button>
          </div>

          <div className="panel-body-content" style={{ padding: 0 }}>
            <div className="bookings-table-wrapper">
              <table className="bookings-table">
                <thead>
                  <tr>
                    <th>Trip / Batch</th>
                    <th>Departure Date</th>
                    <th>Seats Ratio</th>
                    <th>Coordinator</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {upcomingDepartures.map((trip) => {
                    const bookedRatio = Math.round((trip.bookedSeats / trip.totalSeats) * 100);
                    return (
                      <tr key={trip.id}>
                        <td>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <img
                              src={trip.image}
                              alt={trip.packageName}
                              style={{ width: "36px", height: "36px", borderRadius: "8px", objectFit: "cover" }}
                            />
                            <div>
                              <strong style={{ color: "#0f172a", fontSize: "0.85rem", display: "block" }}>
                                {trip.packageName}
                              </strong>
                              <span style={{ fontSize: "0.72rem", color: "#64748b" }}>
                                {trip.batchCode} • {trip.destination}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div style={{ fontSize: "0.825rem", fontWeight: 700, color: "#0f172a" }}>
                            {trip.departureDate}
                          </div>
                          <span style={{ fontSize: "0.72rem", color: "#64748b" }}>
                            {trip.departureTime}
                          </span>
                        </td>
                        <td>
                          <div style={{ minWidth: "110px" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", marginBottom: "3px" }}>
                              <span>{trip.bookedSeats}/{trip.totalSeats} seats</span>
                              <strong>{bookedRatio}%</strong>
                            </div>
                            <div style={{ height: "5px", background: "#e2e8f0", borderRadius: "4px", overflow: "hidden" }}>
                              <div
                                style={{
                                  height: "100%",
                                  width: `${bookedRatio}%`,
                                  background: bookedRatio >= 100 ? "#dc2626" : bookedRatio > 75 ? "#f59e0b" : "#10b981",
                                }}
                              />
                            </div>
                          </div>
                        </td>
                        <td>
                          <span style={{ fontSize: "0.825rem", color: "#334155" }}>
                            {trip.tripCoordinator?.name || "Pending"}
                          </span>
                        </td>
                        <td>
                          <span className={`booking-status-badge ${trip.status.toLowerCase().replace(/\s+/g, "-")}`}>
                            {trip.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: Financial & Operations Overview */}
        <div className="dashboard-panel-card">
          <div className="panel-header-bar">
            <h3>
              <i className="bi bi-pie-chart-fill" /> Financial Health
            </h3>
            <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 600 }}>This Month</span>
          </div>

          <div className="panel-body-content">
            <div className="financial-split-row">
              <div className="fin-split-box collected">
                <div className="fin-box-label">Collected (84%)</div>
                <div className="fin-box-amount" style={{ color: "#059669" }}>
                  {formatINR(totalRevenue)}
                </div>
              </div>
              <div className="fin-split-box pending">
                <div className="fin-box-label">Balance Due (16%)</div>
                <div className="fin-box-amount" style={{ color: "#e11d48" }}>
                  {formatINR(totalPendingPayments)}
                </div>
              </div>
            </div>

            <div className="ratio-progress-bar">
              <div className="ratio-fill-collected" style={{ width: "84%" }} />
              <div className="ratio-fill-pending" style={{ width: "16%" }} />
            </div>

            <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "#0f172a", marginBottom: "8px" }}>
              Trending Destinations
            </div>
            <div className="popular-dest-list">
              <div className="dest-stat-row">
                <span>🏔️ Himachal Pradesh (Kasol / Manali)</span>
                <strong>42% Bookings</strong>
              </div>
              <div className="dest-stat-row">
                <span>🏍️ Ladakh Overland & Pangong</span>
                <strong>28% Bookings</strong>
              </div>
              <div className="dest-stat-row">
                <span>❄️ Spiti Valley 4x4 Winter</span>
                <strong>18% Bookings</strong>
              </div>
              <div className="dest-stat-row">
                <span>🛕 Kedarnath & Uttarakhand</span>
                <strong>12% Bookings</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Row 2: Recent Bookings & New Enquiries */}
      <div className="dashboard-activities-row">
        {/* Left: Recent Bookings */}
        <div className="dashboard-panel-card">
          <div className="panel-header-bar">
            <h3>
              <i className="bi bi-clock-history" /> Recent Bookings
            </h3>
            <button
              type="button"
              className="panel-action-link"
              onClick={() => setCurrentView && setCurrentView("all-bookings")}
            >
              View All ({totalBookings}) <i className="bi bi-chevron-right" />
            </button>
          </div>

          <div className="panel-body-content" style={{ padding: 0 }}>
            <div className="bookings-table-wrapper">
              <table className="bookings-table">
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Customer</th>
                    <th>Package</th>
                    <th>Travel Date</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBookings.map((b) => (
                    <tr
                      key={b.id}
                      style={{ cursor: "pointer" }}
                      onClick={() => setSelectedBooking(b)}
                    >
                      <td>
                        <span className="booking-id-tag">{b.bookingId}</span>
                      </td>
                      <td>
                        <strong style={{ color: "#0f172a" }}>{b.customer.name}</strong>
                        <div style={{ fontSize: "0.72rem", color: "#64748b" }}>{b.customer.phone}</div>
                      </td>
                      <td>{b.package.name}</td>
                      <td>{b.travelDate}</td>
                      <td>
                        <strong>{formatINR(b.amount)}</strong>
                      </td>
                      <td>
                        <span className={`payment-badge ${b.paymentStatus.toLowerCase()}`}>
                          {b.paymentStatus}
                        </span>
                      </td>
                      <td>
                        <span className={`booking-status-badge ${b.status.toLowerCase().replace(/\s+/g, "-")}`}>
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: New Enquiries Feed */}
        <div className="dashboard-panel-card">
          <div className="panel-header-bar">
            <h3>
              <i className="bi bi-envelope-exclamation-fill" /> New Enquiries & Leads
            </h3>
            <span style={{ fontSize: "0.75rem", background: "#fff1f2", color: "#e11d48", padding: "2px 8px", borderRadius: "12px", fontWeight: 700 }}>
              {newEnquiriesCount} New
            </span>
          </div>

          <div className="panel-body-content">
            <div className="enquiries-feed-list">
              {displayEnquiries.slice(0, 4).map((enq) => (
                <div
                  key={enq.id}
                  className="enquiry-feed-item"
                  onClick={() => setSelectedEnquiry(enq)}
                >
                  <div className="enquiry-top-line">
                    <div className="enquiry-customer-left">
                      <div className="enquiry-avatar-circle">
                        {enq.customerName.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <span className="enquiry-cust-name">{enq.customerName}</span>
                        <div style={{ fontSize: "0.72rem", color: "#64748b" }}>{enq.phone}</div>
                      </div>
                    </div>
                    <span className={`enquiry-badge ${enq.status.toLowerCase()}`}>
                      {enq.status}
                    </span>
                  </div>

                  <div className="enquiry-meta-row">
                    <span className="enquiry-pkg-tag">
                      <i className="bi bi-geo-alt-fill" style={{ color: "#e11d48", fontSize: "0.7rem", marginRight: "4px" }} />
                      {enq.packageInterested}
                    </span>
                    <span>{enq.timeAgo}</span>
                  </div>

                  <p className="enquiry-message-snippet">
                    "{enq.message}"
                  </p>

                  <div className="enquiry-actions-row">
                    <button
                      type="button"
                      className="btn-secondary-white btn-xs"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.open(`https://wa.me/${enq.phone.replace(/[^0-9]/g, "")}`, "_blank");
                      }}
                    >
                      <i className="bi bi-whatsapp" style={{ color: "#10b981" }} /> WhatsApp
                    </button>
                    <button
                      type="button"
                      className="btn-primary-red btn-xs"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleUpdateEnquiryStatus(enq.id, "Contacted");
                      }}
                    >
                      Mark Contacted
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================
          MODAL: ENQUIRY DETAILS & ACTIONS
         ========================================================= */}
      {selectedEnquiry && (
        <div className="booking-modal-overlay" onClick={() => setSelectedEnquiry(null)}>
          <div className="booking-modal-box medium" onClick={(e) => e.stopPropagation()}>
            <div className="booking-modal-header">
              <div className="modal-header-title-box">
                <div className="modal-header-icon" style={{ background: "#eff6ff", color: "#2563eb" }}>
                  <i className="bi bi-person-lines-fill" />
                </div>
                <div>
                  <h3>Customer Enquiry: {selectedEnquiry.customerName}</h3>
                  <p>Received: {selectedEnquiry.timeAgo} via {selectedEnquiry.source}</p>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-icon-btn"
                onClick={() => setSelectedEnquiry(null)}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <div className="booking-modal-body">
              <div className="detail-section-card" style={{ marginBottom: "1rem" }}>
                <div className="detail-section-header">
                  <h4><i className="bi bi-geo-alt" /> Travel Preference</h4>
                  <span className={`enquiry-badge ${selectedEnquiry.status.toLowerCase()}`}>
                    {selectedEnquiry.status}
                  </span>
                </div>
                <div className="detail-info-row">
                  <span className="detail-info-label">Package Interested</span>
                  <span className="detail-info-val">{selectedEnquiry.packageInterested}</span>
                </div>
                <div className="detail-info-row">
                  <span className="detail-info-label">Destination</span>
                  <span className="detail-info-val">{selectedEnquiry.destination}</span>
                </div>
                <div className="detail-info-row">
                  <span className="detail-info-label">Travellers</span>
                  <span className="detail-info-val">{selectedEnquiry.travellersCount} Persons</span>
                </div>
                <div className="detail-info-row">
                  <span className="detail-info-label">Target Travel Month</span>
                  <span className="detail-info-val">{selectedEnquiry.preferredMonth}</span>
                </div>
                <div className="detail-info-row">
                  <span className="detail-info-label">Budget</span>
                  <span className="detail-info-val">{selectedEnquiry.budgetRange}</span>
                </div>
              </div>

              <div className="detail-section-card">
                <div className="detail-section-header">
                  <h4><i className="bi bi-chat-left-quote" /> Customer Message</h4>
                </div>
                <p style={{ margin: "4px 0 0 0", fontSize: "0.85rem", color: "#334155", lineHeight: 1.5 }}>
                  {selectedEnquiry.message}
                </p>
              </div>

              <div style={{ marginTop: "1rem", display: "flex", gap: "8px", alignItems: "center" }}>
                <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "#64748b" }}>Change Status:</span>
                {["New", "Contacted", "Converted", "Closed"].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`btn-secondary-white btn-xs ${selectedEnquiry.status === st ? "active" : ""}`}
                    onClick={() => handleUpdateEnquiryStatus(selectedEnquiry.id, st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="booking-modal-footer">
              <button
                type="button"
                className="btn-secondary-white"
                onClick={() => setSelectedEnquiry(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn-primary-red"
                onClick={() => {
                  setSelectedEnquiry(null);
                  if (setCurrentView) setCurrentView("add-booking");
                }}
              >
                <i className="bi bi-ticket-perforated" /> Convert to Booking
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL: QUICK BOOKING VIEW
         ========================================================= */}
      {selectedBooking && (
        <div className="booking-modal-overlay" onClick={() => setSelectedBooking(null)}>
          <div className="booking-modal-box medium" onClick={(e) => e.stopPropagation()}>
            <div className="booking-modal-header">
              <div className="modal-header-title-box">
                <div className="modal-header-icon">
                  <i className="bi bi-ticket-perforated" />
                </div>
                <div>
                  <h3>Booking {selectedBooking.bookingId}</h3>
                  <p>{selectedBooking.customer.fullName || selectedBooking.customer.name}</p>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-icon-btn"
                onClick={() => setSelectedBooking(null)}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <div className="booking-modal-body">
              <div className="detail-section-card">
                <div className="detail-info-row">
                  <span className="detail-info-label">Package</span>
                  <span className="detail-info-val">{selectedBooking.package.name}</span>
                </div>
                <div className="detail-info-row">
                  <span className="detail-info-label">Travel Date</span>
                  <span className="detail-info-val">{selectedBooking.travelDate}</span>
                </div>
                <div className="detail-info-row">
                  <span className="detail-info-label">Travellers</span>
                  <span className="detail-info-val">{selectedBooking.travellers}</span>
                </div>
                <div className="detail-info-row">
                  <span className="detail-info-label">Total Amount</span>
                  <span className="detail-info-val">{formatINR(selectedBooking.amount)}</span>
                </div>
                <div className="detail-info-row">
                  <span className="detail-info-label">Amount Paid</span>
                  <span className="detail-info-val" style={{ color: "#059669" }}>{formatINR(selectedBooking.amountPaid)}</span>
                </div>
                <div className="detail-info-row">
                  <span className="detail-info-label">Payment Status</span>
                  <span className={`payment-badge ${selectedBooking.paymentStatus.toLowerCase()}`}>{selectedBooking.paymentStatus}</span>
                </div>
                <div className="detail-info-row">
                  <span className="detail-info-label">Trip Coordinator</span>
                  <span className="detail-info-val">{selectedBooking.tripCoordinator?.name || "Pending"}</span>
                </div>
              </div>
            </div>

            <div className="booking-modal-footer">
              <button
                type="button"
                className="btn-secondary-white"
                onClick={() => setSelectedBooking(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn-primary-red"
                onClick={() => {
                  setSelectedBooking(null);
                  if (setCurrentView) setCurrentView("all-bookings");
                }}
              >
                Go to Bookings Page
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

export default DashboardView;
