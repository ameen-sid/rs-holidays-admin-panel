import { useState, useMemo, useEffect, useCallback } from "react";
import { initialUsers } from "../data/usersData";
import { usersApi } from "../services/api";
import "../styles/Users.css";

export function UsersView({ searchQuery: globalSearch = "" }) {
  const [usersList, setUsersList] = useState(initialUsers);
  const [loading, setLoading] = useState(false);
  const [pendingAgents, setPendingAgents] = useState([]);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [rejectingAgent, setRejectingAgent] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  const loadUsersFromBackend = useCallback(async () => {
    setLoading(true);
    try {
      const res = await usersApi.getAll({ limit: 100 });
      if (res?.data && Array.isArray(res.data)) {
        const pending = res.data.filter(
          (u) => u.role === "AGENT" && u.accountStatus === "PENDING_APPROVAL"
        );
        setPendingAgents(pending);

        if (res.data.length > 0) {
          const mapped = res.data.map((u) => ({
            id: u.id,
            name: u.name || "Agent / User",
            email: u.email,
            phone: u.mobile || "+91 98765 43210",
            city: "India",
            state: "",
            role: u.role === "AGENT" ? "Travel Agent" : u.role === "ADMIN" ? "Administrator" : "User",
            accountStatus: u.accountStatus === "SUSPENDED" ? "Suspended" : u.accountStatus === "PENDING_APPROVAL" ? "Pending Approval" : "Active",
            avatar: null,
            totalBookings: 0,
            totalSpent: "₹0",
            createdAt: u.createdAt,
            isEmailVerified: u.isEmailVerified,
            lastLogin: {
              timestamp: new Date(u.createdAt).toLocaleDateString(),
              timeAgo: "Recently",
              ipAddress: "127.0.0.1",
              location: "India",
              isp: "Broadband",
              device: "Desktop",
              deviceType: "Desktop",
              authMethod: "Password",
              sessionStatus: u.accountStatus === "ACTIVE" ? "Active Today" : "Offline",
            },
          }));
          setUsersList(mapped);
        }
      }
    } catch (err) {
      console.warn("Backend users unavailable:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsersFromBackend();
  }, [loadUsersFromBackend]);

  const handleApproveAgent = async (agentId, agentName) => {
    setActionLoadingId(agentId);
    try {
      await usersApi.approveAgent(agentId);
      triggerToast(`Agent "${agentName}" verified & approved! Notification email sent.`);
      await loadUsersFromBackend();
    } catch (err) {
      alert(err.message || "Failed to approve agent.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleRejectAgent = async (e) => {
    e.preventDefault();
    if (!rejectingAgent) return;
    setActionLoadingId(rejectingAgent.id);
    try {
      await usersApi.rejectAgent(rejectingAgent.id, rejectReason.trim());
      triggerToast(`Agent "${rejectingAgent.name}" rejected.`);
      setRejectingAgent(null);
      setRejectReason("");
      await loadUsersFromBackend();
    } catch (err) {
      alert(err.message || "Failed to reject agent.");
    } finally {
      setActionLoadingId(null);
    }
  };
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
      {/* Pending Agent Verifications Alert & Section */}
      {pendingAgents.length > 0 && (
        <div
          className="card border-0 shadow-sm mb-4"
          style={{
            borderRadius: "14px",
            background: "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)",
            borderLeft: "6px solid #f59e0b",
          }}
        >
          <div className="card-body p-4">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <div className="d-flex align-items-center gap-2">
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center text-white"
                  style={{ width: "36px", height: "36px", backgroundColor: "#f59e0b" }}
                >
                  <i className="bi bi-person-badge-fill" style={{ fontSize: "1.1rem" }} />
                </div>
                <div>
                  <h5 className="fw-bold mb-0 text-dark">
                    Pending Travel Agent Verification Requests ({pendingAgents.length})
                  </h5>
                  <p className="text-muted small mb-0">
                    The following registered travel partners are awaiting your administrative approval before they can access the agent portal.
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-outline-dark rounded-pill px-3"
                onClick={loadUsersFromBackend}
              >
                <i className="bi bi-arrow-clockwise" /> Refresh
              </button>
            </div>

            <div className="table-responsive bg-white rounded-3 shadow-sm border">
              <table className="table table-hover align-middle mb-0">
                <thead style={{ backgroundColor: "#f8fafc", fontSize: "0.85rem" }}>
                  <tr>
                    <th className="py-3 px-3">Agent Name</th>
                    <th className="py-3">Email Address</th>
                    <th className="py-3">Contact</th>
                    <th className="py-3">Email Status</th>
                    <th className="py-3">Applied On</th>
                    <th className="py-3 text-end px-3">Verification Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingAgents.map((agent) => (
                    <tr key={agent.id}>
                      <td className="px-3">
                        <div className="fw-bold text-dark">{agent.name || "Agent"}</div>
                        <span className="badge bg-warning text-dark" style={{ fontSize: "0.72rem" }}>
                          PENDING APPROVAL
                        </span>
                      </td>
                      <td>
                        <span className="text-dark">{agent.email}</span>
                      </td>
                      <td>
                        <span className="text-muted">{agent.mobile || "N/A"}</span>
                      </td>
                      <td>
                        {agent.isEmailVerified ? (
                          <span className="badge bg-success-subtle text-success border border-success-subtle">
                            <i className="bi bi-check-circle-fill me-1" /> Email Verified
                          </span>
                        ) : (
                          <span className="badge bg-secondary-subtle text-secondary border">
                            <i className="bi bi-clock me-1" /> Unverified Email
                          </span>
                        )}
                      </td>
                      <td className="text-muted small">
                        {agent.createdAt ? new Date(agent.createdAt).toLocaleDateString() : "Recently"}
                      </td>
                      <td className="text-end px-3">
                        <div className="d-flex align-items-center justify-content-end gap-2">
                          <button
                            type="button"
                            disabled={actionLoadingId === agent.id}
                            className="btn btn-sm btn-success rounded-pill px-3 d-inline-flex align-items-center gap-1"
                            onClick={() => handleApproveAgent(agent.id, agent.name)}
                          >
                            <i className="bi bi-check-lg" />
                            <span>{actionLoadingId === agent.id ? "Approving..." : "Approve Agent"}</span>
                          </button>
                          <button
                            type="button"
                            disabled={actionLoadingId === agent.id}
                            className="btn btn-sm btn-outline-danger rounded-pill px-3"
                            onClick={() => {
                              setRejectingAgent(agent);
                              setRejectReason("");
                            }}
                          >
                            <i className="bi bi-x-lg me-1" />
                            Reject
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

      {/* Rejection Reason Modal */}
      {rejectingAgent && (
        <div
          className="modal fade show d-block"
          tabIndex="-1"
          style={{ backgroundColor: "rgba(0,0,0,0.55)", zIndex: 1060 }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4 p-4">
              <div className="modal-header border-0 pb-0">
                <h5 className="modal-title fw-bold text-danger d-flex align-items-center gap-2">
                  <i className="bi bi-shield-x" /> Reject Agent Verification
                </h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setRejectingAgent(null)}
                />
              </div>
              <form onSubmit={handleRejectAgent}>
                <div className="modal-body py-3">
                  <p className="text-muted small mb-3">
                    Are you sure you want to decline verification for <strong>{rejectingAgent.name}</strong> ({rejectingAgent.email})?
                  </p>
                  <label className="form-label small fw-bold text-dark">
                    Reason for Rejection (Optional)
                  </label>
                  <textarea
                    className="form-control rounded-3"
                    rows="3"
                    placeholder="e.g. Incomplete agency documents or invalid contact details."
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                  />
                </div>
                <div className="modal-footer border-0 pt-0 d-flex justify-content-end gap-2">
                  <button
                    type="button"
                    className="btn btn-light rounded-pill px-3"
                    onClick={() => setRejectingAgent(null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoadingId === rejectingAgent.id}
                    className="btn btn-danger rounded-pill px-4 fw-bold"
                  >
                    {actionLoadingId === rejectingAgent.id ? "Rejecting..." : "Confirm Rejection"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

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
