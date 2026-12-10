import { useState, useMemo } from "react";
import "../styles/CrmOperations.css";

const formatINR = (val) => "₹" + Number(val || 0).toLocaleString("en-IN");

const INITIAL_AGENCIES = [
  {
    id: "AG-501",
    agencyName: "Horizon Trails & Holidays",
    contactPerson: "Manish Malhotra",
    phone: "+91 98101 22340",
    email: "bookings@horizontrails.in",
    city: "New Delhi",
    tier: "Platinum",
    commissionRate: 12,
    creditLimit: 500000,
    totalBookings: 28,
    totalVolume: 2840000,
    status: "Active",
  },
  {
    id: "AG-502",
    agencyName: "Deccan Voyages Pvt Ltd",
    contactPerson: "Suhasini Reddy",
    phone: "+91 98490 55102",
    email: "ops@deccanvoyages.com",
    city: "Hyderabad",
    tier: "Gold",
    commissionRate: 10,
    creditLimit: 300000,
    totalBookings: 19,
    totalVolume: 1720000,
    status: "Active",
  },
  {
    id: "AG-503",
    agencyName: "Western Ghats Escapes",
    contactPerson: "Prashant Sawant",
    phone: "+91 98221 77412",
    email: "sales@wgeholidays.in",
    city: "Pune",
    tier: "Gold",
    commissionRate: 10,
    creditLimit: 250000,
    totalBookings: 14,
    totalVolume: 1180000,
    status: "Active",
  },
  {
    id: "AG-504",
    agencyName: "Royal Bengal Tours",
    contactPerson: "Subhajit Sen",
    phone: "+91 98310 66219",
    email: "b2b@royalbengaltours.in",
    city: "Kolkata",
    tier: "Silver",
    commissionRate: 8,
    creditLimit: 150000,
    totalBookings: 7,
    totalVolume: 610000,
    status: "Pending KYC",
  },
];

const INITIAL_AGENT_ENQUIRIES = [
  {
    id: "AENQ-901",
    agencyName: "Horizon Trails & Holidays",
    contact: "Manish Malhotra",
    packageTitle: "Ladakh Corporate Offsite 6D",
    pax: 24,
    estimatedValue: 672000,
    travelDate: "2026-06-14",
    status: "Quoted",
    accountManager: "Arjun Khanna",
  },
  {
    id: "AENQ-902",
    agencyName: "Deccan Voyages Pvt Ltd",
    contact: "Suhasini Reddy",
    packageTitle: "Kashmir Summer Group Series",
    pax: 16,
    estimatedValue: 384000,
    travelDate: "2026-05-08",
    status: "Negotiation",
    accountManager: "Arjun Khanna",
  },
  {
    id: "AENQ-903",
    agencyName: "Western Ghats Escapes",
    contact: "Prashant Sawant",
    packageTitle: "Himachal Manali-Kasol College Group",
    pax: 32,
    estimatedValue: 416000,
    travelDate: "2026-05-20",
    status: "Confirmed",
    accountManager: "Sneha Rao",
  },
  {
    id: "AENQ-904",
    agencyName: "Royal Bengal Tours",
    contact: "Subhajit Sen",
    packageTitle: "Spiti Circuit 8D Fixed Departure",
    pax: 8,
    estimatedValue: 184000,
    travelDate: "2026-07-02",
    status: "New",
    accountManager: "Sneha Rao",
  },
];

const INITIAL_AGENT_FOLLOWUPS = [
  {
    id: "AFU-11",
    agencyName: "Horizon Trails & Holidays",
    contact: "Manish Malhotra",
    topic: "Finalize B2B net rate for 24-pax Ladakh corporate group",
    dueAt: "Today, 04:00 PM",
    priority: "High",
    status: "Pending",
  },
  {
    id: "AFU-12",
    agencyName: "Royal Bengal Tours",
    contact: "Subhajit Sen",
    topic: "Collect GST certificate & PAN copy to complete partner KYC",
    dueAt: "Tomorrow, 11:30 AM",
    priority: "Medium",
    status: "Pending",
  },
  {
    id: "AFU-13",
    agencyName: "Deccan Voyages Pvt Ltd",
    contact: "Suhasini Reddy",
    topic: "Share revised hotel upgrade supplement for Srinagar houseboat",
    dueAt: "Yesterday",
    priority: "Low",
    status: "Completed",
  },
];

const INITIAL_AGENT_BOOKINGS = [
  {
    id: "ABK-7701",
    agencyName: "Horizon Trails & Holidays",
    packageTitle: "Kashmir Tulip & Gulmarg 6D",
    departureDate: "2026-04-22",
    pax: 12,
    grossAmount: 288000,
    commissionPct: 12,
    commissionAmount: 34560,
    payoutStatus: "Paid",
    bookingStatus: "Confirmed",
  },
  {
    id: "ABK-7702",
    agencyName: "Western Ghats Escapes",
    packageTitle: "Himachal Manali-Kasol College Group",
    departureDate: "2026-05-20",
    pax: 32,
    grossAmount: 416000,
    commissionPct: 10,
    commissionAmount: 41600,
    payoutStatus: "Pending",
    bookingStatus: "Confirmed",
  },
  {
    id: "ABK-7703",
    agencyName: "Deccan Voyages Pvt Ltd",
    packageTitle: "Kerala Backwaters & Munnar 5D",
    departureDate: "2026-05-03",
    pax: 10,
    grossAmount: 195000,
    commissionPct: 10,
    commissionAmount: 19500,
    payoutStatus: "Pending",
    bookingStatus: "Confirmed",
  },
  {
    id: "ABK-7704",
    agencyName: "Horizon Trails & Holidays",
    packageTitle: "Bali Honeymoon Luxury 6D",
    departureDate: "2026-04-10",
    pax: 4,
    grossAmount: 290000,
    commissionPct: 12,
    commissionAmount: 34800,
    payoutStatus: "Paid",
    bookingStatus: "Completed",
  },
];

const SUBVIEW_META = {
  dashboard: {
    title: "Agent CRM Dashboard",
    subtitle: "B2B travel agency network overview, group volume, and partner commission health",
    icon: "bi-briefcase-fill",
  },
  agents: {
    title: "Partner Agencies",
    subtitle: "Manage onboarded B2B travel agencies, credit limits, and commission slabs",
    icon: "bi-building-check",
  },
  enquiries: {
    title: "Agent Enquiries",
    subtitle: "Track B2B group quotes, FIT customizations, and negotiated rates",
    icon: "bi-file-earmark-text-fill",
  },
  followups: {
    title: "Agent Follow-ups",
    subtitle: "Account manager touchpoints, KYC pending items, and quote follow-ups",
    icon: "bi-telephone-plus-fill",
  },
  bookings: {
    title: "Agent Bookings",
    subtitle: "All confirmed B2B partner bookings and net payable breakdowns",
    icon: "bi-ticket-detailed-fill",
  },
  commissions: {
    title: "Commissions Ledger",
    subtitle: "Partner agency commission settlements, pending payouts, and remittance status",
    icon: "bi-wallet2",
  },
};

export function AgentCrmView({ subView = "dashboard" }) {
  const activeView = SUBVIEW_META[subView] ? subView : "dashboard";
  const meta = SUBVIEW_META[activeView];

  const [agencies, setAgencies] = useState(INITIAL_AGENCIES);
  const [enquiries, setEnquiries] = useState(INITIAL_AGENT_ENQUIRIES);
  const [followups, setFollowups] = useState(INITIAL_AGENT_FOLLOWUPS);
  const [bookings, setBookings] = useState(INITIAL_AGENT_BOOKINGS);
  const [search, setSearch] = useState("");
  const [showAddAgency, setShowAddAgency] = useState(false);
  const [toast, setToast] = useState("");

  const [newAgency, setNewAgency] = useState({
    agencyName: "",
    contactPerson: "",
    phone: "",
    email: "",
    city: "",
    tier: "Silver",
    commissionRate: 10,
    creditLimit: 200000,
  });

  const triggerToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const stats = useMemo(() => {
    const activeCount = agencies.filter((a) => a.status === "Active").length;
    const totalB2BVolume = bookings.reduce((s, b) => s + b.grossAmount, 0);
    const pendingCommission = bookings
      .filter((b) => b.payoutStatus === "Pending")
      .reduce((s, b) => s + b.commissionAmount, 0);
    const paidCommission = bookings
      .filter((b) => b.payoutStatus === "Paid")
      .reduce((s, b) => s + b.commissionAmount, 0);
    return { activeCount, totalB2BVolume, pendingCommission, paidCommission };
  }, [agencies, bookings]);

  const filteredAgencies = useMemo(() => {
    if (!search.trim()) return agencies;
    const q = search.toLowerCase();
    return agencies.filter(
      (a) =>
        a.agencyName.toLowerCase().includes(q) ||
        a.contactPerson.toLowerCase().includes(q) ||
        a.city.toLowerCase().includes(q)
    );
  }, [agencies, search]);

  const handleAddAgency = (e) => {
    e.preventDefault();
    if (!newAgency.agencyName.trim()) return;
    const entry = {
      ...newAgency,
      id: `AG-${505 + agencies.length}`,
      commissionRate: Number(newAgency.commissionRate) || 10,
      creditLimit: Number(newAgency.creditLimit) || 150000,
      totalBookings: 0,
      totalVolume: 0,
      status: "Active",
    };
    setAgencies((prev) => [entry, ...prev]);
    setShowAddAgency(false);
    setNewAgency({
      agencyName: "",
      contactPerson: "",
      phone: "",
      email: "",
      city: "",
      tier: "Silver",
      commissionRate: 10,
      creditLimit: 200000,
    });
    triggerToast(`Partner agency ${entry.agencyName} onboarded`);
  };

  const handleMarkCommissionPaid = (id) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, payoutStatus: "Paid" } : b))
    );
    triggerToast(`Commission settled for ${id}`);
  };

  const handleEnquiryStatus = (id, status) => {
    setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
    triggerToast(`Agent enquiry ${id} marked as ${status}`);
  };

  const handleToggleFollowup = (id) => {
    setFollowups((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, status: f.status === "Completed" ? "Pending" : "Completed" } : f
      )
    );
    triggerToast("Agent follow-up updated");
  };

  const badgeClass = (val) => {
    const s = (val || "").toLowerCase();
    if (s === "active" || s === "paid" || s === "confirmed" || s === "completed" || s === "platinum") return "confirmed";
    if (s === "pending" || s === "pending kyc" || s === "negotiation" || s === "gold" || s === "medium") return "warm";
    if (s === "high") return "hot";
    if (s === "quoted" || s === "new" || s === "silver") return "info";
    return "neutral";
  };

  return (
    <div className="crm-page-container">
      {/* Header Banner */}
      <div className="crm-header-banner agent-theme">
        <div className="crm-header-title-wrap">
          <h1>
            <i className={`bi ${meta.icon}`} />
            {meta.title}
          </h1>
          <p>{meta.subtitle}</p>
        </div>
        <div className="crm-header-actions">
          <button type="button" className="crm-btn-primary" onClick={() => setShowAddAgency(true)}>
            <i className="bi bi-building-add" />
            Onboard Partner Agency
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="crm-kpi-grid">
        <div className="crm-kpi-card">
          <div className="crm-kpi-icon indigo">
            <i className="bi bi-buildings-fill" />
          </div>
          <div className="crm-kpi-info">
            <div className="crm-kpi-label">Partner Agencies</div>
            <div className="crm-kpi-value">{agencies.length}</div>
            <div className="crm-kpi-sub">{stats.activeCount} active B2B partners</div>
          </div>
        </div>

        <div className="crm-kpi-card">
          <div className="crm-kpi-icon blue">
            <i className="bi bi-briefcase-fill" />
          </div>
          <div className="crm-kpi-info">
            <div className="crm-kpi-label">B2B Booking Volume</div>
            <div className="crm-kpi-value">{formatINR(stats.totalB2BVolume)}</div>
            <div className="crm-kpi-sub">{bookings.length} partner bookings</div>
          </div>
        </div>

        <div className="crm-kpi-card">
          <div className="crm-kpi-icon amber">
            <i className="bi bi-hourglass-split" />
          </div>
          <div className="crm-kpi-info">
            <div className="crm-kpi-label">Pending Commissions</div>
            <div className="crm-kpi-value">{formatINR(stats.pendingCommission)}</div>
            <div className="crm-kpi-sub">Due for payout</div>
          </div>
        </div>

        <div className="crm-kpi-card">
          <div className="crm-kpi-icon emerald">
            <i className="bi bi-cash-coin" />
          </div>
          <div className="crm-kpi-info">
            <div className="crm-kpi-label">Settled Payouts</div>
            <div className="crm-kpi-value">{formatINR(stats.paidCommission)}</div>
            <div className="crm-kpi-sub">Paid to agencies</div>
          </div>
        </div>
      </div>

      {/* DASHBOARD SUBVIEW */}
      {activeView === "dashboard" && (
        <div className="crm-grid-2">
          <div className="crm-card">
            <div className="crm-card-header">
              <h2 className="crm-card-title">
                <i className="bi bi-trophy-fill text-warning" />
                Top Performing Agencies
              </h2>
            </div>
            <div className="crm-table-wrap">
              <table className="crm-table">
                <thead>
                  <tr>
                    <th>Agency</th>
                    <th>Tier</th>
                    <th>Bookings</th>
                    <th>Volume</th>
                  </tr>
                </thead>
                <tbody>
                  {agencies.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <strong>{a.agencyName}</strong>
                        <div className="crm-muted">{a.contactPerson} · {a.city}</div>
                      </td>
                      <td>
                        <span className={`crm-badge ${badgeClass(a.tier)}`}>{a.tier}</span>
                      </td>
                      <td>{a.totalBookings}</td>
                      <td><strong>{formatINR(a.totalVolume)}</strong></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="crm-card">
            <div className="crm-card-header">
              <h2 className="crm-card-title">
                <i className="bi bi-clock-history text-primary" />
                Pending Commission Payouts
              </h2>
            </div>
            <div className="crm-card-body">
              {bookings.filter((b) => b.payoutStatus === "Pending").length === 0 ? (
                <div className="crm-empty-state">
                  <i className="bi bi-check2-all" />
                  All partner commissions are settled!
                </div>
              ) : (
                bookings
                  .filter((b) => b.payoutStatus === "Pending")
                  .map((b) => (
                    <div
                      key={b.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "0.75rem 0.9rem",
                        background: "#f8fafc",
                        borderRadius: "10px",
                        marginBottom: "0.65rem",
                      }}
                    >
                      <div>
                        <strong style={{ fontSize: "0.88rem" }}>{b.agencyName}</strong>
                        <div className="crm-muted">
                          {b.id} · {b.packageTitle} ({b.commissionPct}%)
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontWeight: 700, color: "#0f172a" }}>{formatINR(b.commissionAmount)}</div>
                        <button
                          type="button"
                          className="crm-btn-outline"
                          style={{ marginTop: "4px", padding: "0.25rem 0.6rem" }}
                          onClick={() => handleMarkCommissionPaid(b.id)}
                        >
                          Mark Paid
                        </button>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* PARTNER AGENCIES SUBVIEW */}
      {activeView === "agents" && (
        <div className="crm-card">
          <div className="crm-card-header">
            <h2 className="crm-card-title">B2B Travel Agency Directory</h2>
            <div className="crm-toolbar">
              <div className="crm-search-input">
                <i className="bi bi-search" />
                <input
                  type="text"
                  placeholder="Search agency, contact, city..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
          </div>
          <div className="crm-table-wrap">
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Agency</th>
                  <th>Contact</th>
                  <th>Tier & Slab</th>
                  <th>Credit Limit</th>
                  <th>Total Volume</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredAgencies.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <strong>{a.agencyName}</strong>
                      <div className="crm-muted">{a.id} · {a.city}</div>
                    </td>
                    <td>
                      <div>{a.contactPerson}</div>
                      <div className="crm-muted">{a.phone} · {a.email}</div>
                    </td>
                    <td>
                      <span className={`crm-badge ${badgeClass(a.tier)}`}>{a.tier}</span>
                      <div className="crm-muted" style={{ marginTop: "3px" }}>{a.commissionRate}% commission</div>
                    </td>
                    <td>{formatINR(a.creditLimit)}</td>
                    <td><strong>{formatINR(a.totalVolume)}</strong></td>
                    <td>
                      <span className={`crm-badge ${badgeClass(a.status)}`}>{a.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AGENT ENQUIRIES SUBVIEW */}
      {activeView === "enquiries" && (
        <div className="crm-card">
          <div className="crm-card-header">
            <h2 className="crm-card-title">B2B Group & FIT Quote Enquiries</h2>
          </div>
          <div className="crm-table-wrap">
            <table className="crm-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Partner Agency</th>
                  <th>Package / Requirement</th>
                  <th>Travel Date</th>
                  <th>Est. Value</th>
                  <th>Account Mgr</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {enquiries.map((eq) => (
                  <tr key={eq.id}>
                    <td><strong>{eq.id}</strong></td>
                    <td>
                      <strong>{eq.agencyName}</strong>
                      <div className="crm-muted">{eq.contact}</div>
                    </td>
                    <td>
                      <div>{eq.packageTitle}</div>
                      <div className="crm-muted">{eq.pax} Pax</div>
                    </td>
                    <td>{eq.travelDate}</td>
                    <td><strong>{formatINR(eq.estimatedValue)}</strong></td>
                    <td>{eq.accountManager}</td>
                    <td>
                      <select
                        className="crm-select"
                        value={eq.status}
                        onChange={(e) => handleEnquiryStatus(eq.id, e.target.value)}
                        style={{ padding: "0.28rem 0.5rem", fontSize: "0.78rem" }}
                      >
                        <option value="New">New</option>
                        <option value="Quoted">Quoted</option>
                        <option value="Negotiation">Negotiation</option>
                        <option value="Confirmed">Confirmed</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AGENT FOLLOW-UPS SUBVIEW */}
      {activeView === "followups" && (
        <div className="crm-card">
          <div className="crm-card-header">
            <h2 className="crm-card-title">Partner Account Follow-ups</h2>
          </div>
          <div className="crm-table-wrap">
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Agency</th>
                  <th>Action Topic</th>
                  <th>Due</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {followups.map((f) => (
                  <tr key={f.id}>
                    <td>
                      <strong>{f.agencyName}</strong>
                      <div className="crm-muted">{f.contact}</div>
                    </td>
                    <td>{f.topic}</td>
                    <td>{f.dueAt}</td>
                    <td><span className={`crm-badge ${badgeClass(f.priority)}`}>{f.priority}</span></td>
                    <td><span className={`crm-badge ${badgeClass(f.status)}`}>{f.status}</span></td>
                    <td>
                      <button
                        type="button"
                        className="crm-btn-outline"
                        onClick={() => handleToggleFollowup(f.id)}
                      >
                        {f.status === "Completed" ? "Reopen" : "Mark Done"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AGENT BOOKINGS & COMMISSIONS SUBVIEWS */}
      {(activeView === "bookings" || activeView === "commissions") && (
        <div className="crm-card">
          <div className="crm-card-header">
            <h2 className="crm-card-title">
              {activeView === "commissions" ? "Partner Commissions Ledger" : "Confirmed Agent Bookings"}
            </h2>
          </div>
          <div className="crm-table-wrap">
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Agency</th>
                  <th>Package & Departure</th>
                  <th>Gross Amount</th>
                  <th>Commission</th>
                  <th>Net Payable</th>
                  <th>Payout Status</th>
                  {activeView === "commissions" && <th>Action</th>}
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td><strong>{b.id}</strong></td>
                    <td><strong>{b.agencyName}</strong></td>
                    <td>
                      <div>{b.packageTitle}</div>
                      <div className="crm-muted">{b.departureDate} · {b.pax} Pax</div>
                    </td>
                    <td>{formatINR(b.grossAmount)}</td>
                    <td>
                      <strong>{formatINR(b.commissionAmount)}</strong>
                      <div className="crm-muted">{b.commissionPct}%</div>
                    </td>
                    <td><strong>{formatINR(b.grossAmount - b.commissionAmount)}</strong></td>
                    <td>
                      <span className={`crm-badge ${badgeClass(b.payoutStatus)}`}>{b.payoutStatus}</span>
                    </td>
                    {activeView === "commissions" && (
                      <td>
                        {b.payoutStatus === "Pending" ? (
                          <button
                            type="button"
                            className="crm-btn-outline"
                            onClick={() => handleMarkCommissionPaid(b.id)}
                          >
                            Settle Payout
                          </button>
                        ) : (
                          <span className="crm-muted">Settled</span>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Onboard Agency Modal */}
      {showAddAgency && (
        <div className="crm-modal-backdrop" onClick={() => setShowAddAgency(false)}>
          <div className="crm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="crm-modal-header">
              <h3>Onboard Partner Travel Agency</h3>
              <button type="button" className="crm-modal-close" onClick={() => setShowAddAgency(false)}>
                &times;
              </button>
            </div>
            <form onSubmit={handleAddAgency}>
              <div className="crm-modal-body">
                <div className="crm-form-grid">
                  <div className="crm-form-group full">
                    <label>Agency Name *</label>
                    <input
                      required
                      value={newAgency.agencyName}
                      onChange={(e) => setNewAgency({ ...newAgency, agencyName: e.target.value })}
                      placeholder="e.g. Summit Holidays India"
                    />
                  </div>
                  <div className="crm-form-group">
                    <label>Contact Person</label>
                    <input
                      value={newAgency.contactPerson}
                      onChange={(e) => setNewAgency({ ...newAgency, contactPerson: e.target.value })}
                      placeholder="Full name"
                    />
                  </div>
                  <div className="crm-form-group">
                    <label>City</label>
                    <input
                      value={newAgency.city}
                      onChange={(e) => setNewAgency({ ...newAgency, city: e.target.value })}
                      placeholder="e.g. Mumbai"
                    />
                  </div>
                  <div className="crm-form-group">
                    <label>Phone</label>
                    <input
                      value={newAgency.phone}
                      onChange={(e) => setNewAgency({ ...newAgency, phone: e.target.value })}
                      placeholder="+91 98XXX XXXXX"
                    />
                  </div>
                  <div className="crm-form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      value={newAgency.email}
                      onChange={(e) => setNewAgency({ ...newAgency, email: e.target.value })}
                      placeholder="b2b@agency.com"
                    />
                  </div>
                  <div className="crm-form-group">
                    <label>Partner Tier</label>
                    <select
                      value={newAgency.tier}
                      onChange={(e) => setNewAgency({ ...newAgency, tier: e.target.value })}
                    >
                      <option value="Silver">Silver</option>
                      <option value="Gold">Gold</option>
                      <option value="Platinum">Platinum</option>
                    </select>
                  </div>
                  <div className="crm-form-group">
                    <label>Commission (%)</label>
                    <input
                      type="number"
                      min="1"
                      max="30"
                      value={newAgency.commissionRate}
                      onChange={(e) => setNewAgency({ ...newAgency, commissionRate: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              <div className="crm-modal-footer">
                <button type="button" className="crm-btn-outline" onClick={() => setShowAddAgency(false)}>
                  Cancel
                </button>
                <button type="submit" className="crm-btn-primary">
                  Onboard Agency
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

export default AgentCrmView;
