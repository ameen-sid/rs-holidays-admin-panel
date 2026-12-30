import { useState, useMemo, useEffect, useCallback } from "react";
import { usersApi } from "../services/api";
import { AdminPagination } from "./AdminPagination";
import "../styles/Users.css";

function formatRelativeTime(isoStr) {
  if (!isoStr) return "Never logged in";
  const diffMs = Date.now() - new Date(isoStr).getTime();
  if (diffMs < 0) return "Just now";
  const sec = Math.floor(diffMs / 1000);
  if (sec < 60) return "Just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const days = Math.floor(hr / 24);
  return `${days}d ago`;
}

function formatDateTime(isoStr) {
  if (!isoStr) return "—";
  const d = new Date(isoStr);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatAccountStatus(status) {
  switch ((status || "").toUpperCase()) {
    case "ACTIVE":
      return { label: "Active", cls: "status-active" };
    case "PENDING_APPROVAL":
      return { label: "Pending Approval", cls: "status-pending" };
    case "PENDING_VERIFICATION":
      return { label: "Unverified Email", cls: "status-pending" };
    case "SUSPENDED":
      return { label: "Suspended", cls: "status-suspended" };
    case "REJECTED":
      return { label: "Rejected", cls: "status-suspended" };
    default:
      return { label: status || "Unknown", cls: "status-pending" };
  }
}

export function UsersView({ searchQuery: globalSearch = "" }) {
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const [pendingAgents, setPendingAgents] = useState([]);
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [rejectingAgent, setRejectingAgent] = useState(null);
  const [rejectReason, setRejectReason] = useState("");

  // Filters
  const [localSearch, setLocalSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL"); // ALL | USER (Tourist) | AGENT
  const [sessionFilter, setSessionFilter] = useState("ALL"); // ALL | LOGGED_IN | OFFLINE
  const [statusFilter, setStatusFilter] = useState("ALL"); // ALL | ACTIVE | PENDING_APPROVAL | PENDING_VERIFICATION | SUSPENDED

  // Selected user for audit history & booking history modal
  const [auditUser, setAuditUser] = useState(null);
  const [auditUserDetail, setAuditUserDetail] = useState(null);
  const [auditDetailLoading, setAuditDetailLoading] = useState(false);

  useEffect(() => {
    if (!auditUser?.id) return;
    let active = true;
    usersApi
      .getById(auditUser.id)
      .then((res) => {
        if (active) setAuditUserDetail(res?.data || null);
      })
      .catch(() => {
        if (active) setAuditUserDetail(null);
      })
      .finally(() => {
        if (active) setAuditDetailLoading(false);
      });
    return () => {
      active = false;
    };
  }, [auditUser]);

  // Toast feedback
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const loadUsersFromBackend = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const res = await usersApi.getAll({ limit: 100 });
      const rawList = Array.isArray(res?.data) ? res.data : [];

      // Keep website users (Tourists & Agents); exclude internal ADMIN accounts from website directory
      const websiteUsers = rawList.filter((u) => (u.role || "").toUpperCase() !== "ADMIN");

      setPendingAgents(
        websiteUsers.filter(
          (u) => (u.role || "").toUpperCase() === "AGENT" && u.accountStatus === "PENDING_APPROVAL"
        )
      );

      setUsersList(websiteUsers);
      setLastSyncedAt(new Date());
    } catch (err) {
      console.error("Failed to fetch live users:", err);
      setError(err.message || "Unable to fetch user data.");
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsersFromBackend(false);
    const interval = setInterval(() => {
      loadUsersFromBackend(true);
    }, 15000);
    return () => clearInterval(interval);
  }, [loadUsersFromBackend]);

  // Lock background scroll when modal open
  useEffect(() => {
    if (auditUser || rejectingAgent) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [auditUser, rejectingAgent]);

  // Live metrics calculated from real backend users
  const metrics = useMemo(() => {
    const totalRegistered = usersList.length;
    const loggedInNow = usersList.filter((u) => u.isLoggedIn).length;
    const touristsCount = usersList.filter((u) => (u.role || "").toUpperCase() === "USER").length;
    const agentsCount = usersList.filter((u) => (u.role || "").toUpperCase() === "AGENT").length;
    const suspendedCount = usersList.filter((u) => u.accountStatus === "SUSPENDED").length;
    return {
      totalRegistered,
      loggedInNow,
      touristsCount,
      agentsCount,
      suspendedCount,
    };
  }, [usersList]);

  // Combined search
  const effectiveSearch = (globalSearch || localSearch).trim().toLowerCase();

  // Filtered list (logged-in users sorted first, then newest registered)
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const filteredUsers = useMemo(() => {
    return usersList
      .filter((user) => {
        if (roleFilter !== "ALL" && (user.role || "").toUpperCase() !== roleFilter) {
          return false;
        }
        if (sessionFilter === "LOGGED_IN" && !user.isLoggedIn) {
          return false;
        }
        if (sessionFilter === "OFFLINE" && user.isLoggedIn) {
          return false;
        }
        if (statusFilter !== "ALL" && user.accountStatus !== statusFilter) {
          return false;
        }
        if (effectiveSearch) {
          const nameMatch = (user.name || "").toLowerCase().includes(effectiveSearch);
          const emailMatch = (user.email || "").toLowerCase().includes(effectiveSearch);
          const phoneMatch = (user.mobile || "").toLowerCase().includes(effectiveSearch);
          const ipMatch = (user.ipAddress || "").toLowerCase().includes(effectiveSearch);
          const typeMatch = (user.role === "AGENT" ? "agent" : "tourist").includes(effectiveSearch);
          if (!nameMatch && !emailMatch && !phoneMatch && !ipMatch && !typeMatch) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.isLoggedIn !== b.isLoggedIn) return a.isLoggedIn ? -1 : 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [usersList, roleFilter, sessionFilter, statusFilter, effectiveSearch]);

  useEffect(() => {
    setCurrentPage(1);
  }, [roleFilter, sessionFilter, statusFilter, effectiveSearch]);

  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage) || 1;
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredUsers.slice(start, start + itemsPerPage);
  }, [filteredUsers, currentPage, itemsPerPage]);

  const handleApproveAgent = async (agentId, agentName) => {
    setActionLoadingId(agentId);
    try {
      await usersApi.approveAgent(agentId);
      triggerToast(`Agent "${agentName}" approved! Notification email sent.`);
      await loadUsersFromBackend(true);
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
      await loadUsersFromBackend(true);
    } catch (err) {
      alert(err.message || "Failed to reject agent.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleTerminateSession = async (userId, userName) => {
    setActionLoadingId(userId);
    try {
      await usersApi.terminateSession(userId);
      triggerToast(`Active session for ${userName} terminated.`);
      await loadUsersFromBackend(true);
    } catch (err) {
      alert(err.message || "Failed to terminate session.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleToggleSuspend = async (user) => {
    const nextStatus = user.accountStatus === "SUSPENDED" ? "ACTIVE" : "SUSPENDED";
    setActionLoadingId(user.id);
    try {
      await usersApi.updateStatus(user.id, nextStatus);
      triggerToast(`Account for ${user.name} updated to ${nextStatus}.`);
      await loadUsersFromBackend(true);
    } catch (err) {
      alert(err.message || "Failed to update account status.");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleCopyIP = (ip) => {
    if (!ip || ip === "—") return;
    navigator.clipboard.writeText(ip);
    triggerToast(`Copied IP ${ip} to clipboard.`);
  };

  const handleExportCSV = () => {
    const headers =
      "User ID,Name,Email,Mobile,User Type,Email Verified,Account Status,Session Status,Last Login,IP Address,Device,Registered At\n";
    const rows = filteredUsers
      .map((u) => {
        const userType = (u.role || "").toUpperCase() === "AGENT" ? "Agent" : "Tourist";
        return `"${u.id}","${u.name || ""}","${u.email || ""}","${u.mobile || ""}","${userType}","${
          u.isEmailVerified ? "Yes" : "No"
        }","${u.accountStatus || ""}","${u.isLoggedIn ? "Logged In" : "Offline"}","${
          u.lastLoginAt ? formatDateTime(u.lastLoginAt) : "Never"
        }","${u.ipAddress || "—"}","${u.device || "—"}","${formatDateTime(u.createdAt)}"`;
      })
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `RS_Holidays_Live_Users_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    triggerToast("Live user list exported to CSV!");
  };

  return (
    <div className="users-view-container">
      {/* Pending Agent Verifications Alert */}
      {pendingAgents.length > 0 && (
        <div
          className="card border-0 shadow-sm mb-3"
          style={{
            borderRadius: "12px",
            background: "linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)",
            borderLeft: "5px solid #f59e0b",
          }}
        >
          <div className="card-body p-3">
            <div className="d-flex align-items-center justify-content-between mb-2 flex-wrap gap-2">
              <div className="d-flex align-items-center gap-2">
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center text-white"
                  style={{ width: "30px", height: "30px", backgroundColor: "#f59e0b" }}
                >
                  <i className="bi bi-person-badge-fill" style={{ fontSize: "0.9rem" }} />
                </div>
                <div>
                  <h6 className="fw-bold mb-0 text-dark">
                    Pending Agent Verification Requests ({pendingAgents.length})
                  </h6>
                  <p className="text-muted mb-0" style={{ fontSize: "0.75rem" }}>
                    Registered travel agents awaiting approval to access the partner portal.
                  </p>
                </div>
              </div>
            </div>

            <div className="table-responsive bg-white rounded-3 shadow-sm border">
              <table className="table table-hover align-middle mb-0" style={{ fontSize: "0.8rem" }}>
                <thead style={{ backgroundColor: "#f8fafc" }}>
                  <tr>
                    <th className="py-2 px-3">Agent Name</th>
                    <th className="py-2">Email</th>
                    <th className="py-2">Mobile</th>
                    <th className="py-2">Email Status</th>
                    <th className="py-2">Applied On</th>
                    <th className="py-2 text-end px-3">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingAgents.map((agent) => (
                    <tr key={agent.id}>
                      <td className="px-3">
                        <div className="fw-bold text-dark">{agent.name || "Agent"}</div>
                        <span className="badge bg-warning text-dark" style={{ fontSize: "0.65rem" }}>
                          PENDING APPROVAL
                        </span>
                      </td>
                      <td>{agent.email}</td>
                      <td className="text-muted">{agent.mobile || "N/A"}</td>
                      <td>
                        {agent.isEmailVerified ? (
                          <span className="badge bg-success-subtle text-success border border-success-subtle">
                            <i className="bi bi-check-circle-fill me-1" /> Verified
                          </span>
                        ) : (
                          <span className="badge bg-secondary-subtle text-secondary border">
                            <i className="bi bi-clock me-1" /> Unverified
                          </span>
                        )}
                      </td>
                      <td className="text-muted">{formatDateTime(agent.createdAt)}</td>
                      <td className="text-end px-3">
                        <div className="d-flex align-items-center justify-content-end gap-2">
                          <button
                            type="button"
                            disabled={actionLoadingId === agent.id}
                            className="btn btn-sm btn-success rounded-pill px-3 d-inline-flex align-items-center gap-1"
                            onClick={() => handleApproveAgent(agent.id, agent.name)}
                          >
                            <i className="bi bi-check-lg" />
                            <span>{actionLoadingId === agent.id ? "Approving..." : "Approve"}</span>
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
            <div className="modal-content border-0 shadow-lg rounded-4 p-3">
              <div className="modal-header border-0 pb-0">
                <h6 className="modal-title fw-bold text-danger d-flex align-items-center gap-2">
                  <i className="bi bi-shield-x" /> Reject Agent Verification
                </h6>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setRejectingAgent(null)}
                />
              </div>
              <form onSubmit={handleRejectAgent}>
                <div className="modal-body py-3">
                  <p className="text-muted small mb-2">
                    Decline verification for <strong>{rejectingAgent.name}</strong> ({rejectingAgent.email})?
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
                    className="btn btn-sm btn-light rounded-pill px-3"
                    onClick={() => setRejectingAgent(null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={actionLoadingId === rejectingAgent.id}
                    className="btn btn-sm btn-danger rounded-pill px-4 fw-bold"
                  >
                    {actionLoadingId === rejectingAgent.id ? "Rejecting..." : "Confirm Rejection"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Header Bar */}
      <div className="users-header-bar">
        <div className="users-header-title-box">
          <h1>
            <i className="bi bi-people-fill" /> Live Website Users (Tourists & Agents)
          </h1>
          <p>
            Real-time directory of registered tourists and travel agents, including who is currently logged in on the website.
            {lastSyncedAt && (
              <span className="ms-2 text-success fw-semibold">
                • Synced {lastSyncedAt.toLocaleTimeString("en-IN")}
              </span>
            )}
          </p>
        </div>

        <div className="users-header-actions">
          <button
            type="button"
            className="btn-primary-red"
            onClick={handleExportCSV}
          >
            <i className="bi bi-download" /> Export CSV
          </button>
        </div>
      </div>

      {/* KPI Cards Row (100% Live Data) */}
      <div className="users-stats-grid">
        <div
          className="users-stat-card"
          style={{ cursor: "pointer" }}
          onClick={() => {
            setRoleFilter("ALL");
            setSessionFilter("ALL");
            setStatusFilter("ALL");
          }}
        >
          <div className="users-stat-icon-wrap icon-blue-soft">
            <i className="bi bi-people" />
          </div>
          <div className="users-stat-content">
            <span className="users-stat-label">Total Registered</span>
            <span className="users-stat-value">{metrics.totalRegistered}</span>
            <span className="users-stat-sub">Live website accounts</span>
          </div>
        </div>

        <div
          className="users-stat-card"
          style={{ cursor: "pointer" }}
          onClick={() => {
            setRoleFilter("ALL");
            setSessionFilter("LOGGED_IN");
            setStatusFilter("ALL");
          }}
        >
          <div className="users-stat-icon-wrap icon-emerald-soft">
            <i className="bi bi-broadcast" />
          </div>
          <div className="users-stat-content">
            <span className="users-stat-label">Logged In Now</span>
            <span className="users-stat-value" style={{ color: "#059669" }}>
              <span className="online-pulse-dot" />
              {metrics.loggedInNow} Online
            </span>
            <span className="users-stat-sub">Active website sessions</span>
          </div>
        </div>

        <div
          className="users-stat-card"
          style={{ cursor: "pointer" }}
          onClick={() => {
            setRoleFilter("USER");
            setSessionFilter("ALL");
            setStatusFilter("ALL");
          }}
        >
          <div className="users-stat-icon-wrap icon-amber-soft">
            <i className="bi bi-luggage-fill" />
          </div>
          <div className="users-stat-content">
            <span className="users-stat-label">Tourists</span>
            <span className="users-stat-value">{metrics.touristsCount}</span>
            <span className="users-stat-sub">Registered travelers</span>
          </div>
        </div>

        <div
          className="users-stat-card"
          style={{ cursor: "pointer" }}
          onClick={() => {
            setRoleFilter("AGENT");
            setSessionFilter("ALL");
            setStatusFilter("ALL");
          }}
        >
          <div className="users-stat-icon-wrap icon-purple-soft">
            <i className="bi bi-briefcase-fill" />
          </div>
          <div className="users-stat-content">
            <span className="users-stat-label">Agents</span>
            <span className="users-stat-value">{metrics.agentsCount}</span>
            <span className="users-stat-sub">
              {pendingAgents.length > 0 ? `${pendingAgents.length} pending approval` : "Travel partners"}
            </span>
          </div>
        </div>

        <div
          className="users-stat-card"
          style={{ cursor: "pointer" }}
          onClick={() => {
            setRoleFilter("ALL");
            setSessionFilter("ALL");
            setStatusFilter("SUSPENDED");
          }}
        >
          <div className="users-stat-icon-wrap icon-rose-soft">
            <i className="bi bi-shield-slash" />
          </div>
          <div className="users-stat-content">
            <span className="users-stat-label">Suspended</span>
            <span className="users-stat-value" style={{ color: "#e11d48" }}>
              {metrics.suspendedCount}
            </span>
            <span className="users-stat-sub">Restricted accounts</span>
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
            placeholder="Search by name, email, mobile, IP, tourist or agent..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
          />
        </div>

        <div className="users-filters-group">
          <select
            className="users-filter-select"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="ALL">All Types (Tourists & Agents)</option>
            <option value="USER">Tourists Only</option>
            <option value="AGENT">Agents Only</option>
          </select>

          <select
            className="users-filter-select"
            value={sessionFilter}
            onChange={(e) => setSessionFilter(e.target.value)}
          >
            <option value="ALL">All Login States</option>
            <option value="LOGGED_IN">Logged In Now</option>
            <option value="OFFLINE">Offline / Registered</option>
          </select>

          <select
            className="users-filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Account Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="PENDING_APPROVAL">Pending Approval</option>
            <option value="PENDING_VERIFICATION">Unverified Email</option>
            <option value="SUSPENDED">Suspended</option>
            <option value="REJECTED">Rejected</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="users-table-card">
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border spinner-border-sm text-danger me-2" role="status" />
            <span className="text-muted">Loading registered users...</span>
          </div>
        ) : error ? (
          <div className="alert alert-danger m-3 d-flex align-items-center justify-content-between">
            <div>
              <i className="bi bi-exclamation-triangle-fill me-2" />
              <strong>Error:</strong> {error}
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline-danger"
              onClick={() => loadUsersFromBackend(false)}
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="users-table-wrapper">
            <table className="users-custom-table">
              <thead>
                <tr>
                  <th>User Details</th>
                  <th>Registered As</th>
                  <th>Mobile</th>
                  <th>Live Session</th>
                  <th>Last Login & IP</th>
                  <th>Device</th>
                  <th>Registered On</th>
                  <th>Account Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="9" style={{ textAlign: "center", padding: "2.5rem", color: "#64748b" }}>
                      <i className="bi bi-person-x" style={{ fontSize: "1.6rem", display: "block", marginBottom: "6px" }} />
                      No registered tourists or agents match your current filters.
                    </td>
                  </tr>
                ) : (
                  paginatedUsers.map((user) => {
                    const isAgent = (user.role || "").toUpperCase() === "AGENT";
                    const isOnline = Boolean(user.isLoggedIn);
                    const statusMeta = formatAccountStatus(user.accountStatus);
                    const initials = (user.name || user.email || "U")
                      .split(" ")
                      .map((p) => p[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase();

                    return (
                      <tr key={user.id}>
                        {/* User Details */}
                        <td>
                          <div className="user-profile-cell">
                            <div className="user-avatar-fallback">{initials}</div>
                            <div className="user-info-text">
                              <span className="user-name-title">{user.name || "Unnamed User"}</span>
                              <span className="user-email-text">{user.email}</span>
                              <span
                                style={{
                                  fontSize: "0.68rem",
                                  color: user.isEmailVerified ? "#059669" : "#d97706",
                                  fontWeight: 600,
                                }}
                              >
                                <i
                                  className={`bi ${
                                    user.isEmailVerified ? "bi-patch-check-fill" : "bi-clock"
                                  } me-1`}
                                />
                                {user.isEmailVerified ? "Email Verified" : "Email Unverified"}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Registered As: Agent or Tourist */}
                        <td>
                          <span className={`user-role-pill ${isAgent ? "role-corporate" : "role-regular"}`}>
                            <i className={`bi ${isAgent ? "bi-briefcase-fill" : "bi-luggage-fill"} me-1`} />
                            {isAgent ? "Agent" : "Tourist"}
                          </span>
                        </td>

                        {/* Mobile */}
                        <td>
                          <div style={{ fontWeight: 600, color: "#0f172a" }}>
                            <a href={`tel:${user.mobile}`} style={{ color: "inherit", textDecoration: "none" }}>
                              <i className="bi bi-telephone-fill" style={{ color: "#2563eb", marginRight: 5 }} />
                              {user.mobile || "—"}
                            </a>
                          </div>
                        </td>

                        {/* Live Session Status */}
                        <td>
                          {isOnline ? (
                            <span className="acc-status-badge status-active">
                              <span className="online-pulse-dot" style={{ width: 7, height: 7 }} />
                              Logged In
                            </span>
                          ) : (
                            <span
                              className="acc-status-badge"
                              style={{ background: "#f1f5f9", color: "#64748b" }}
                            >
                              Offline
                            </span>
                          )}
                        </td>

                        {/* Last Login & IP */}
                        <td>
                          <div className="last-login-cell">
                            <div className="last-login-main">
                              <span>{formatRelativeTime(user.lastLoginAt)}</span>
                            </div>
                            <span className="last-login-date">
                              {user.lastLoginAt ? formatDateTime(user.lastLoginAt) : "Registered only"}
                            </span>
                            {user.ipAddress && user.ipAddress !== "—" && (
                              <div className="ip-address-row mt-1">
                                <span>{user.ipAddress}</span>
                                <button
                                  type="button"
                                  className="ip-copy-btn"
                                  onClick={() => handleCopyIP(user.ipAddress)}
                                  title="Copy IP Address"
                                >
                                  <i className="bi bi-copy" />
                                </button>
                              </div>
                            )}
                          </div>
                        </td>

                        {/* Device */}
                        <td>
                          <div className="device-badge-box">
                            <div className="device-icon-circle">
                              <i
                                className={
                                  user.deviceType === "Mobile"
                                    ? "bi bi-phone"
                                    : user.deviceType === "Tablet"
                                    ? "bi bi-tablet"
                                    : "bi bi-laptop"
                                }
                              />
                            </div>
                            <div>
                              <div style={{ fontWeight: 600 }}>{user.device || "—"}</div>
                              <span style={{ fontSize: "0.7rem", color: "#64748b" }}>{user.os || "—"}</span>
                            </div>
                          </div>
                        </td>

                        {/* Registered On */}
                        <td>
                          <div style={{ fontWeight: 600, color: "#334155" }}>
                            {formatDateTime(user.createdAt)}
                          </div>
                        </td>

                        {/* Account Status */}
                        <td>
                          <span className={`acc-status-badge ${statusMeta.cls}`}>{statusMeta.label}</span>
                        </td>

                        {/* Actions */}
                        <td style={{ textAlign: "right" }}>
                          <div className="users-action-btn-group">
                            <button
                              type="button"
                              className="btn-user-action primary"
                              onClick={() => setAuditUser(user)}
                              title="View Login History & Details"
                            >
                              <i className="bi bi-clock-history" />
                            </button>
                            {isOnline && (
                              <button
                                type="button"
                                className="btn-user-action danger"
                                disabled={actionLoadingId === user.id}
                                onClick={() => handleTerminateSession(user.id, user.name)}
                                title="End Active Session"
                              >
                                <i className="bi bi-box-arrow-right" />
                              </button>
                            )}
                            <button
                              type="button"
                              className={`btn-user-action ${
                                user.accountStatus === "SUSPENDED" ? "primary" : "danger"
                              }`}
                              disabled={actionLoadingId === user.id}
                              onClick={() => handleToggleSuspend(user)}
                              title={user.accountStatus === "SUSPENDED" ? "Activate Account" : "Suspend Account"}
                            >
                              <i
                                className={
                                  user.accountStatus === "SUSPENDED"
                                    ? "bi bi-person-check"
                                    : "bi bi-person-x"
                                }
                              />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
            <AdminPagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredUsers.length}
              itemsPerPage={itemsPerPage}
              itemLabel="users"
              onPageChange={setCurrentPage}
            />
          </div>
        )}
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
                  <h3>User Session & Account Audit</h3>
                  <p>
                    {auditUser.name} ({auditUser.email})
                  </p>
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
                <div className="user-avatar-fallback" style={{ width: 40, height: 40 }}>
                  {(auditUser.name || "U").slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: "#0f172a" }}>
                    {auditUser.name}{" "}
                    <span className="badge bg-light text-dark border ms-1">
                      {(auditUser.role || "").toUpperCase() === "AGENT" ? "Agent" : "Tourist"}
                    </span>
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                    {auditUser.email} • {auditUser.mobile}
                  </div>
                </div>
              </div>

              <div className="audit-timeline-title">Recent Login & Session Events</div>
              {auditUser.loginHistory && auditUser.loginHistory.length > 0 ? (
                <div className="audit-history-list">
                  {auditUser.loginHistory.map((item, idx) => (
                    <div key={idx} className="audit-history-item">
                      <div>
                        <div style={{ fontWeight: 600, color: "#0f172a" }}>
                          {formatDateTime(item.timestamp)}
                        </div>
                        <div style={{ fontSize: "0.72rem", color: "#64748b" }}>
                          {item.device} • IP: {item.ipAddress}
                        </div>
                      </div>
                      <span
                        className={`acc-status-badge ${
                          item.status === "Success" ? "status-active" : "status-suspended"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-muted small py-3 text-center bg-light rounded-3">
                  No login sessions recorded yet. User has registered on {formatDateTime(auditUser.createdAt)}.
                </div>
              )}

              <div className="audit-timeline-title mt-3">
                Customer Booking History ({auditUserDetail?.customerBookings?.length ?? 0})
              </div>
              {auditDetailLoading ? (
                <div className="text-muted small py-2">Loading user history...</div>
              ) : auditUserDetail?.customerBookings?.length > 0 ? (
                <div className="audit-history-list">
                  {auditUserDetail.customerBookings.map((cb) => (
                    <div key={cb.id} className="audit-history-item">
                      <div>
                        <div style={{ fontWeight: 600, color: "#0f172a" }}>
                          {cb.bookingReference} — {cb.package?.packageName || `Package #${cb.packageId}`}
                        </div>
                        <div style={{ fontSize: "0.72rem", color: "#64748b" }}>
                          {cb.totalTravelers} traveler(s) • ₹{Number(cb.totalAmount || 0).toLocaleString("en-IN")}
                        </div>
                      </div>
                      <span className="badge bg-light text-dark border">{cb.status}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-muted small py-2 text-center bg-light rounded-3">
                  No customer bookings recorded for this user.
                </div>
              )}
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
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UsersView;
