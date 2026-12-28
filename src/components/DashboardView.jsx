import { useState, useMemo, useEffect, useCallback } from "react";
import { packagesApi, bookingsApi, usersApi, couponsApi, dashboardApi } from "../services/api";
import "../styles/Dashboard.css";

export function formatINR(val) {
  if (!val && val !== 0) return "₹0";
  return "₹" + Number(val).toLocaleString("en-IN");
}

export function DashboardView({ setCurrentView, searchQuery = "" }) {
  // Live API States
  const [packages, setPackages] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [liveUserStats, setLiveUserStats] = useState({
    totalRegistered: 0,
    loggedInCount: 0,
    touristsCount: 0,
    agentsCount: 0,
  });
  const [loading, setLoading] = useState(true);

  // Inquiries State (Empty until Inquiry API is created)
  const [enquiries, setEnquiries] = useState([]);
  const [bookedRevenue, setBookedRevenue] = useState(0);
  const [customerBookingCount, setCustomerBookingCount] = useState(0);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [selectedDeparture, setSelectedDeparture] = useState(null);

  // Toast feedback
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const [pkgRes, bookRes, usersRes, couponsRes, statsRes] = await Promise.all([
        packagesApi.getAll({ limit: 100 }),
        bookingsApi.getAll({ limit: 100 }),
        usersApi.getAll({ limit: 100 }).catch(() => ({ data: [], stats: {} })),
        couponsApi.getAll({ limit: 100 }).catch(() => ({ data: [] })),
        dashboardApi.getStats().catch(() => ({ data: null })),
      ]);
      setPackages(Array.isArray(pkgRes.data) ? pkgRes.data : []);
      setBookings(Array.isArray(bookRes.data) ? bookRes.data : []);
      setCoupons(Array.isArray(couponsRes?.data) ? couponsRes.data : []);
      if (statsRes?.data) {
        setBookedRevenue(Number(statsRes.data.customerBookings?.bookedRevenue || 0));
        setCustomerBookingCount(Number(statsRes.data.customerBookings?.total || 0));
        const mappedEnquiries = (statsRes.data.recentEnquiries || []).map((enq) => {
          const dest = enq.package?.packageName || enq.destination || "General Enquiry";
          const formattedDate = enq.createdAt
            ? new Date(enq.createdAt).toLocaleDateString("en-IN")
            : "";
          return {
            id: enq.id,
            customerName: enq.customerName || "Guest",
            email: enq.email || "",
            phone: enq.phone || "",
            destination: dest,
            packageInterested: dest,
            message: enq.message || "",
            status: enq.status === "NEW" ? "New" : (enq.status || "New"),
            date: formattedDate,
            timeAgo: formattedDate,
          };
        });
        setEnquiries(mappedEnquiries);
      }
      const uStats = usersRes?.stats || {};
      const websiteUsers = Array.isArray(usersRes?.data)
        ? usersRes.data.filter((u) => (u.role || "").toUpperCase() !== "ADMIN")
        : [];
      setLiveUserStats({
        totalRegistered: uStats.totalRegisteredWebsiteUsers ?? websiteUsers.length,
        loggedInCount: uStats.loggedInCount ?? websiteUsers.filter((u) => u.isLoggedIn).length,
        touristsCount: uStats.totalTouristsCount ?? websiteUsers.filter((u) => u.role === "USER").length,
        agentsCount: uStats.totalAgentsCount ?? websiteUsers.filter((u) => u.role === "AGENT").length,
      });
    } catch (err) {
      console.error("Dashboard data load error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  // Lock background scroll when modal is open
  useEffect(() => {
    if (selectedEnquiry || selectedDeparture) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [selectedEnquiry, selectedDeparture]);

  // Live KPI Calculations from database
  const totalPackages = packages.length;
  const activeTrips = bookings.filter((t) => t.status === "OPEN" || t.status === "FAST_FILLING").length;
  const totalBookings = customerBookingCount || bookings.length;
  const newEnquiriesCount = enquiries.filter((e) => e.status === "New" || e.status === "NEW").length;
  const totalRegisteredUsers = liveUserStats.totalRegistered;

  const activeCouponsCount = useMemo(() => {
    const now = new Date();
    return coupons.filter((c) => c.isActive && (!c.validUntil || new Date(c.validUntil) >= now)).length;
  }, [coupons]);

  // Real booked revenue from CustomerBooking records (authoritative backend aggregate)
  const totalRevenue = bookedRevenue;

  const totalSeatsFleet = useMemo(() => {
    return bookings.reduce((sum, b) => sum + (b.totalSeats || 0), 0);
  }, [bookings]);

  const totalBookedSeats = useMemo(() => {
    return bookings.reduce((sum, b) => sum + (b.bookedSeats || 0), 0);
  }, [bookings]);

  // Live Upcoming departures (next 4)
  const upcomingDepartures = useMemo(() => {
    let list = [...bookings].filter((t) => t.status !== "CANCELLED" && t.status !== "COMPLETED");
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((t) =>
        (t.package?.packageName || "").toLowerCase().includes(q) ||
        (t.departurePlace || "").toLowerCase().includes(q) ||
        (t.arrivalPlace || "").toLowerCase().includes(q) ||
        (t.captianName || "").toLowerCase().includes(q)
      );
    }
    return list.slice(0, 4);
  }, [bookings, searchQuery]);

  // Live Recent departures / bookings (latest 5)
  const recentBookings = useMemo(() => {
    let list = [...bookings];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((b) =>
        (b.package?.packageName || "").toLowerCase().includes(q) ||
        (b.captianName || "").toLowerCase().includes(q) ||
        (b.vehicleName || "").toLowerCase().includes(q) ||
        String(b.id).includes(q)
      );
    }
    return list.slice(0, 5);
  }, [bookings, searchQuery]);

  // Filtered Enquiries
  const displayEnquiries = useMemo(() => {
    if (!searchQuery.trim()) return enquiries;
    const q = searchQuery.toLowerCase();
    return enquiries.filter((e) =>
      (e.customerName || "").toLowerCase().includes(q) ||
      (e.destination || "").toLowerCase().includes(q) ||
      (e.phone || "").includes(q) ||
      (e.email || "").toLowerCase().includes(q)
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

  const formatDateTime = (dateStr) => {
    if (!dateStr) return "N/A";
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="dashboard-page-container">
      {/* 1. Welcome Header Banner */}
      <div className="dashboard-welcome-banner">
        <div className="welcome-text-col">
          <h1>
            Welcome back, Admin <i className="bi bi-patch-check-fill text-primary ms-1" style={{ fontSize: "1.2rem" }} />
          </h1>
          <p>
            Here is the real-time operational overview of RS Holidays packages, scheduled departures, fleet capacity, and reservations.
          </p>
        </div>

        <div className="quick-actions-toolbar">
          <button
            type="button"
            className="btn-quick-shortcut primary"
            onClick={() => setCurrentView && setCurrentView("add-departure")}
          >
            <i className="bi bi-calendar-plus" /> Schedule Departure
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
            onClick={() => setCurrentView && setCurrentView("add-blog")}
          >
            <i className="bi bi-journal-plus" /> Write Blog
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

      {/* 2. Key Metrics Grid (Live Database Data) */}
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
            <span className="kpi-title-label">Live Packages</span>
            <span className="kpi-metric-val">{totalPackages}</span>
            <span className="kpi-meta-badge">In SQL Server Database</span>
          </div>
       
        </div>

        {/* Metric 2: Active / Upcoming Trips */}
        <div
          className="kpi-card"
          onClick={() => setCurrentView && setCurrentView("all-departures")}
          title="Click to view Upcoming Departures"
        >
          <div className="kpi-icon-circle" style={{ background: "#ecfdf5", color: "#059669" }}>
            <i className="bi bi-calendar2-week-fill" />
          </div>
          <div className="kpi-content-box">
            <span className="kpi-title-label">Active Departures</span>
            <span className="kpi-metric-val">{activeTrips}</span>
            <span className="kpi-meta-badge positive">Accepting reservations</span>
          </div>
        </div>

        {/* Metric 3: Total Bookings / Departures */}
        <div
          className="kpi-card"
          onClick={() => setCurrentView && setCurrentView("all-departures")}
          title="Click to view Bookings"
        >
          <div className="kpi-icon-circle" style={{ background: "#faf5ff", color: "#7c3aed" }}>
            <i className="bi bi-bus-front-fill" />
          </div>
          <div className="kpi-content-box">
            <span className="kpi-title-label">Total Departures</span>
            <span className="kpi-metric-val">{totalBookings}</span>
            <span className="kpi-meta-badge positive">Scheduled fleet trips</span>
          </div>
        </div>

        {/* Metric 4: Seat Capacity */}
        <div
          className="kpi-card"
          title="Total fleet seat occupancy"
        >
          <div className="kpi-icon-circle" style={{ background: "#fffbeb", color: "#d97706" }}>
            <i className="bi bi-people-fill" />
          </div>
          <div className="kpi-content-box">
            <span className="kpi-title-label">Seat Occupancy</span>
            <span className="kpi-metric-val">
              {totalBookedSeats} / {totalSeatsFleet}
            </span>
            <span className="kpi-meta-badge alert">
              {totalSeatsFleet > 0 ? Math.round((totalBookedSeats / totalSeatsFleet) * 100) : 0}% Filled
            </span>
          </div>
        </div>

        {/* Metric 5: Registered Users */}
        <div
          className="kpi-card"
          onClick={() => setCurrentView && setCurrentView("users")}
          title="Customer user accounts"
        >
          <div className="kpi-icon-circle" style={{ background: "#f1f5f9", color: "#334155" }}>
            <i className="bi bi-person-check-fill" />
          </div>
          <div className="kpi-content-box">
            <span className="kpi-title-label">Registered Users</span>
            <span className="kpi-metric-val">{totalRegisteredUsers.toLocaleString()}</span>
            <span className="kpi-meta-badge positive">
              {liveUserStats.loggedInCount} Online • {liveUserStats.touristsCount}T / {liveUserStats.agentsCount}A
            </span>
          </div>
        </div>

        {/* Metric 6: Revenue */}
        <div
          className="kpi-card"
          onClick={() => setCurrentView && setCurrentView("all-departures")}
          title="Estimated booked revenue"
        >
          <div className="kpi-icon-circle" style={{ background: "#fff1f2", color: "#e11d48" }}>
            <i className="bi bi-currency-rupee" />
          </div>
          <div className="kpi-content-box">
            <span className="kpi-title-label">Booked Revenue</span>
            <span className="kpi-metric-val">{formatINR(totalRevenue)}</span>
            <span className="kpi-meta-badge positive">From scheduled seats</span>
          </div>
        </div>

        {/* Metric 7: New Enquiries */}
        <div
          className="kpi-card"
          title="Customer travel inquiries"
        >
          <div className="kpi-icon-circle" style={{ background: "#fef2f2", color: "#dc2626" }}>
            <i className="bi bi-chat-left-dots-fill" />
          </div>
          <div className="kpi-content-box">
            <span className="kpi-title-label">Inquiries & Leads</span>
            <span className="kpi-metric-val">{enquiries.length}</span>
            <span className="kpi-meta-badge alert">{newEnquiriesCount} Pending</span>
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
            <span className="kpi-metric-val">
              {activeCouponsCount} {activeCouponsCount === 1 ? "Offer" : "Offers"}
            </span>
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
              <i className="bi bi-bus-front-fill" /> Upcoming Scheduled Departures
            </h3>
            <button
              type="button"
              className="panel-action-link"
              onClick={() => setCurrentView && setCurrentView("all-departures")}
            >
              View All Departures ({bookings.length}) <i className="bi bi-chevron-right" />
            </button>
          </div>

          <div className="panel-body-content" style={{ padding: 0 }}>
            {loading ? (
              <div className="text-center py-4 text-muted">
                <span className="spinner-border spinner-border-sm me-2"></span> Loading departures...
              </div>
            ) : upcomingDepartures.length === 0 ? (
              <div className="text-center py-4 text-muted">No scheduled departures yet.</div>
            ) : (
              <div className="bookings-table-wrapper">
                <table className="bookings-table">
                  <thead>
                    <tr>
                      <th>Trip / Package</th>
                      <th>Departure Date & Place</th>
                      <th>Seats Ratio</th>
                      <th>Captain</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {upcomingDepartures.map((trip) => {
                      const bookedRatio = trip.totalSeats > 0 ? Math.round((trip.bookedSeats / trip.totalSeats) * 100) : 0;
                      const pkg = trip.package || {};

                      return (
                        <tr
                          key={trip.id}
                          style={{ cursor: "pointer" }}
                          onClick={() => setSelectedDeparture(trip)}
                        >
                          <td>
                            <div>
                              <strong style={{ color: "#0f172a", fontSize: "0.85rem", display: "block" }}>
                                {pkg.packageName || `Package #${trip.packageId}`}
                              </strong>
                              <span style={{ fontSize: "0.72rem", color: "#64748b" }}>
                                Trip #{trip.id} • {pkg.toPlace || trip.arrivalPlace}
                              </span>
                            </div>
                          </td>
                          <td>
                            <div style={{ fontSize: "0.825rem", fontWeight: 700, color: "#0f172a" }}>
                              {formatDateTime(trip.departureTime)}
                            </div>
                            <span style={{ fontSize: "0.72rem", color: "#64748b" }}>
                              {trip.departurePlace}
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
                              {trip.captianName || "Captain Pending"}
                            </span>
                            <div style={{ fontSize: "0.7rem", color: "#94a3b8" }}>
                              {trip.vehicleName}
                            </div>
                          </td>
                          <td>
                            <span className="badge bg-success" style={{ fontSize: "0.75rem" }}>
                              {trip.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right: Operational Health */}
        <div className="dashboard-panel-card">
          <div className="panel-header-bar">
            <h3>
              <i className="bi bi-pie-chart-fill" /> Fleet & Booking Health
            </h3>
            <span style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 600 }}>Real-Time Data</span>
          </div>

          <div className="panel-body-content">
            <div className="financial-split-row">
              <div className="fin-split-box collected">
                <div className="fin-box-label">Booked Seats</div>
                <div className="fin-box-amount" style={{ color: "#059669" }}>
                  {totalBookedSeats}
                </div>
              </div>
              <div className="fin-split-box pending">
                <div className="fin-box-label">Available Capacity</div>
                <div className="fin-box-amount" style={{ color: "#2563eb" }}>
                  {Math.max(0, totalSeatsFleet - totalBookedSeats)}
                </div>
              </div>
            </div>

            <div className="ratio-progress-bar">
              <div
                className="ratio-fill-collected"
                style={{ width: `${totalSeatsFleet > 0 ? (totalBookedSeats / totalSeatsFleet) * 100 : 0}%` }}
              />
            </div>

            <div style={{ fontWeight: 700, fontSize: "0.85rem", color: "#0f172a", marginBottom: "8px", marginTop: "1rem" }}>
              Active Packages in Database
            </div>
            <div className="popular-dest-list">
              {packages.slice(0, 4).map((p) => (
                <div key={p.id} className="dest-stat-row">
                  <span>
                    <i className="bi bi-geo-alt-fill text-danger me-1" />
                    {p.packageName} ({p.toPlace || p.state})
                  </span>
                  <strong>₹{p.prices?.toLocaleString("en-IN")}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Row 2: Recent Departures List & Inquiries */}
      <div className="dashboard-main-row" style={{ marginTop: "1.5rem" }}>
        {/* Left: Recent Departures */}
        <div className="dashboard-panel-card">
          <div className="panel-header-bar">
            <h3>
              <i className="bi bi-clock-history" /> Recent Scheduled Trips
            </h3>
            <button
              type="button"
              className="panel-action-link"
              onClick={() => setCurrentView && setCurrentView("all-departures")}
            >
              Manage All ({totalBookings}) <i className="bi bi-chevron-right" />
            </button>
          </div>

          <div className="panel-body-content" style={{ padding: 0 }}>
            {recentBookings.length === 0 ? (
              <div className="text-center py-4 text-muted">No departures created yet.</div>
            ) : (
              <div className="bookings-table-wrapper">
                <table className="bookings-table">
                  <thead>
                    <tr>
                      <th>Trip ID</th>
                      <th>Package Name</th>
                      <th>Route</th>
                      <th>Captain & Vehicle</th>
                      <th>Price</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentBookings.map((b) => (
                      <tr
                        key={b.id}
                        style={{ cursor: "pointer" }}
                        onClick={() => setSelectedDeparture(b)}
                      >
                        <td>
                          <span className="booking-id-tag">#{b.id}</span>
                        </td>
                        <td>
                          <strong style={{ color: "#0f172a" }}>
                            {b.package?.packageName || `Package #${b.packageId}`}
                          </strong>
                        </td>
                        <td>
                          {b.departurePlace} → {b.arrivalPlace}
                        </td>
                        <td>
                          <div>{b.captianName}</div>
                          <div style={{ fontSize: "0.72rem", color: "#64748b" }}>
                            {b.vehicleName} ({b.vehicleNumber})
                          </div>
                        </td>
                        <td>
                          <strong>₹{(b.tripPrice ?? b.package?.prices ?? 0).toLocaleString("en-IN")}</strong>
                        </td>
                        <td>
                          <span className="badge bg-primary">
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right: New Enquiries Feed (Empty until inquiries API is built) */}
        <div className="dashboard-panel-card">
          <div className="panel-header-bar">
            <h3>
              <i className="bi bi-envelope-exclamation-fill" /> Inquiries & Leads
            </h3>
            <span style={{ fontSize: "0.75rem", background: "#fff1f2", color: "#e11d48", padding: "2px 8px", borderRadius: "12px", fontWeight: 700 }}>
              {newEnquiriesCount} New
            </span>
          </div>

          <div className="panel-body-content">
            {displayEnquiries.length === 0 ? (
              <div className="text-center py-4 text-muted">No inquiries yet.</div>
            ) : (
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
                        {(enq.customerName || "G").slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <span className="enquiry-cust-name">{enq.customerName}</span>
                        <div style={{ fontSize: "0.72rem", color: "#64748b" }}>{enq.phone}</div>
                      </div>
                    </div>
                    <span className={`enquiry-badge ${(enq.status || "").toLowerCase()}`}>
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
                </div>
              ))}
            </div>
            )}
          </div>
        </div>
      </div>

      {/* Selected Departure Detail Modal */}
      {selectedDeparture && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title fw-bold">
                  Scheduled Trip #{selectedDeparture.id}
                </h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setSelectedDeparture(null)}
                ></button>
              </div>
              <div className="modal-body p-4">
                <h6 className="fw-bold text-danger fs-5 mb-2">
                  {selectedDeparture.package?.packageName || `Package #${selectedDeparture.packageId}`}
                </h6>
                <p className="text-muted small mb-3">
                  {selectedDeparture.departurePlace} → {selectedDeparture.arrivalPlace}
                </p>
                <div className="row g-2 mb-3">
                  <div className="col-6">
                    <div className="p-2 border rounded bg-light">
                      <div className="text-muted small">Departure Time:</div>
                      <div className="fw-bold small">{formatDateTime(selectedDeparture.departureTime)}</div>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="p-2 border rounded bg-light">
                      <div className="text-muted small">Captain & Vehicle:</div>
                      <div className="fw-bold small">{selectedDeparture.captianName}</div>
                      <div className="text-secondary small">{selectedDeparture.vehicleName}</div>
                    </div>
                  </div>
                </div>
                <div className="d-flex justify-content-between align-items-center p-2 bg-light rounded">
                  <span>Seats: {selectedDeparture.bookedSeats} / {selectedDeparture.totalSeats} booked</span>
                  <span className="fw-bold text-success">
                    ₹{(selectedDeparture.tripPrice ?? selectedDeparture.package?.prices ?? 0).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSelectedDeparture(null)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => {
                    setSelectedDeparture(null);
                    setCurrentView && setCurrentView("all-departures");
                  }}
                >
                  Go to Upcoming Departures
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Selected Enquiry Detail Modal */}
      {selectedEnquiry && (
        <div className="modal fade show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title fw-bold">Customer Inquiry</h5>
                <button
                  type="button"
                  className="btn-close btn-close-white"
                  onClick={() => setSelectedEnquiry(null)}
                ></button>
              </div>
              <div className="modal-body p-4">
                <h6 className="fw-bold text-dark">{selectedEnquiry.customerName}</h6>
                <div className="text-muted small mb-2">{selectedEnquiry.phone} • {selectedEnquiry.email}</div>
                <div className="badge bg-danger mb-3">{selectedEnquiry.packageInterested}</div>
                <div className="p-3 bg-light rounded border text-secondary small">
                  "{selectedEnquiry.message}"
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setSelectedEnquiry(null)}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn btn-success btn-sm"
                  onClick={() => handleUpdateEnquiryStatus(selectedEnquiry.id, "Contacted")}
                >
                  Mark as Contacted
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Feedback */}
      {showToast && (
        <div className="position-fixed bottom-0 end-0 p-3" style={{ zIndex: 9999 }}>
          <div className="toast show align-items-center text-white bg-dark border-0 shadow-lg" role="alert">
            <div className="d-flex">
              <div className="toast-body">{toastMessage}</div>
              <button
                type="button"
                className="btn-close btn-close-white me-2 m-auto"
                onClick={() => setShowToast(false)}
              ></button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardView;
