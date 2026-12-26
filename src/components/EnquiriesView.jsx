import { useState, useEffect, useCallback } from "react";
import { enquiriesApi, usersApi } from "../services/api";

const STATUS_OPTIONS = ["ALL", "NEW", "ASSIGNED", "IN_PROGRESS", "FOLLOW_UP", "RESOLVED", "CLOSED"];
const TYPE_OPTIONS = ["ALL", "USER_QUERY", "AGENT_QUERY", "SUPPORT", "PACKAGE_ENQUIRY", "CALLBACK"];
const PRIORITY_OPTIONS = ["ALL", "LOW", "MEDIUM", "HIGH", "URGENT"];

const STATUS_BADGE_MAP = {
  NEW: "bg-primary",
  ASSIGNED: "bg-info text-dark",
  IN_PROGRESS: "bg-warning text-dark",
  FOLLOW_UP: "bg-warning text-dark",
  RESOLVED: "bg-success",
  CLOSED: "bg-secondary",
};

const PRIORITY_BADGE_MAP = {
  LOW: "bg-light text-dark border",
  MEDIUM: "bg-primary-subtle text-primary",
  HIGH: "bg-warning-subtle text-warning",
  URGENT: "bg-danger text-white",
};

export function EnquiriesView({ searchQuery = "" }) {
  const [enquiries, setEnquiries] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    newCount: 0,
    assignedCount: 0,
    inProgressCount: 0,
    followUpCount: 0,
    resolvedCount: 0,
  });
  const [pagination, setPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");

  // Filters
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [localSearch, setLocalSearch] = useState("");
  const [page, setPage] = useState(1);

  // Agents for assignment
  const [agents, setAgents] = useState([]);

  // Selected enquiry detail / update modal
  const [selected, setSelected] = useState(null);
  const [assignAgentId, setAssignAgentId] = useState("");
  const [assignNote, setAssignNote] = useState("");
  const [editStatus, setEditStatus] = useState("NEW");
  const [editPriority, setEditPriority] = useState("MEDIUM");
  const [editFollowUp, setEditFollowUp] = useState("");
  const [editInternalNotes, setEditInternalNotes] = useState("");
  const [editResolutionNotes, setEditResolutionNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  const effectiveSearch = (localSearch || searchQuery || "").trim();

  const loadEnquiries = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await enquiriesApi.getAll({
        status: statusFilter,
        enquiryType: typeFilter,
        priority: priorityFilter,
        search: effectiveSearch || undefined,
        page,
        limit: 15,
      });
      setEnquiries(Array.isArray(res.data) ? res.data : []);
      if (res.stats) setStats(res.stats);
      if (res.pagination) setPagination(res.pagination);
    } catch (err) {
      setError(err.message || "Failed to load enquiries.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, typeFilter, priorityFilter, effectiveSearch, page]);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  useEffect(() => {
    usersApi
      .getAll({ role: "AGENT", status: "ACTIVE", limit: 100 })
      .then((res) => {
        setAgents(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => { });
  }, []);

  const openDetail = (item) => {
    setSelected(item);
    setAssignAgentId(item.assignedAgentId ? String(item.assignedAgentId) : "");
    setAssignNote("");
    setEditStatus(item.status || "NEW");
    setEditPriority(item.priority || "MEDIUM");
    setEditFollowUp(item.followUpDate ? new Date(item.followUpDate).toISOString().slice(0, 10) : "");
    setEditInternalNotes(item.internalNotes || "");
    setEditResolutionNotes(item.resolutionNotes || "");
  };

  const handleAssignAgent = async () => {
    if (!selected || !assignAgentId) return;
    setSaving(true);
    try {
      const res = await enquiriesApi.assign(selected.id, {
        assignedAgentId: Number(assignAgentId),
        note: assignNote.trim() || undefined,
      });
      if (res.data) setSelected(res.data);
      setAssignNote("");
      showToast("Enquiry assigned to agent successfully.");
      loadEnquiries();
    } catch (err) {
      alert(err.message || "Failed to assign agent.");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateEnquiry = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await enquiriesApi.update(selected.id, {
        status: editStatus,
        priority: editPriority,
        followUpDate: editFollowUp || null,
        internalNotes: editInternalNotes,
        resolutionNotes: editResolutionNotes,
      });
      if (res.data) setSelected(res.data);
      showToast("Enquiry updated successfully.");
      loadEnquiries();
    } catch (err) {
      alert(err.message || "Failed to update enquiry.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this enquiry?")) return;
    try {
      await enquiriesApi.delete(id);
      if (selected?.id === id) setSelected(null);
      showToast("Enquiry deleted.");
      loadEnquiries();
    } catch (err) {
      alert(err.message || "Failed to delete enquiry.");
    }
  };

  return (
    <div className="container-fluid py-3">
      {toast && (
        <div className="alert alert-success py-2 px-3 small position-fixed top-0 end-0 m-3 shadow" style={{ zIndex: 1080 }}>
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h4 className="fw-bold mb-1">Queries & Enquiries Management</h4>
          <p className="text-muted small mb-0">
            Track customer queries, support tickets, agent assignments, and resolution history.
          </p>
        </div>

      </div>

      {/* KPI Cards */}
      <div className="row g-3 mb-4">
        {[
          { label: "Total Enquiries", value: stats.total, cls: "text-dark" },
          { label: "New / Unassigned", value: stats.newCount, cls: "text-primary" },
          { label: "Assigned", value: stats.assignedCount, cls: "text-info" },
          { label: "In Progress / Follow-up", value: stats.inProgressCount + stats.followUpCount, cls: "text-warning" },
          { label: "Resolved / Closed", value: stats.resolvedCount, cls: "text-success" },
        ].map((card) => (
          <div className="col-6 col-md-4 col-xl" key={card.label}>
            <div className="card border-0 shadow-sm rounded-3 p-3 h-100">
              <div className="text-muted small">{card.label}</div>
              <div className={`fs-4 fw-bold mt-1 ${card.cls}`}>{card.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card border-0 shadow-sm rounded-3 p-3 mb-4">
        <div className="row g-2 align-items-end">
          <div className="col-12 col-md-4">
            <label className="form-label small fw-semibold mb-1">Search</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="Code, customer name, email, phone, destination..."
              value={localSearch}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div className="col-6 col-md-2">
            <label className="form-label small fw-semibold mb-1">Type</label>
            <select
              className="form-select form-select-sm"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
            >
              {TYPE_OPTIONS.map((t) => (
                <option key={t} value={t}>
                  {t.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label small fw-semibold mb-1">Status</label>
            <select
              className="form-select form-select-sm"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>
          <div className="col-6 col-md-3">
            <label className="form-label small fw-semibold mb-1">Priority</label>
            <select
              className="form-select form-select-sm"
              value={priorityFilter}
              onChange={(e) => {
                setPriorityFilter(e.target.value);
                setPage(1);
              }}
            >
              {PRIORITY_OPTIONS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {error && <div className="alert alert-danger py-2 small">{error}</div>}

      {/* Table */}
      <div className="card border-0 shadow-sm rounded-3 overflow-hidden">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0 small">
            <thead className="table-light">
              <tr>
                <th>Code</th>
                <th>Customer</th>
                <th>Type & Subject</th>
                <th>Destination / Pkg</th>
                <th>Assigned Agent</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Created</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={9} className="text-center py-5 text-muted">
                    <div className="spinner-border spinner-border-sm me-2" />
                    Loading enquiries...
                  </td>
                </tr>
              ) : enquiries.length === 0 ? (
                <tr>
                  <td colSpan={9} className="text-center py-5 text-muted">
                    No enquiries found matching your filters.
                  </td>
                </tr>
              ) : (
                enquiries.map((item) => (
                  <tr key={item.id}>
                    <td className="fw-semibold">{item.enquiryCode}</td>
                    <td>
                      <div className="fw-semibold">{item.customerName}</div>
                      <div className="text-muted" style={{ fontSize: "0.75rem" }}>
                        {item.email} · {item.phone}
                      </div>
                    </td>
                    <td>
                      <span className="badge bg-light text-dark border me-1">
                        {item.enquiryType.replace("_", " ")}
                      </span>
                      <div className="text-truncate" style={{ maxWidth: 220 }}>
                        {item.subject || item.message}
                      </div>
                    </td>
                    <td>{item.package?.packageName || item.destination || "—"}</td>
                    <td>
                      {item.assignedAgent ? (
                        <span className="badge bg-info-subtle text-info">
                          {item.assignedAgent.name}
                        </span>
                      ) : (
                        <span className="text-muted">Unassigned</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${PRIORITY_BADGE_MAP[item.priority] || "bg-light text-dark"}`}>
                        {item.priority}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${STATUS_BADGE_MAP[item.status] || "bg-secondary"}`}>
                        {item.status.replace("_", " ")}
                      </span>
                    </td>
                    <td>{new Date(item.createdAt).toLocaleDateString("en-IN")}</td>
                    <td className="text-end">
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary me-1"
                        onClick={() => openDetail(item)}
                      >
                        Manage
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(item.id)}
                      >
                        <i className="bi bi-trash" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="d-flex justify-content-between align-items-center p-3 border-top small">
            <span className="text-muted">
              Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
            </span>
            <div className="btn-group btn-group-sm">
              <button
                type="button"
                className="btn btn-outline-secondary"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Prev
              </button>
              <button
                type="button"
                className="btn btn-outline-secondary"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Manage / Assign Modal */}
      {selected && (
        <div
          className="modal d-block"
          style={{ backgroundColor: "rgba(15, 23, 42, 0.55)", zIndex: 1060 }}
          onClick={() => setSelected(null)}
        >
          <div
            className="modal-dialog modal-lg modal-dialog-scrollable"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-content border-0 rounded-4 shadow">
              <div className="modal-header">
                <div>
                  <h5 className="modal-title fw-bold mb-0">
                    {selected.enquiryCode} — {selected.customerName}
                  </h5>
                  <small className="text-muted">
                    {selected.email} · {selected.phone} · {selected.enquiryType.replace("_", " ")}
                  </small>
                </div>
                <button type="button" className="btn-close" onClick={() => setSelected(null)} />
              </div>
              <div className="modal-body">
                <div className="bg-light rounded-3 p-3 mb-3 small">
                  <div className="fw-semibold mb-1">{selected.subject || "Customer Message"}</div>
                  <p className="mb-2">{selected.message}</p>
                  <div className="d-flex flex-wrap gap-3 text-muted">
                    {selected.destination && <span>Destination: <strong>{selected.destination}</strong></span>}
                    {selected.travelDate && <span>Date: <strong>{selected.travelDate}</strong></span>}
                    {selected.travelers && <span>Travelers: <strong>{selected.travelers}</strong></span>}
                    {selected.package?.packageName && (
                      <span>Package: <strong>{selected.package.packageName}</strong></span>
                    )}
                  </div>
                </div>

                {/* Agent Assignment */}
                <div className="border rounded-3 p-3 mb-3">
                  <h6 className="fw-bold mb-2">Assign to Travel Agent</h6>
                  <div className="row g-2 align-items-end">
                    <div className="col-md-5">
                      <select
                        className="form-select form-select-sm"
                        value={assignAgentId}
                        onChange={(e) => setAssignAgentId(e.target.value)}
                      >
                        <option value="">-- Select Active Agent --</option>
                        {agents.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name} ({a.email})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-4">
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        placeholder="Assignment note (optional)"
                        value={assignNote}
                        onChange={(e) => setAssignNote(e.target.value)}
                      />
                    </div>
                    <div className="col-md-3">
                      <button
                        type="button"
                        className="btn btn-primary btn-sm w-100"
                        disabled={!assignAgentId || saving}
                        onClick={handleAssignAgent}
                      >
                        {saving ? "Assigning..." : "Assign Agent"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Status & Notes Form */}
                <form onSubmit={handleUpdateEnquiry} className="border rounded-3 p-3 mb-3">
                  <h6 className="fw-bold mb-2">Update Status & Follow-up</h6>
                  <div className="row g-2 mb-2">
                    <div className="col-md-4">
                      <label className="form-label small mb-1">Status</label>
                      <select
                        className="form-select form-select-sm"
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value)}
                      >
                        {STATUS_OPTIONS.filter((s) => s !== "ALL").map((s) => (
                          <option key={s} value={s}>
                            {s.replace("_", " ")}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small mb-1">Priority</label>
                      <select
                        className="form-select form-select-sm"
                        value={editPriority}
                        onChange={(e) => setEditPriority(e.target.value)}
                      >
                        {PRIORITY_OPTIONS.filter((p) => p !== "ALL").map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="col-md-4">
                      <label className="form-label small mb-1">Follow-up Date</label>
                      <input
                        type="date"
                        className="form-control form-control-sm"
                        value={editFollowUp}
                        onChange={(e) => setEditFollowUp(e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="mb-2">
                    <label className="form-label small mb-1">Internal Notes</label>
                    <textarea
                      className="form-control form-control-sm"
                      rows={2}
                      value={editInternalNotes}
                      onChange={(e) => setEditInternalNotes(e.target.value)}
                    />
                  </div>
                  <div className="mb-3">
                    <label className="form-label small mb-1">Resolution / Customer Response</label>
                    <textarea
                      className="form-control form-control-sm"
                      rows={2}
                      value={editResolutionNotes}
                      onChange={(e) => setEditResolutionNotes(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn btn-success btn-sm px-4" disabled={saving}>
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </form>

                {/* Audit History */}
                {Array.isArray(selected.history) && selected.history.length > 0 && (
                  <div>
                    <h6 className="fw-bold small mb-2">Assignment & Activity History</h6>
                    <ul className="list-group list-group-flush small">
                      {selected.history.map((h) => (
                        <li key={h.id} className="list-group-item px-0 py-2 d-flex justify-content-between">
                          <div>
                            <span className="badge bg-light text-dark border me-2">{h.action}</span>
                            <span>{h.note}</span>
                            {h.actorName && <span className="text-muted ms-1">by {h.actorName}</span>}
                          </div>
                          <span className="text-muted" style={{ fontSize: "0.75rem" }}>
                            {new Date(h.createdAt).toLocaleString("en-IN")}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EnquiriesView;
