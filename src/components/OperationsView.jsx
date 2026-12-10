import { useState, useMemo } from "react";
import "../styles/CrmOperations.css";

const formatINR = (val) => "₹" + Number(val || 0).toLocaleString("en-IN");

const INITIAL_OPS_BOOKINGS = [
  {
    id: "OPB-401",
    bookingRef: "RSH-2026-881",
    customer: "Aarav Sharma (4 Pax)",
    trip: "Kashmir Tulip & Gulmarg 6D",
    departureDate: "2026-04-18",
    hotelStatus: "Confirmed",
    transportStatus: "Assigned",
    voucherStatus: "Issued",
  },
  {
    id: "OPB-402",
    bookingRef: "RSH-2026-882",
    customer: "Horizon Trails Group (12 Pax)",
    trip: "Kashmir Tulip & Gulmarg 6D",
    departureDate: "2026-04-22",
    hotelStatus: "Confirmed",
    transportStatus: "Assigned",
    voucherStatus: "Pending",
  },
  {
    id: "OPB-403",
    bookingRef: "RSH-2026-883",
    customer: "Vikramaditya Nair (2 Pax)",
    trip: "Bali Honeymoon Luxury 6D",
    departureDate: "2026-05-12",
    hotelStatus: "Confirmed",
    transportStatus: "DMC Confirmed",
    voucherStatus: "Issued",
  },
  {
    id: "OPB-404",
    bookingRef: "RSH-2026-884",
    customer: "Simranjit Kaur (6 Pax)",
    trip: "Spiti Valley Winter Expedition",
    departureDate: "2026-05-24",
    hotelStatus: "Pending",
    transportStatus: "Pending",
    voucherStatus: "Pending",
  },
];

const INITIAL_ASSIGNMENTS = [
  {
    id: "STF-01",
    batchCode: "BATCH-KSH-0418",
    trip: "Kashmir Tulip & Gulmarg 6D",
    captain: "Kabir Rathore",
    driver: "Imran Sheikh",
    vehicle: "Force Urbania 17-Seater (JK-01-AT-4421)",
    departureDate: "2026-04-18",
    status: "Confirmed",
  },
  {
    id: "STF-02",
    batchCode: "BATCH-LAD-0605",
    trip: "Ladakh Nubra & Pangong 7D",
    captain: "Tenzin Norbu",
    driver: "Stanzin Dorje",
    vehicle: "Innova Crysta Fleet x3 (LA-02-B-9180)",
    departureDate: "2026-06-05",
    status: "Scheduled",
  },
  {
    id: "STF-03",
    batchCode: "BATCH-SPI-0524",
    trip: "Spiti Valley Winter Expedition",
    captain: "Raghav Negi",
    driver: "Pawan Thakur",
    vehicle: "Tempo Traveller 12-Seater (HP-01-K-3302)",
    departureDate: "2026-05-24",
    status: "Pending",
  },
];

const INITIAL_TRIPS = [
  {
    code: "BATCH-KSH-0418",
    title: "Kashmir Tulip & Gulmarg 6D",
    dates: "18 Apr – 23 Apr 2026",
    boarding: "Srinagar Airport / Jammu",
    vehicle: "Force Urbania 17-Seater",
    captain: "Kabir Rathore",
    bookedSeats: 15,
    totalSeats: 17,
    status: "Ready",
  },
  {
    code: "BATCH-HIM-0520",
    title: "Himachal Manali-Kasol Group",
    dates: "20 May – 25 May 2026",
    boarding: "Majnu Ka Tila, Delhi",
    vehicle: "Volvo 9600 Semi-Sleeper",
    captain: "Aakash Thakur",
    bookedSeats: 38,
    totalSeats: 41,
    status: "Fast Filling",
  },
  {
    code: "BATCH-SPI-0524",
    title: "Spiti Valley Winter Expedition",
    dates: "24 May – 31 May 2026",
    boarding: "Chandigarh ISBT",
    vehicle: "Tempo Traveller 12-Seater",
    captain: "Raghav Negi",
    bookedSeats: 8,
    totalSeats: 12,
    status: "Open",
  },
];

const INITIAL_PASSENGERS = [
  {
    id: "PAX-01",
    name: "Aarav Sharma",
    batch: "BATCH-KSH-0418",
    seat: "A1",
    phone: "+91 98112 44510",
    idProof: "Aadhaar Verified",
    meal: "Veg",
    boarded: true,
  },
  {
    id: "PAX-02",
    name: "Meera Sharma",
    batch: "BATCH-KSH-0418",
    seat: "A2",
    phone: "+91 98112 44511",
    idProof: "Aadhaar Verified",
    meal: "Veg",
    boarded: true,
  },
  {
    id: "PAX-03",
    name: "Riya Malhotra",
    batch: "BATCH-KSH-0418",
    seat: "B1",
    phone: "+91 98101 22345",
    idProof: "Passport Verified",
    meal: "Non-Veg",
    boarded: false,
  },
  {
    id: "PAX-04",
    name: "Simranjit Kaur",
    batch: "BATCH-SPI-0524",
    seat: "A3",
    phone: "+91 98761 33490",
    idProof: "Pending Upload",
    meal: "Jain",
    boarded: false,
  },
];

const ITINERARIES = {
  "BATCH-KSH-0418": [
    {
      day: "Day 1",
      title: "Arrival in Srinagar & Dal Lake Shikara Ride",
      stay: "Deluxe Houseboat, Nigeen Lake",
      meals: "Welcome Kahwa & Dinner",
      notes: "Airport pickup at 12:30 PM. Evening 1-hour sunset Shikara ride.",
    },
    {
      day: "Day 2",
      title: "Srinagar Local Sightseeing & Tulip Garden",
      stay: "Hotel Pine Spring, Srinagar",
      meals: "Breakfast & Dinner",
      notes: "Visit Indira Gandhi Tulip Garden, Mughal Gardens, and Shankaracharya Temple.",
    },
    {
      day: "Day 3",
      title: "Gulmarg Excursion & Gondola Phase 1/2",
      stay: "Hotel Pine Spring, Srinagar",
      meals: "Breakfast & Dinner",
      notes: "Pre-booked 10:00 AM Gondola slot. Snow boots rental arranged at Tangmarg.",
    },
    {
      day: "Day 4",
      title: "Transfer to Pahalgam via Pampore Saffron Fields",
      stay: "Eden Resorts, Pahalgam",
      meals: "Breakfast & Dinner",
      notes: "En-route stop at Awantipora Ruins. Evening riverside leisure.",
    },
  ],
  "BATCH-SPI-0524": [
    {
      day: "Day 1",
      title: "Chandigarh to Shimla / Narkanda",
      stay: "Tethys Ski Resort, Narkanda",
      meals: "Dinner",
      notes: "07:00 AM boarding from Chandigarh ISBT. Tempo Traveller luggage rack check.",
    },
    {
      day: "Day 2",
      title: "Narkanda to Sangla & Chitkul Valley",
      stay: "Zostel / Boutique Camp, Chitkul",
      meals: "Breakfast & Dinner",
      notes: "Visit India's last inhabited village near Indo-Tibetan border.",
    },
    {
      day: "Day 3",
      title: "Kalpa to Tabo & Kaza via Nako Lake",
      stay: "Spiti Heritage Himalayan, Kaza",
      meals: "Breakfast & Dinner",
      notes: "Oxygen cylinders & Diamox kit verified by Trip Captain.",
    },
  ],
};

const INITIAL_CANCELLATIONS = [
  {
    id: "CAN-201",
    bookingRef: "RSH-2026-845",
    customer: "Kunal Verma",
    trip: "Ladakh Nubra & Pangong 7D",
    amountPaid: 32000,
    cancellationFee: 6400,
    refundable: 25600,
    reason: "Medical emergency in family",
    status: "Pending",
  },
  {
    id: "CAN-202",
    bookingRef: "RSH-2026-812",
    customer: "Pooja Hegde",
    trip: "Kerala Backwaters & Munnar 5D",
    amountPaid: 44000,
    cancellationFee: 4400,
    refundable: 39600,
    reason: "Rescheduled work travel dates",
    status: "Approved",
  },
];

const INITIAL_REFUNDS = [
  {
    id: "REF-901",
    bookingRef: "RSH-2026-812",
    customer: "Pooja Hegde",
    amount: 39600,
    mode: "UPI / NEFT",
    utr: "UTR4190823110",
    requestedOn: "2026-04-02",
    status: "Processed",
  },
  {
    id: "REF-902",
    bookingRef: "RSH-2026-845",
    customer: "Kunal Verma",
    amount: 25600,
    mode: "Original Card",
    utr: "Pending",
    requestedOn: "2026-04-06",
    status: "Pending",
  },
];

const INITIAL_VENDORS = [
  {
    id: "VND-01",
    name: "Himalayan Wheels Fleet Services",
    category: "Transport / Fleet",
    location: "Srinagar & Leh",
    contact: "Imran Sheikh (+91 94190 88210)",
    rating: "4.8 / 5",
    paymentStatus: "Settled",
  },
  {
    id: "VND-02",
    name: "Pine Spring Hospitality Group",
    category: "Hotel Partner",
    location: "Srinagar & Pahalgam",
    contact: "Farooq Ahmad (+91 99065 44120)",
    rating: "4.6 / 5",
    paymentStatus: "Due ₹85,000",
  },
  {
    id: "VND-03",
    name: "Island Bliss Bali DMC",
    category: "International DMC",
    location: "Denpasar, Bali",
    contact: "Made Wijaya (+62 812 3456 789)",
    rating: "4.9 / 5",
    paymentStatus: "Settled",
  },
  {
    id: "VND-04",
    name: "Spiti Mountain Camps & Stays",
    category: "Camps & Homestays",
    location: "Kaza & Chandratal",
    contact: "Dorje Namgyal (+91 98160 77312)",
    rating: "4.7 / 5",
    paymentStatus: "Due ₹42,000",
  },
];

const SUBVIEW_META = {
  dashboard: {
    title: "Operations Overview",
    subtitle: "Live departure readiness, fleet utilization, staff rosters, and vendor coordination",
    icon: "bi-compass-fill",
  },
  bookings: {
    title: "Confirmed Operations Bookings",
    subtitle: "Track hotel confirmations, transport allocations, and travel voucher issuance",
    icon: "bi-clipboard2-check-fill",
  },
  assignments: {
    title: "Staff Assignments",
    subtitle: "Assign trip captains, tour managers, drivers, and vehicles to upcoming batches",
    icon: "bi-person-badge-fill",
  },
  trips: {
    title: "Trip Batches & Fleet",
    subtitle: "Monitor active departure batches, seat fill rates, and boarding points",
    icon: "bi-bus-front-fill",
  },
  passengers: {
    title: "Passenger Manifest",
    subtitle: "Verify traveler IDs, meal preferences, seat numbers, and boarding check-ins",
    icon: "bi-card-checklist",
  },
  itinerary: {
    title: "Day-wise Itinerary Operations",
    subtitle: "Operational day-by-day execution sheet with hotels, meals, and ground notes",
    icon: "bi-calendar2-week-fill",
  },
  cancellations: {
    title: "Cancellations Management",
    subtitle: "Review cancellation requests, policy deductions, and approval workflows",
    icon: "bi-x-octagon-fill",
  },
  refunds: {
    title: "Refunds Ledger",
    subtitle: "Track approved refund disbursements, payment modes, and UTR references",
    icon: "bi-arrow-counterclockwise",
  },
  vendors: {
    title: "Vendors & Ground Partners",
    subtitle: "Directory of hotels, fleet operators, camps, and international DMCs",
    icon: "bi-shop-window",
  },
};

export function OperationsView({ subView = "dashboard" }) {
  const activeView = SUBVIEW_META[subView] ? subView : "dashboard";
  const meta = SUBVIEW_META[activeView];

  const [opsBookings, setOpsBookings] = useState(INITIAL_OPS_BOOKINGS);
  const [assignments, setAssignments] = useState(INITIAL_ASSIGNMENTS);
  const [passengers, setPassengers] = useState(INITIAL_PASSENGERS);
  const [cancellations, setCancellations] = useState(INITIAL_CANCELLATIONS);
  const [refunds, setRefunds] = useState(INITIAL_REFUNDS);
  const [selectedBatch, setSelectedBatch] = useState("BATCH-KSH-0418");
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState("");

  const triggerToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const stats = useMemo(() => {
    const activeBatches = INITIAL_TRIPS.length;
    const totalPax = INITIAL_TRIPS.reduce((s, t) => s + t.bookedSeats, 0);
    const pendingVouchers = opsBookings.filter((b) => b.voucherStatus !== "Issued").length;
    const pendingRefundAmt = refunds
      .filter((r) => r.status === "Pending")
      .reduce((s, r) => s + r.amount, 0);
    return { activeBatches, totalPax, pendingVouchers, pendingRefundAmt };
  }, [opsBookings, refunds]);

  const handleIssueVoucher = (id) => {
    setOpsBookings((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, hotelStatus: "Confirmed", transportStatus: "Assigned", voucherStatus: "Issued" }
          : b
      )
    );
    triggerToast(`Travel vouchers issued for ${id}`);
  };

  const handleConfirmAssignment = (id) => {
    setAssignments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "Confirmed" } : a))
    );
    triggerToast(`Staff roster ${id} confirmed`);
  };

  const handleToggleBoarded = (id) => {
    setPassengers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, boarded: !p.boarded } : p))
    );
    triggerToast("Passenger check-in status updated");
  };

  const handleApproveCancellation = (id) => {
    setCancellations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: "Approved" } : c))
    );
    triggerToast(`Cancellation ${id} approved for refund`);
  };

  const handleProcessRefund = (id) => {
    setRefunds((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: "Processed", utr: `UTR${Math.floor(1000000000 + Math.random() * 9000000000)}` }
          : r
      )
    );
    triggerToast(`Refund ${id} marked as processed`);
  };

  const badgeClass = (val) => {
    const s = (val || "").toLowerCase();
    if (s.includes("confirm") || s === "issued" || s === "ready" || s === "assigned" || s === "approved" || s === "processed" || s === "settled") return "confirmed";
    if (s.includes("pending") || s === "fast filling" || s.includes("due")) return "warm";
    if (s === "open" || s === "scheduled") return "info";
    return "neutral";
  };

  const filteredPassengers = useMemo(() => {
    if (!search.trim()) return passengers;
    const q = search.toLowerCase();
    return passengers.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.batch.toLowerCase().includes(q) ||
        p.seat.toLowerCase().includes(q)
    );
  }, [passengers, search]);

  return (
    <div className="crm-page-container">
      {/* Header Banner */}
      <div className="crm-header-banner ops-theme">
        <div className="crm-header-title-wrap">
          <h1>
            <i className={`bi ${meta.icon}`} />
            {meta.title}
          </h1>
          <p>{meta.subtitle}</p>
        </div>
        <div className="crm-header-actions">
          <span className="crm-badge info" style={{ background: "rgba(255,255,255,0.14)", color: "#fff" }}>
            <i className="bi bi-broadcast" /> Ops Command Active
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="crm-kpi-grid">
        <div className="crm-kpi-card">
          <div className="crm-kpi-icon indigo">
            <i className="bi bi-bus-front-fill" />
          </div>
          <div className="crm-kpi-info">
            <div className="crm-kpi-label">Active Trip Batches</div>
            <div className="crm-kpi-value">{stats.activeBatches}</div>
            <div className="crm-kpi-sub">Fleet & captains assigned</div>
          </div>
        </div>

        <div className="crm-kpi-card">
          <div className="crm-kpi-icon blue">
            <i className="bi bi-people-fill" />
          </div>
          <div className="crm-kpi-info">
            <div className="crm-kpi-label">Scheduled Travelers</div>
            <div className="crm-kpi-value">{stats.totalPax}</div>
            <div className="crm-kpi-sub">Across upcoming departures</div>
          </div>
        </div>

        <div className="crm-kpi-card">
          <div className="crm-kpi-icon amber">
            <i className="bi bi-file-earmark-check" />
          </div>
          <div className="crm-kpi-info">
            <div className="crm-kpi-label">Pending Vouchers</div>
            <div className="crm-kpi-value">{stats.pendingVouchers}</div>
            <div className="crm-kpi-sub">Awaiting hotel/fleet sign-off</div>
          </div>
        </div>

        <div className="crm-kpi-card">
          <div className="crm-kpi-icon rose">
            <i className="bi bi-arrow-counterclockwise" />
          </div>
          <div className="crm-kpi-info">
            <div className="crm-kpi-label">Pending Refunds</div>
            <div className="crm-kpi-value">{formatINR(stats.pendingRefundAmt)}</div>
            <div className="crm-kpi-sub">Queued in finance ledger</div>
          </div>
        </div>
      </div>

      {/* DASHBOARD SUBVIEW */}
      {activeView === "dashboard" && (
        <div className="crm-grid-2">
          <div className="crm-card">
            <div className="crm-card-header">
              <h2 className="crm-card-title">
                <i className="bi bi-bus-front-fill text-primary" />
                Upcoming Trip Batches
              </h2>
            </div>
            <div className="crm-card-body">
              {INITIAL_TRIPS.map((t) => {
                const pct = Math.round((t.bookedSeats / t.totalSeats) * 100);
                return (
                  <div key={t.code} style={{ marginBottom: "1.15rem", paddingBottom: "1rem", borderBottom: "1px solid #f1f5f9" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.3rem" }}>
                      <strong>{t.title}</strong>
                      <span className={`crm-badge ${badgeClass(t.status)}`}>{t.status}</span>
                    </div>
                    <div className="crm-muted" style={{ marginBottom: "0.5rem" }}>
                      {t.code} · {t.dates} · Captain: {t.captain}
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", marginBottom: "0.3rem" }}>
                      <span>Seat Occupancy</span>
                      <strong>{t.bookedSeats} / {t.totalSeats} ({pct}%)</strong>
                    </div>
                    <div className="crm-progress-track">
                      <div className="crm-progress-fill blue" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="crm-card">
            <div className="crm-card-header">
              <h2 className="crm-card-title">
                <i className="bi bi-exclamation-circle-fill text-warning" />
                Actionable Ops Checklist
              </h2>
            </div>
            <div className="crm-card-body">
              {opsBookings.map((b) => (
                <div
                  key={b.id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "0.7rem 0.85rem",
                    background: "#f8fafc",
                    borderRadius: "10px",
                    marginBottom: "0.6rem",
                  }}
                >
                  <div>
                    <strong style={{ fontSize: "0.86rem" }}>{b.customer}</strong>
                    <div className="crm-muted">{b.trip} · {b.departureDate}</div>
                  </div>
                  {b.voucherStatus === "Issued" ? (
                    <span className="crm-badge confirmed">Issued</span>
                  ) : (
                    <button
                      type="button"
                      className="crm-btn-outline"
                      onClick={() => handleIssueVoucher(b.id)}
                    >
                      Issue Voucher
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CONFIRMED BOOKINGS SUBVIEW */}
      {activeView === "bookings" && (
        <div className="crm-card">
          <div className="crm-card-header">
            <h2 className="crm-card-title">Operations Booking Readiness</h2>
          </div>
          <div className="crm-table-wrap">
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Booking Ref</th>
                  <th>Traveler / Group</th>
                  <th>Trip & Date</th>
                  <th>Hotel</th>
                  <th>Transport</th>
                  <th>Voucher</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {opsBookings.map((b) => (
                  <tr key={b.id}>
                    <td><strong>{b.bookingRef}</strong></td>
                    <td>{b.customer}</td>
                    <td>
                      <div>{b.trip}</div>
                      <div className="crm-muted">{b.departureDate}</div>
                    </td>
                    <td><span className={`crm-badge ${badgeClass(b.hotelStatus)}`}>{b.hotelStatus}</span></td>
                    <td><span className={`crm-badge ${badgeClass(b.transportStatus)}`}>{b.transportStatus}</span></td>
                    <td><span className={`crm-badge ${badgeClass(b.voucherStatus)}`}>{b.voucherStatus}</span></td>
                    <td>
                      {b.voucherStatus !== "Issued" ? (
                        <button type="button" className="crm-btn-outline" onClick={() => handleIssueVoucher(b.id)}>
                          Issue Voucher
                        </button>
                      ) : (
                        <span className="crm-muted">Ready</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* STAFF ASSIGNMENTS SUBVIEW */}
      {activeView === "assignments" && (
        <div className="crm-card">
          <div className="crm-card-header">
            <h2 className="crm-card-title">Trip Captains, Drivers & Fleet Roster</h2>
          </div>
          <div className="crm-table-wrap">
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Batch</th>
                  <th>Trip</th>
                  <th>Trip Captain</th>
                  <th>Driver & Vehicle</th>
                  <th>Departure</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {assignments.map((a) => (
                  <tr key={a.id}>
                    <td><strong>{a.batchCode}</strong></td>
                    <td>{a.trip}</td>
                    <td><strong>{a.captain}</strong></td>
                    <td>
                      <div>{a.driver}</div>
                      <div className="crm-muted">{a.vehicle}</div>
                    </td>
                    <td>{a.departureDate}</td>
                    <td><span className={`crm-badge ${badgeClass(a.status)}`}>{a.status}</span></td>
                    <td>
                      {a.status !== "Confirmed" ? (
                        <button type="button" className="crm-btn-outline" onClick={() => handleConfirmAssignment(a.id)}>
                          Confirm Roster
                        </button>
                      ) : (
                        <span className="crm-muted">Locked</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TRIP BATCHES & FLEET SUBVIEW */}
      {activeView === "trips" && (
        <div className="crm-grid-cards">
          {INITIAL_TRIPS.map((t) => {
            const pct = Math.round((t.bookedSeats / t.totalSeats) * 100);
            return (
              <div key={t.code} className="crm-item-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem" }}>
                  <div>
                    <h5 style={{ margin: 0, fontWeight: 700, color: "#0f172a" }}>{t.title}</h5>
                    <div className="crm-muted">{t.code} · {t.dates}</div>
                  </div>
                  <span className={`crm-badge ${badgeClass(t.status)}`}>{t.status}</span>
                </div>
                <div style={{ fontSize: "0.84rem", color: "#334155", display: "flex", flexDirection: "column", gap: "0.35rem", marginBottom: "0.85rem" }}>
                  <div><i className="bi bi-geo-alt me-2 text-muted" />Boarding: {t.boarding}</div>
                  <div><i className="bi bi-bus-front me-2 text-muted" />Fleet: {t.vehicle}</div>
                  <div><i className="bi bi-person-badge me-2 text-muted" />Captain: {t.captain}</div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", marginBottom: "0.3rem" }}>
                  <span className="crm-muted">Capacity</span>
                  <strong>{t.bookedSeats} / {t.totalSeats} seats ({pct}%)</strong>
                </div>
                <div className="crm-progress-track">
                  <div className="crm-progress-fill emerald" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PASSENGER MANIFEST SUBVIEW */}
      {activeView === "passengers" && (
        <div className="crm-card">
          <div className="crm-card-header">
            <h2 className="crm-card-title">Passenger Boarding Manifest</h2>
            <div className="crm-toolbar">
              <div className="crm-search-input">
                <i className="bi bi-search" />
                <input
                  type="text"
                  placeholder="Search passenger, batch, seat..."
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
                  <th>Passenger</th>
                  <th>Batch</th>
                  <th>Seat</th>
                  <th>ID Proof</th>
                  <th>Meal Pref</th>
                  <th>Boarding</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredPassengers.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <strong>{p.name}</strong>
                      <div className="crm-muted">{p.phone}</div>
                    </td>
                    <td>{p.batch}</td>
                    <td><strong>{p.seat}</strong></td>
                    <td>
                      <span className={`crm-badge ${p.idProof.includes("Verified") ? "confirmed" : "warm"}`}>
                        {p.idProof}
                      </span>
                    </td>
                    <td>{p.meal}</td>
                    <td>
                      <span className={`crm-badge ${p.boarded ? "confirmed" : "neutral"}`}>
                        {p.boarded ? "Boarded" : "Not Boarded"}
                      </span>
                    </td>
                    <td>
                      <button type="button" className="crm-btn-outline" onClick={() => handleToggleBoarded(p.id)}>
                        {p.boarded ? "Undo" : "Check In"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DAY-WISE ITINERARY SUBVIEW */}
      {activeView === "itinerary" && (
        <div className="crm-card">
          <div className="crm-card-header">
            <h2 className="crm-card-title">Day-wise Operational Schedule</h2>
            <select
              className="crm-select"
              value={selectedBatch}
              onChange={(e) => setSelectedBatch(e.target.value)}
            >
              <option value="BATCH-KSH-0418">BATCH-KSH-0418 — Kashmir Tulip & Gulmarg 6D</option>
              <option value="BATCH-SPI-0524">BATCH-SPI-0524 — Spiti Valley Winter Expedition</option>
            </select>
          </div>
          <div className="crm-card-body">
            <div className="crm-timeline">
              {(ITINERARIES[selectedBatch] || []).map((item) => (
                <div key={item.day} className="crm-timeline-item">
                  <div className="crm-timeline-day">
                    <span>Schedule</span>
                    {item.day}
                  </div>
                  <div style={{ flex: 1 }}>
                    <h6 style={{ margin: "0 0 0.35rem 0", fontWeight: 700, color: "#0f172a" }}>{item.title}</h6>
                    <div style={{ fontSize: "0.84rem", color: "#334155", marginBottom: "0.35rem" }}>
                      <strong>Stay:</strong> {item.stay} &nbsp;|&nbsp; <strong>Meals:</strong> {item.meals}
                    </div>
                    <div className="crm-muted">{item.notes}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* CANCELLATIONS SUBVIEW */}
      {activeView === "cancellations" && (
        <div className="crm-card">
          <div className="crm-card-header">
            <h2 className="crm-card-title">Booking Cancellation Requests</h2>
          </div>
          <div className="crm-table-wrap">
            <table className="crm-table">
              <thead>
                <tr>
                  <th>ID / Ref</th>
                  <th>Customer & Trip</th>
                  <th>Paid</th>
                  <th>Deduction</th>
                  <th>Refundable</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {cancellations.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <strong>{c.id}</strong>
                      <div className="crm-muted">{c.bookingRef}</div>
                    </td>
                    <td>
                      <strong>{c.customer}</strong>
                      <div className="crm-muted">{c.trip}</div>
                    </td>
                    <td>{formatINR(c.amountPaid)}</td>
                    <td className="text-danger">-{formatINR(c.cancellationFee)}</td>
                    <td><strong>{formatINR(c.refundable)}</strong></td>
                    <td>{c.reason}</td>
                    <td><span className={`crm-badge ${badgeClass(c.status)}`}>{c.status}</span></td>
                    <td>
                      {c.status === "Pending" ? (
                        <button type="button" className="crm-btn-outline" onClick={() => handleApproveCancellation(c.id)}>
                          Approve
                        </button>
                      ) : (
                        <span className="crm-muted">Approved</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REFUNDS LEDGER SUBVIEW */}
      {activeView === "refunds" && (
        <div className="crm-card">
          <div className="crm-card-header">
            <h2 className="crm-card-title">Customer & Agent Refunds Ledger</h2>
          </div>
          <div className="crm-table-wrap">
            <table className="crm-table">
              <thead>
                <tr>
                  <th>Refund ID</th>
                  <th>Booking Ref</th>
                  <th>Customer</th>
                  <th>Refund Amount</th>
                  <th>Mode & UTR</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {refunds.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.id}</strong></td>
                    <td>{r.bookingRef}</td>
                    <td>
                      <strong>{r.customer}</strong>
                      <div className="crm-muted">Requested {r.requestedOn}</div>
                    </td>
                    <td><strong>{formatINR(r.amount)}</strong></td>
                    <td>
                      <div>{r.mode}</div>
                      <div className="crm-muted">{r.utr}</div>
                    </td>
                    <td><span className={`crm-badge ${badgeClass(r.status)}`}>{r.status}</span></td>
                    <td>
                      {r.status === "Pending" ? (
                        <button type="button" className="crm-btn-outline" onClick={() => handleProcessRefund(r.id)}>
                          Process Refund
                        </button>
                      ) : (
                        <span className="crm-muted">Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VENDORS & PARTNERS SUBVIEW */}
      {activeView === "vendors" && (
        <div className="crm-grid-cards">
          {INITIAL_VENDORS.map((v) => (
            <div key={v.id} className="crm-item-card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem" }}>
                <div>
                  <h5 style={{ margin: 0, fontWeight: 700, color: "#0f172a" }}>{v.name}</h5>
                  <div className="crm-muted">{v.category} · {v.location}</div>
                </div>
                <span className={`crm-badge ${badgeClass(v.paymentStatus)}`}>{v.paymentStatus}</span>
              </div>
              <div style={{ fontSize: "0.84rem", color: "#334155", display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                <div><i className="bi bi-person-lines-fill me-2 text-muted" />{v.contact}</div>
                <div><i className="bi bi-star-fill me-2 text-warning" />Partner Rating: <strong>{v.rating}</strong></div>
              </div>
            </div>
          ))}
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

export default OperationsView;
