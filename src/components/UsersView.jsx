import { useState, useMemo, useEffect } from "react";
import { initialUsers } from "../data/usersData";
import "../styles/Users.css";

export function UsersView({ searchQuery: globalSearch = "" }) {
  const [usersList, setUsersList] = useState(initialUsers);
  const [localSearch, setLocalSearch] = useState("");
  const [sessionFilter, setSessionFilter] = useState("All");
  const [deviceFilter, setDeviceFilter] = useState("All");
  const [authFilter, setAuthFilter] = useState("All");
  const [roleFilter, setRoleFilter] = useState("All");

  // Selected user for audit history modal
  const [auditUser, setAuditUser] = useState(null);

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
    if (auditUser) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [auditUser]);

  // Combined search
  const effectiveSearch = (globalSearch || localSearch).trim().toLowerCase();

  // Metrics
  const totalUsersCount = 1420; // total catalog count
  const onlineNowCount = usersList.filter((u) => u.lastLogin.sessionStatus === "Online Now").length;
  const activeTodayCount = usersList.filter((u) => u.lastLogin.sessionStatus !== "Offline").length;
  const suspendedCount = usersList.filter((u) => u.accountStatus === "Suspended").length;

  // Filtered list
  const filteredUsers = useMemo(() => {
    return usersList.filter((user) => {
      // Search
      if (effectiveSearch) {
        const nameMatch = user.name.toLowerCase().includes(effectiveSearch);
        const emailMatch = user.email.toLowerCase().includes(effectiveSearch);
        const phoneMatch = user.phone.includes(effectiveSearch);
        const ipMatch = user.lastLogin.ipAddress.includes(effectiveSearch);
        const cityMatch = user.city.toLowerCase().includes(effectiveSearch);
        if (!nameMatch && !emailMatch && !phoneMatch && !ipMatch && !cityMatch) return false;
      }
      // Session status
      if (sessionFilter !== "All" && user.lastLogin.sessionStatus !== sessionFilter) {
        return false;
      }
      // Device
      if (deviceFilter !== "All" && user.lastLogin.deviceType !== deviceFilter) {
        return false;
      }
      // Auth method
      if (authFilter !== "All" && !user.lastLogin.authMethod.toLowerCase().includes(authFilter.toLowerCase())) {
        return false;
      }
      // Role
      if (roleFilter !== "All" && user.role !== roleFilter) {
        return false;
      }
      return true;
    });
  }, [usersList, effectiveSearch, sessionFilter, deviceFilter, authFilter, roleFilter]);

  // Handlers
  const handleCopyIP = (ip) => {
    navigator.clipboard.writeText(ip);
    triggerToast(`Copied IP ${ip} to clipboard!`);
  };

  const handleTerminateSession = (userId, userName) => {
    setUsersList((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          return {
            ...u,
            lastLogin: {
              ...u.lastLogin,
              sessionStatus: "Offline",
              timeAgo: "Session Terminated",
            },
          };
        }
        return u;
      })
    );
    triggerToast(`Active session for ${userName} terminated successfully.`);
  };

  const handleToggleSuspend = (userId, currentStatus, userName) => {
    const newStatus = currentStatus === "Active" ? "Suspended" : "Active";
    setUsersList((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, accountStatus: newStatus } : u))
    );
    triggerToast(`User ${userName} account is now ${newStatus}.`);
  };

  const handleResetPassword = (userName, email) => {
    triggerToast(`Password reset link dispatched to ${email}!`);
  };

  const handleExportCSV = () => {
    const headers = "User ID,Name,Email,Phone,City,Role,Total Bookings,Total Spent,Last Login Time,IP Address,Location,Device,Auth Method,Session Status,Account Status\n";
    const rows = filteredUsers.map((u) =>
      `"${u.id}","${u.name}","${u.email}","${u.phone}","${u.city}","${u.role}","${u.totalBookings}","${u.totalSpent}","${u.lastLogin.timestamp}","${u.lastLogin.ipAddress}","${u.lastLogin.location}","${u.lastLogin.device}","${u.lastLogin.authMethod}","${u.lastLogin.sessionStatus}","${u.accountStatus}"`
    ).join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `RS_Holidays_User_Logins_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    triggerToast("User audit log exported successfully!");
  };

  return (
    <div className="users-view-container">
      {/* Header Bar */}
      <div className="users-header-bar">
        <div className="users-header-title-box">
          <h1>
            <i className="bi bi-people-fill" /> Registered Users & Login Activity
          </h1>
          <p>
            Monitor user account activity, real-time login sessions, IP addresses, devices, and security audits.
          </p>
        </div>

        <div className="users-header-actions">
          <button
            type="button"
            className="btn-secondary-white"
            onClick={() => triggerToast("User session data refreshed!")}
            title="Refresh login status"
          >
            <i className="bi bi-arrow-clockwise" /> Refresh
          </button>
          <button
            type="button"
            className="btn-primary-red"
            onClick={handleExportCSV}
          >
            <i className="bi bi-download" /> Export Audit Log
          </button>
        </div>
      </div>

      {/* KPI Cards Row */}
      <div className="users-stats-grid">
        <div className="users-stat-card">
          <div className="users-stat-icon-wrap icon-blue-soft">
            <i className="bi bi-people" />
          </div>
          <div className="users-stat-content">
            <span className="users-stat-label">Total Users</span>
            <span className="users-stat-value">{totalUsersCount.toLocaleString()}</span>
            <span className="users-stat-sub">+138 new this month</span>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="users-stat-icon-wrap icon-emerald-soft">
            <i className="bi bi-broadcast" />
          </div>
          <div className="users-stat-content">
            <span className="users-stat-label">Online Right Now</span>
            <span className="users-stat-value" style={{ color: "#059669" }}>
              <span className="online-pulse-dot" />
              {onlineNowCount} Active
            </span>
            <span className="users-stat-sub">Live sessions</span>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="users-stat-icon-wrap icon-amber-soft">
            <i className="bi bi-calendar2-check" />
          </div>
          <div className="users-stat-content">
            <span className="users-stat-label">Active Today</span>
            <span className="users-stat-value">{activeTodayCount}</span>
            <span className="users-stat-sub">Logged in past 24h</span>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="users-stat-icon-wrap icon-purple-soft">
            <i className="bi bi-google" />
          </div>
          <div className="users-stat-content">
            <span className="users-stat-label">OAuth Logins</span>
            <span className="users-stat-value">68%</span>
            <span className="users-stat-sub">Via Google Account</span>
          </div>
        </div>

        <div className="users-stat-card">
          <div className="users-stat-icon-wrap icon-rose-soft">
            <i className="bi bi-shield-slash" />
          </div>
          <div className="users-stat-content">
            <span className="users-stat-label">Suspended</span>
            <span className="users-stat-value" style={{ color: "#e11d48" }}>{suspendedCount}</span>
            <span className="users-stat-sub">Security flags</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="users-filter-bar">
        <div className="users-search-input-wrap">
          <i className="bi bi-search" />
          <input
            type="text"
            className="users-search-input"
            placeholder="Search by name, email, phone, IP or city..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
          />
        </div>

        <div className="users-filters-group">
          <select
            className="users-filter-select"
            value={sessionFilter}
            onChange={(e) => setSessionFilter(e.target.value)}
          >
            <option value="All">All Sessions</option>
            <option value="Online Now">Online Now</option>
            <option value="Active Today">Active Today</option>
            <option value="Offline">Offline</option>
          </select>

          <select
            className="users-filter-select"
            value={deviceFilter}
            onChange={(e) => setDeviceFilter(e.target.value)}
          >
            <option value="All">All Devices</option>
            <option value="Desktop">Desktop</option>
            <option value="Mobile">Mobile</option>
            <option value="Tablet">Tablet</option>
          </select>

          <select
            className="users-filter-select"
            value={authFilter}
            onChange={(e) => setAuthFilter(e.target.value)}
          >
            <option value="All">All Auth Methods</option>
            <option value="Google">Google OAuth</option>
            <option value="OTP">Mobile OTP</option>
            <option value="Email">Email Password</option>
          </select>

          <select
            className="users-filter-select"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="All">All Roles</option>
            <option value="Regular Traveler">Regular Traveler</option>
            <option value="VIP Traveler">VIP Traveler</option>
            <option value="Corporate Member">Corporate Member</option>
            <option value="Frequent Explorer">Frequent Explorer</option>
          </select>
        </div>
      </div>

      {/* Users & Logins Table */}
      <div className="users-table-card">
        <div className="users-table-wrapper">
          <table className="users-custom-table">
            <thead>
              <tr>
                <th>User Details</th>
                <th>Contact & Location</th>
                <th>Last Login Time</th>
                <th>IP Address & ISP</th>
                <th>Device & OS</th>
                <th>Auth Method</th>
                <th>Bookings / Spend</th>
                <th>Account Status</th>
                <th style={{ textAlign: "right" }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="9" style={{ textAlign: "center", padding: "3rem", color: "#64748b" }}>
                    <i className="bi bi-person-x" style={{ fontSize: "2rem", display: "block", marginBottom: "8px" }} />
                    No registered users match your search criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isOnline = user.lastLogin.sessionStatus === "Online Now";
                  const roleClass = user.role.includes("VIP")
                    ? "role-vip"
                    : user.role.includes("Corporate")
                    ? "role-corporate"
                    : "role-regular";

                  return (
                    <tr key={user.id}>
                      {/* User Profile */}
                      <td>
                        <div className="user-profile-cell">
                          {user.avatar ? (
                            <img
                              src={user.avatar}
                              alt={user.name}
                              className="user-avatar-img"
                            />
                          ) : (
                            <div className="user-avatar-fallback">
                              {user.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="user-info-text">
                            <span className="user-name-title">{user.name}</span>
                            <span className="user-email-text">{user.email}</span>
                            <span className={`user-role-pill ${roleClass}`}>{user.role}</span>
                          </div>
                        </div>
                      </td>

                      {/* Contact & Location */}
                      <td>
                        <div style={{ fontSize: "0.825rem", fontWeight: 600, color: "#0f172a" }}>
                          <a href={`tel:${user.phone}`} style={{ color: "inherit", textDecoration: "none" }}>
                            <i className="bi bi-telephone-fill" style={{ color: "#2563eb", marginRight: 5 }} />
                            {user.phone}
                          </a>
                        </div>
                        <div style={{ fontSize: "0.75rem", color: "#64748b", marginTop: 2 }}>
                          <i className="bi bi-geo-alt-fill" style={{ color: "#e11d48", marginRight: 4 }} />
                          {user.city}, {user.state}
                        </div>
                      </td>

                      {/* Last Login Time */}
                      <td>
                        <div className="last-login-cell">
                          <div className="last-login-main">
                            {isOnline && <span className="online-pulse-dot" />}
                            <span>{user.lastLogin.timeAgo}</span>
                          </div>
                          <span className="last-login-date">{user.lastLogin.timestamp}</span>
                        </div>
                      </td>

                      {/* IP Address & ISP */}
                      <td>
                        <div className="ip-info-box">
                          <div className="ip-address-row">
                            <span>{user.lastLogin.ipAddress}</span>
                            <button
                              type="button"
                              className="ip-copy-btn"
                              onClick={() => handleCopyIP(user.lastLogin.ipAddress)}
                              title="Copy IP Address"
                            >
                              <i className="bi bi-copy" />
                            </button>
                          </div>
                          <span className="ip-geo-text">
                            <i className="bi bi-globe" />
                            {user.lastLogin.location}
                          </span>
                          <span style={{ fontSize: "0.7rem", color: "#94a3b8" }}>
                            {user.lastLogin.isp}
                          </span>
                        </div>
                      </td>

                      {/* Device & OS */}
                      <td>
                        <div className="device-badge-box">
                          <div className="device-icon-circle">
                            <i
                              className={
                                user.lastLogin.deviceType === "Mobile"
                                  ? "bi bi-phone"
                                  : user.lastLogin.deviceType === "Tablet"
                                  ? "bi bi-tablet"
                                  : "bi bi-laptop"
                              }
                            />
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: "0.825rem" }}>
                              {user.lastLogin.device}
                            </div>
                            <span style={{ fontSize: "0.72rem", color: "#64748b" }}>
                              {user.lastLogin.os}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Auth Method */}
                      <td>
                        <span
                          className={`auth-badge ${
                            user.lastLogin.authMethod.includes("Google")
                              ? "auth-google"
                              : user.lastLogin.authMethod.includes("OTP")
                              ? "auth-otp"
                              : "auth-email"
                          }`}
                        >
                          <i
                            className={
                              user.lastLogin.authMethod.includes("Google")
                                ? "bi bi-google"
                                : user.lastLogin.authMethod.includes("OTP")
                                ? "bi bi-chat-left-dots"
                                : "bi bi-key-fill"
                            }
                          />
                          {user.lastLogin.authMethod}
                        </span>
                      </td>

                      {/* Bookings & Spend */}
                      <td>
                        <div style={{ fontWeight: 700, color: "#0f172a" }}>
                          {user.totalBookings} Bookings
                        </div>
                        <span style={{ fontSize: "0.75rem", color: "#059669", fontWeight: 600 }}>
                          ₹{user.totalSpent.toLocaleString("en-IN")} spent
                        </span>
                      </td>

                      {/* Status */}
                      <td>
                        <span
                          className={`acc-status-badge ${
                            user.accountStatus === "Active" ? "status-active" : "status-suspended"
                          }`}
                        >
                          {user.accountStatus}
                        </span>
                      </td>

                      {/* Actions */}
                      <td style={{ textAlign: "right" }}>
                        <div className="users-action-btn-group">
                          <button
                            type="button"
                            className="btn-user-action primary"
                            onClick={() => setAuditUser(user)}
                            title="View Login History & Audit"
                          >
                            <i className="bi bi-clock-history" />
                          </button>
                          {isOnline && (
                            <button
                              type="button"
                              className="btn-user-action danger"
                              onClick={() => handleTerminateSession(user.id, user.name)}
                              title="Terminate Session (Force Logout)"
                            >
                              <i className="bi bi-box-arrow-right" />
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn-user-action"
                            onClick={() => handleResetPassword(user.name, user.email)}
                            title="Send Password Reset Link"
                          >
                            <i className="bi bi-envelope-at" />
                          </button>
                          <button
                            type="button"
                            className={`btn-user-action ${user.accountStatus === "Active" ? "danger" : "primary"}`}
                            onClick={() => handleToggleSuspend(user.id, user.accountStatus, user.name)}
                            title={user.accountStatus === "Active" ? "Suspend Account" : "Activate Account"}
                          >
                            <i className={user.accountStatus === "Active" ? "bi bi-person-x" : "bi bi-person-check"} />
                          </button>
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

      {/* Login History & Security Audit Modal */}
      {auditUser && (
        <div className="booking-modal-overlay" onClick={() => setAuditUser(null)}>
          <div className="booking-modal-box medium" onClick={(e) => e.stopPropagation()}>
            <div className="booking-modal-header">
              <div className="modal-header-title-box">
                <div className="modal-header-icon">
                  <i className="bi bi-shield-check" />
                </div>
                <div>
                  <h3>Login History & Security Audit</h3>
                  <p>{auditUser.name} ({auditUser.email})</p>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-icon-btn"
                onClick={() => setAuditUser(null)}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <div className="audit-modal-body">
              <div className="audit-user-header">
                {auditUser.avatar && (
                  <img
                    src={auditUser.avatar}
                    alt={auditUser.name}
                    className="user-avatar-img"
                    style={{ width: 48, height: 48 }}
                  />
                )}
                <div>
                  <div style={{ fontWeight: 800, fontSize: "1rem", color: "#0f172a" }}>
                    {auditUser.name}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "#64748b" }}>
                    User ID: {auditUser.id} • Registered: {auditUser.registeredDate}
                  </div>
                </div>
              </div>

              <h4 style={{ fontSize: "0.875rem", fontWeight: 700, color: "#0f172a", marginBottom: "10px" }}>
                Recent Login Sessions (Last 30 Days):
              </h4>

              <div className="audit-timeline-list">
                {auditUser.loginHistory.map((item) => (
                  <div key={item.id} className="audit-log-item">
                    <div className="audit-log-left">
                      <div className="audit-log-time">
                        <i className="bi bi-clock" style={{ marginRight: 6, color: "#e11d48" }} />
                        {item.timestamp}
                      </div>
                      <div className="audit-log-meta">
                        <span><strong>IP:</strong> {item.ip}</span>
                        <span><strong>Location:</strong> {item.location}</span>
                        <span><strong>Device:</strong> {item.device}</span>
                      </div>
                    </div>
                    <div>
                      <span
                        className={`audit-log-status-tag ${
                          item.status === "Success"
                            ? "status-success"
                            : item.status.includes("Flagged")
                            ? "status-flagged"
                            : "status-failed"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="booking-modal-footer">
              <button
                type="button"
                className="btn-secondary-white"
                onClick={() => setAuditUser(null)}
              >
                Close Audit
              </button>
              <button
                type="button"
                className="btn-primary-red"
                onClick={() => {
                  handleTerminateSession(auditUser.id, auditUser.name);
                  setAuditUser(null);
                }}
              >
                <i className="bi bi-box-arrow-right" /> Force Logout All Devices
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

export default UsersView;
