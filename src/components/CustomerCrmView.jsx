import { useState, useMemo } from "react";
import "../styles/CrmOperations.css";

const formatINR = (val) => "₹" + Number(val || 0).toLocaleString("en-IN");

const INITIAL_ENQUIRIES = [
  {
    id: "ENQ-2041",
    name: "Aarav Sharma",
    phone: "+91 98112 44510",
    email: "aarav.sharma@gmail.com",
    destination: "Kashmir Tulip & Gulmarg 6D",
    travelers: 4,
    budget: 96000,
    source: "Website",
    status: "Hot",
    assignedTo: "Priya Mehta",
    travelDate: "2026-04-18",
    notes: "Family trip with 2 kids, prefers 4-star houseboat in Dal Lake.",
    createdAt: "Today, 10:15 AM",
  },
  {
    id: "ENQ-2040",
    name: "Neha Kulkarni",
    phone: "+91 98204 77812",
    email: "neha.k@outlook.com",
    destination: "Ladakh Nubra & Pangong 7D",
    travelers: 2,
    budget: 64000,
    source: "Instagram",
    status: "New",
    assignedTo: "Rohan Verma",
    travelDate: "2026-06-05",
    notes: "Looking for couple bike + SUV hybrid itinerary.",
    createdAt: "Today, 09:05 AM",
  },
  {
    id: "ENQ-2039",
    name: "Vikramaditya Nair",
    phone: "+91 97450 11904",
    email: "vikram.nair@yahoo.in",
    destination: "Bali Honeymoon Luxury 6D",
    travelers: 2,
    budget: 145000,
    source: "WhatsApp",
    status: "Converted",
    assignedTo: "Priya Mehta",
    travelDate: "2026-05-12",
    notes: "Booked with private pool villa in Ubud + Nusa Penida day tour.",
    createdAt: "Yesterday",
  },
  {
    id: "ENQ-2038",
    name: "Simranjit Kaur",
    phone: "+91 98761 33490",
    email: "simran.kaur@gmail.com",
    destination: "Spiti Valley Winter Expedition",
    travelers: 6,
    budget: 132000,
    source: "Referral",
    status: "Warm",
    assignedTo: "Karan Gill",
    travelDate: "2026-05-24",
    notes: "Group of 6 college friends, requested Tempo Traveller quote.",
    createdAt: "2 days ago",
  },
  {
    id: "ENQ-2037",
    name: "Rajeshwari Iyer",
    phone: "+91 98401 66723",
    email: "raji.iyer@gmail.com",
    destination: "Kerala Backwaters & Munnar 5D",
    travelers: 5,
    budget: 88000,
    source: "Website",
    status: "Converted",
    assignedTo: "Rohan Verma",
    travelDate: "2026-04-28",
    notes: "Senior citizen friendly pacing requested and confirmed.",
    createdAt: "3 days ago",
  },
  {
    id: "ENQ-2036",
    name: "Siddharth Deshmukh",
    phone: "+91 99220 55411",
    email: "sid.deshmukh@gmail.com",
    destination: "Vietnam Da Nang & Phu Quoc 7D",
    travelers: 3,
    budget: 185000,
    source: "Google Ads",
    status: "Hot",
    assignedTo: "Priya Mehta",
    travelDate: "2026-07-10",
    notes: "Waiting on flight fare lock and visa checklist.",
    createdAt: "4 days ago",
  },
];

const INITIAL_FOLLOWUPS = [
  {
    id: "FU-301",
    customer: "Aarav Sharma",
    phone: "+91 98112 44510",
    packageTitle: "Kashmir Tulip & Gulmarg 6D",
    channel: "Phone Call",
    dueAt: "Today, 03:30 PM",
    priority: "High",
    owner: "Priya Mehta",
    status: "Pending",
    remark: "Share revised hotel options in Pahalgam & collect ₹15,000 token.",
  },
  {
    id: "FU-302",
    customer: "Siddharth Deshmukh",
    phone: "+91 99220 55411",
    packageTitle: "Vietnam Da Nang & Phu Quoc 7D",
    channel: "WhatsApp",
    dueAt: "Today, 05:00 PM",
    priority: "High",
    owner: "Priya Mehta",
    status: "Pending",
    remark: "Send Vietnam e-visa document checklist and updated flight quote.",
  },
  {
    id: "FU-303",
    customer: "Simranjit Kaur",
    phone: "+91 98761 33490",
    packageTitle: "Spiti Valley Winter Expedition",
    channel: "Phone Call",
    dueAt: "Tomorrow, 11:00 AM",
    priority: "Medium",
    owner: "Karan Gill",
    status: "Pending",
    remark: "Confirm group size (6 vs 7 pax) for Tempo Traveller allocation.",
  },
  {
    id: "FU-304",
    customer: "Neha Kulkarni",
    phone: "+91 98204 77812",
    packageTitle: "Ladakh Nubra & Pangong 7D",
    channel: "Email",
    dueAt: "Yesterday",
    priority: "Low",
    owner: "Rohan Verma",
    status: "Completed",
    remark: "Sent initial brochure and departure dates calendar.",
  },
];

const INITIAL_CUSTOMERS = [
  {
    id: "CUST-108",
    name: "Vikramaditya Nair",
    email: "vikram.nair@yahoo.in",
    phone: "+91 97450 11904",
    city: "Kochi",
    tier: "VIP",
    tripsCount: 3,
    lifetimeSpend: 385000,
    lastTrip: "Bali Honeymoon Luxury 6D",
    preferredType: "International Luxury",
  },
  {
    id: "CUST-107",
    name: "Rajeshwari Iyer",
    email: "raji.iyer@gmail.com",
    phone: "+91 98401 66723",
    city: "Chennai",
    tier: "Repeat",
    tripsCount: 2,
    lifetimeSpend: 162000,
    lastTrip: "Kerala Backwaters & Munnar 5D",
    preferredType: "Family Leisure",
  },
  {
    id: "CUST-106",
    name: "Ananya Chatterjee",
    email: "ananya.c@gmail.com",
    phone: "+91 98302 88910",
    city: "Kolkata",
    tier: "VIP",
    tripsCount: 4,
    lifetimeSpend: 510000,
    lastTrip: "Switzerland & Paris 8D",
    preferredType: "International Group",
  },
  {
    id: "CUST-105",
    name: "Devansh Joshi",
    email: "devansh.j@gmail.com",
    phone: "+91 98980 44219",
    city: "Ahmedabad",
    tier: "Regular",
    tripsCount: 1,
    lifetimeSpend: 54000,
    lastTrip: "Himachal Kasol & Manali 5D",
    preferredType: "Adventure & Treks",
  },
];

const SUBVIEW_META = {
  dashboard: {
    title: "Customer CRM Dashboard",
    subtitle: "Direct B2C lead pipeline, enquiry velocity, and conversion metrics",
    icon: "bi-person-heart",
  },
  enquiries: {
    title: "All Customer Enquiries",
    subtitle: "Manage inbound direct traveler leads across website, WhatsApp, and social channels",
    icon: "bi-inbox-fill",
  },
  followups: {
    title: "Calls & Follow-ups",
    subtitle: "Track scheduled callbacks, WhatsApp quotes, and counselor reminders",
    icon: "bi-telephone-outbound-fill",
  },
  customers: {
    title: "Customer Profiles",
    subtitle: "360-degree view of direct travelers, trip history, and lifetime value",
    icon: "bi-person-vcard-fill",
  },
  converted: {
    title: "Converted Leads",
    subtitle: "Closed-won B2C enquiries converted into confirmed holiday bookings",
    icon: "bi-check-circle-fill",
  },
};

export function CustomerCrmView({ subView = "dashboard" }) {
  const activeView = SUBVIEW_META[subView] ? subView : "dashboard";
  const meta = SUBVIEW_META[activeView];

  const [enquiries, setEnquiries] = useState(INITIAL_ENQUIRIES);
  const [followups, setFollowups] = useState(INITIAL_FOLLOWUPS);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [toast, setToast] = useState("");

  const [newEnquiry, setNewEnquiry] = useState({
    name: "",
    phone: "",
    email: "",
    destination: "",
    travelers: 2,
    budget: 50000,
    source: "Website",
    travelDate: "",
    notes: "",
  });

  const triggerToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const stats = useMemo(() => {
    const total = enquiries.length;
    const hot = enquiries.filter((e) => e.status === "Hot").length;
    const converted = enquiries.filter((e) => e.status === "Converted");
    const convertedValue = converted.reduce((s, e) => s + Number(e.budget || 0), 0);
    const pendingCalls = followups.filter((f) => f.status === "Pending").length;
    const conversionRate = total ? Math.round((converted.length / total) * 100) : 0;
    return { total, hot, convertedCount: converted.length, convertedValue, pendingCalls, conversionRate };
  }, [enquiries, followups]);

  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((e) => {
      if (activeView === "converted" && e.status !== "Converted") return false;
      if (activeView !== "converted" && statusFilter !== "ALL" && e.status !== statusFilter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        e.name.toLowerCase().includes(q) ||
        e.destination.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        e.phone.toLowerCase().includes(q)
      );
    });
  }, [enquiries, activeView, statusFilter, search]);

  const handleStatusChange = (id, nextStatus) => {
    setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status: nextStatus } : e)));
    triggerToast(`Lead ${id} updated to ${nextStatus}`);
  };

  const handleToggleFollowup = (id) => {
    setFollowups((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, status: f.status === "Completed" ? "Pending" : "Completed" } : f
      )
    );
    triggerToast("Follow-up status updated");
  };

  const handleCreateEnquiry = (e) => {
    e.preventDefault();
    if (!newEnquiry.name.trim() || !newEnquiry.destination.trim()) return;
    const entry = {
      ...newEnquiry,
      id: `ENQ-${2042 + enquiries.length}`,
      travelers: Number(newEnquiry.travelers) || 2,
      budget: Number(newEnquiry.budget) || 0,
      status: "New",
      assignedTo: "Priya Mehta",
      createdAt: "Just now",
    };
    setEnquiries((prev) => [entry, ...prev]);
    setShowAddModal(false);
    setNewEnquiry({
      name: "",
      phone: "",
      email: "",
      destination: "",
      travelers: 2,
      budget: 50000,
      source: "Website",
      travelDate: "",
      notes: "",
    });
    triggerToast(`New enquiry ${entry.id} added to pipeline`);
  };

  const badgeClass = (status) => {
    const s = (status || "").toLowerCase();
    if (s === "hot" || s === "high") return "hot";
    if (s === "warm" || s === "medium" || s === "pending") return "warm";
    if (s === "converted" || s === "completed" || s === "vip") return "converted";
    if (s === "new" || s === "repeat") return "new";
    return "neutral";
  };

  return (
    <div className="crm-page-container">
      {/* Header Banner */}
      <div className="crm-header-banner">
        <div className="crm-header-title-wrap">
          <h1>
            <i className={`bi ${meta.icon}`} />
            {meta.title}
          </h1>
          <p>{meta.subtitle}</p>
        </div>
        <div className="crm-header-actions">
          <button type="button" className="crm-btn-primary" onClick={() => setShowAddModal(true)}>
            <i className="bi bi-plus-lg" />
            Add New Enquiry
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="crm-kpi-grid">
        <div className="crm-kpi-card">
          <div className="crm-kpi-icon blue">
            <i className="bi bi-people-fill" />
          </div>
          <div className="crm-kpi-info">
            <div className="crm-kpi-label">Total Enquiries</div>
            <div className="crm-kpi-value">{stats.total}</div>
            <div className="crm-kpi-sub">{stats.hot} hot leads active</div>
          </div>
        </div>

        <div className="crm-kpi-card">
          <div className="crm-kpi-icon amber">
            <i className="bi bi-telephone-fill" />
          </div>
          <div className="crm-kpi-info">
            <div className="crm-kpi-label">Pending Follow-ups</div>
            <div className="crm-kpi-value">{stats.pendingCalls}</div>
            <div className="crm-kpi-sub">Scheduled callbacks today</div>
          </div>
        </div>

        <div className="crm-kpi-card">
          <div className="crm-kpi-icon emerald">
            <i className="bi bi-graph-up-arrow" />
          </div>
          <div className="crm-kpi-info">
            <div className="crm-kpi-label">Conversion Rate</div>
            <div className="crm-kpi-value">{stats.conversionRate}%</div>
            <div className="crm-kpi-sub">{stats.convertedCount} leads converted</div>
          </div>
        </div>

        <div className="crm-kpi-card">
          <div className="crm-kpi-icon rose">
            <i className="bi bi-currency-rupee" />
          </div>
          <div className="crm-kpi-info">
            <div className="crm-kpi-label">Converted Value</div>
            <div className="crm-kpi-value">{formatINR(stats.convertedValue)}</div>
            <div className="crm-kpi-sub">Direct B2C bookings</div>
          </div>
        </div>
      </div>

      {/* DASHBOARD SUBVIEW */}
      {activeView === "dashboard" && (
        <div className="crm-grid-2">
          <div className="crm-card">
            <div className="crm-card-header">
              <h2 className="crm-card-title">
                <i className="bi bi-lightning-charge-fill text-danger" />
                Recent Customer Enquiries
              </h2>
              <span className="crm-muted">{enquiries.length} total leads</span>
            </div>
            <div className="crm-table-wrap">
              <table className="crm-table">
                <thead>
                  <tr>
                    <th>Lead</th>
                    <th>Destination</th>
                    <th>Budget</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {enquiries.slice(0, 5).map((item) => (
                    <tr key={item.id} onClick={() => setSelectedEnquiry(item)} style={{ cursor: "pointer" }}>
                      <td>
                        <strong>{item.name}</strong>
                        <div className="crm-muted">{item.id} · {item.source}</div>
                      </td>
                      <td>
                        <div>{item.destination}</div>
                        <div className="crm-muted">{item.travelers} Pax · {item.travelDate}</div>
                      </td>
                      <td><strong>{formatINR(item.budget)}</strong></td>
                      <td>
                        <span className={`crm-badge ${badgeClass(item.status)}`}>{item.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="crm-card">
            <div className="crm-card-header">
              <h2 className="crm-card-title">
                <i className="bi bi-funnel-fill text-primary" />
                Lead Pipeline Breakdown
              </h2>
            </div>
            <div className="crm-card-body">
              {["New", "Hot", "Warm", "Converted"].map((stage) => {
                const count = enquiries.filter((e) => e.status === stage).length;
                const pct = enquiries.length ? Math.round((count / enquiries.length) * 100) : 0;
                const barColor =
                  stage === "Converted" ? "emerald" : stage === "New" ? "blue" : stage === "Warm" ? "amber" : "";
                return (
                  <div key={stage} style={{ marginBottom: "1rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.35rem", fontSize: "0.84rem" }}>
                      <strong>{stage}</strong>
                      <span className="crm-muted">{count} leads ({pct}%)</span>
                    </div>
                    <div className="crm-progress-track">
                      <div className={`crm-progress-fill ${barColor}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}

              <hr style={{ borderColor: "#f1f5f9", margin: "1.25rem 0" }} />
              <h6 style={{ fontWeight: 700, marginBottom: "0.75rem", color: "#0f172a" }}>Upcoming Callbacks</h6>
              {followups.filter((f) => f.status === "Pending").map((f) => (
                <div
                  key={f.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "0.65rem 0.75rem",
                    borderRadius: "10px",
                    background: "#f8fafc",
                    marginBottom: "0.55rem",
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: "0.85rem" }}>{f.customer}</div>
                    <div className="crm-muted">{f.dueAt} · {f.channel}</div>
                  </div>
                  <button
                    type="button"
                    className="crm-btn-outline"
                    onClick={() => handleToggleFollowup(f.id)}
                  >
                    Mark Done
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ENQUIRIES & CONVERTED SUBVIEWS */}
      {(activeView === "enquiries" || activeView === "converted") && (
        <div className="crm-card">
          <div className="crm-card-header">
            <h2 className="crm-card-title">
              {activeView === "converted" ? "Converted Customer Leads" : "Enquiry Pipeline"}
            </h2>
            <div className="crm-toolbar">
              <div className="crm-search-input">
                <i className="bi bi-search" />
                <input
                  type="text"
                  placeholder="Search name, destination, ID..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              {activeView === "enquiries" && (
                <select
                  className="crm-select"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="ALL">All Statuses</option>
                  <option value="New">New</option>
                  <option value="Hot">Hot</option>
                  <option value="Warm">Warm</option>
                  <option value="Converted">Converted</option>
                </select>
              )}
            </div>
          </div>
          <div className="crm-table-wrap">
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Enquiry ID</th>
                  <th>Customer</th>
                  <th>Package / Destination</th>
                  <th>Travel Date</th>
                  <th>Budget</th>
                  <th>Owner</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredEnquiries.length === 0 ? (
                  <tr>
                    <td colSpan="8">
                      <div className="crm-empty-state">
                        <i className="bi bi-inbox" />
                        No matching enquiries found.
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredEnquiries.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <strong>{item.id}</strong>
                        <div className="crm-muted">{item.source}</div>
                      </td>
                      <td>
                        <strong>{item.name}</strong>
                        <div className="crm-muted">{item.phone}</div>
                      </td>
                      <td>
                        <div>{item.destination}</div>
                        <div className="crm-muted">{item.travelers} Travelers</div>
                      </td>
                      <td>{item.travelDate || "Flexible"}</td>
                      <td><strong>{formatINR(item.budget)}</strong></td>
                      <td>{item.assignedTo}</td>
                      <td>
                        <select
                          className="crm-select"
                          value={item.status}
                          onChange={(e) => handleStatusChange(item.id, e.target.value)}
                          style={{ padding: "0.28rem 0.5rem", fontSize: "0.78rem" }}
                        >
                          <option value="New">New</option>
                          <option value="Hot">Hot</option>
                          <option value="Warm">Warm</option>
                          <option value="Converted">Converted</option>
                        </select>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="crm-btn-outline"
                          onClick={() => setSelectedEnquiry(item)}
                        >
                          Details
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FOLLOW-UPS SUBVIEW */}
      {activeView === "followups" && (
        <div className="crm-card">
          <div className="crm-card-header">
            <h2 className="crm-card-title">
              <i className="bi bi-calendar-check-fill text-warning" />
              Scheduled Calls & Follow-ups
            </h2>
            <span className="crm-muted">{stats.pendingCalls} pending actions</span>
          </div>
          <div className="crm-table-wrap">
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Package</th>
                  <th>Channel & Due</th>
                  <th>Priority</th>
                  <th>Notes</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {followups.map((f) => (
                  <tr key={f.id}>
                    <td>
                      <strong>{f.customer}</strong>
                      <div className="crm-muted">{f.phone}</div>
                    </td>
                    <td>{f.packageTitle}</td>
                    <td>
                      <div>{f.dueAt}</div>
                      <div className="crm-muted">{f.channel} · {f.owner}</div>
                    </td>
                    <td>
                      <span className={`crm-badge ${badgeClass(f.priority)}`}>{f.priority}</span>
                    </td>
                    <td style={{ maxWidth: "280px" }}>{f.remark}</td>
                    <td>
                      <span className={`crm-badge ${badgeClass(f.status)}`}>{f.status}</span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="crm-btn-outline"
                        onClick={() => handleToggleFollowup(f.id)}
                      >
                        {f.status === "Completed" ? "Reopen" : "Complete"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CUSTOMER PROFILES SUBVIEW */}
      {activeView === "customers" && (
        <div className="crm-grid-cards">
          {INITIAL_CUSTOMERS.map((c) => (
            <div key={c.id} className="crm-item-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem" }}>
                <div>
                  <h5 style={{ margin: 0, fontWeight: 700, color: "#0f172a" }}>{c.name}</h5>
                  <div className="crm-muted">{c.id} · {c.city}</div>
                </div>
                <span className={`crm-badge ${badgeClass(c.tier)}`}>{c.tier}</span>
              </div>
              <div style={{ fontSize: "0.84rem", color: "#334155", display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                <div><i className="bi bi-envelope me-2 text-muted" />{c.email}</div>
                <div><i className="bi bi-telephone me-2 text-muted" />{c.phone}</div>
                <div><i className="bi bi-compass me-2 text-muted" />Last Trip: <strong>{c.lastTrip}</strong></div>
                <div><i className="bi bi-stars me-2 text-muted" />Preference: {c.preferredType}</div>
              </div>
              <hr style={{ borderColor: "#f1f5f9", margin: "0.85rem 0" }} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <div className="crm-muted">Lifetime Spend</div>
                  <strong style={{ fontSize: "1rem", color: "#0f172a" }}>{formatINR(c.lifetimeSpend)}</strong>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div className="crm-muted">Completed Trips</div>
                  <strong>{c.tripsCount}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Modal */}
      {selectedEnquiry && (
        <div className="crm-modal-backdrop" onClick={() => setSelectedEnquiry(null)}>
          <div className="crm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="crm-modal-header">
              <h3>{selectedEnquiry.name} ({selectedEnquiry.id})</h3>
              <button type="button" className="crm-modal-close" onClick={() => setSelectedEnquiry(null)}>
                &times;
              </button>
            </div>
            <div className="crm-modal-body">
              <div className="crm-form-grid">
                <div>
                  <div className="crm-muted">Phone</div>
                  <strong>{selectedEnquiry.phone}</strong>
                </div>
                <div>
                  <div className="crm-muted">Email</div>
                  <strong>{selectedEnquiry.email}</strong>
                </div>
                <div>
                  <div className="crm-muted">Destination</div>
                  <strong>{selectedEnquiry.destination}</strong>
                </div>
                <div>
                  <div className="crm-muted">Budget & Group</div>
                  <strong>{formatINR(selectedEnquiry.budget)} · {selectedEnquiry.travelers} Pax</strong>
                </div>
                <div>
                  <div className="crm-muted">Source</div>
                  <strong>{selectedEnquiry.source}</strong>
                </div>
                <div>
                  <div className="crm-muted">Assigned Counselor</div>
                  <strong>{selectedEnquiry.assignedTo}</strong>
                </div>
              </div>
              <div style={{ marginTop: "1rem", padding: "0.85rem", background: "#f8fafc", borderRadius: "10px", fontSize: "0.86rem" }}>
                <div className="crm-muted" style={{ marginBottom: "0.25rem" }}>Counselor Notes</div>
                {selectedEnquiry.notes || "No notes recorded yet."}
              </div>
            </div>
            <div className="crm-modal-footer">
              <button type="button" className="crm-btn-outline" onClick={() => setSelectedEnquiry(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Enquiry Modal */}
      {showAddModal && (
        <div className="crm-modal-backdrop" onClick={() => setShowAddModal(false)}>
          <div className="crm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="crm-modal-header">
              <h3>Add New Customer Enquiry</h3>
              <button type="button" className="crm-modal-close" onClick={() => setShowAddModal(false)}>
                &times;
              </button>
            </div>
            <form onSubmit={handleCreateEnquiry}>
              <div className="crm-modal-body">
                <div className="crm-form-grid">
                  <div className="crm-form-group">
                    <label>Customer Name *</label>
                    <input
                      required
                      value={newEnquiry.name}
                      onChange={(e) => setNewEnquiry({ ...newEnquiry, name: e.target.value })}
                      placeholder="e.g. Rohan Kapoor"
                    />
                  </div>
                  <div className="crm-form-group">
                    <label>Phone Number</label>
                    <input
                      value={newEnquiry.phone}
                      onChange={(e) => setNewEnquiry({ ...newEnquiry, phone: e.target.value })}
                      placeholder="+91 98XXX XXXXX"
                    />
                  </div>
                  <div className="crm-form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      value={newEnquiry.email}
                      onChange={(e) => setNewEnquiry({ ...newEnquiry, email: e.target.value })}
                      placeholder="customer@email.com"
                    />
                  </div>
                  <div className="crm-form-group">
                    <label>Lead Source</label>
                    <select
                      value={newEnquiry.source}
                      onChange={(e) => setNewEnquiry({ ...newEnquiry, source: e.target.value })}
                    >
                      <option value="Website">Website</option>
                      <option value="WhatsApp">WhatsApp</option>
                      <option value="Instagram">Instagram</option>
                      <option value="Google Ads">Google Ads</option>
                      <option value="Referral">Referral</option>
                    </select>
                  </div>
                  <div className="crm-form-group full">
                    <label>Destination / Package *</label>
                    <input
                      required
                      value={newEnquiry.destination}
                      onChange={(e) => setNewEnquiry({ ...newEnquiry, destination: e.target.value })}
                      placeholder="e.g. Kashmir Tulip & Gulmarg 6D"
                    />
                  </div>
                  <div className="crm-form-group">
                    <label>Travelers</label>
                    <input
                      type="number"
                      min="1"
                      value={newEnquiry.travelers}
                      onChange={(e) => setNewEnquiry({ ...newEnquiry, travelers: e.target.value })}
                    />
                  </div>
                  <div className="crm-form-group">
                    <label>Estimated Budget (INR)</label>
                    <input
                      type="number"
                      min="0"
                      value={newEnquiry.budget}
                      onChange={(e) => setNewEnquiry({ ...newEnquiry, budget: e.target.value })}
                    />
                  </div>
                  <div className="crm-form-group full">
                    <label>Notes</label>
                    <textarea
                      rows="3"
                      value={newEnquiry.notes}
                      onChange={(e) => setNewEnquiry({ ...newEnquiry, notes: e.target.value })}
                      placeholder="Preferences, hotel category, special requests..."
                    />
                  </div>
                </div>
              </div>
              <div className="crm-modal-footer">
                <button type="button" className="crm-btn-outline" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="crm-btn-primary">
                  Save Enquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div className="crm-toast">
          <i className="bi bi-check-circle-fill text-success" />
          {toast}
        </div>
      )}
    </div>
  );
}

export default CustomerCrmView;
