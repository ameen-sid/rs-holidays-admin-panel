import { useState, useMemo, useRef, useEffect } from "react";
import {
  initialBookings,
  bookingStatusOptions,
  paymentStatusOptions,
  formatINR,
} from "../data/bookingsData";
import { coordinatorPresets } from "../data/tripsData";
import { initialPackages } from "../data/packagesData";
import "../styles/Bookings.css";

export function BookingsView({ currentView, setCurrentView, searchQuery: globalSearch = "" }) {
  // Master Bookings state
  const [bookings, setBookings] = useState(initialBookings);

  // Filters & Search
  const [localSearch, setLocalSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [packageFilter, setPackageFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Modals & Active Selections
  const [viewingBooking, setViewingBooking] = useState(null);
  const [activeModalTab, setActiveModalTab] = useState("overview"); // overview, payment, coordinator, notes, invoice, voucher
  const [activeMenuId, setActiveMenuId] = useState(null);
  
  // Specific action modals
  const [statusChangeBooking, setStatusChangeBooking] = useState(null);
  const [selectedNewStatus, setSelectedNewStatus] = useState("Confirmed");

  const [paymentModalBooking, setPaymentModalBooking] = useState(null);
  const [paymentFormData, setPaymentFormData] = useState({
    amount: "",
    mode: "UPI (Google Pay)",
    transactionRef: "",
    note: "Payment received",
  });

  const [coordinatorModalBooking, setCoordinatorModalBooking] = useState(null);
  const [selectedCoordinator, setSelectedCoordinator] = useState(null);

  const [notesModalBooking, setNotesModalBooking] = useState(null);
  const [newNoteText, setNewNoteText] = useState("");

  const [invoiceModalBooking, setInvoiceModalBooking] = useState(null);
  const [voucherModalBooking, setVoucherModalBooking] = useState(null);
  const [cancelModalBooking, setCancelModalBooking] = useState(null);
  const [cancelReason, setCancelReason] = useState("Customer requested cancellation");

  // Create New Booking Modal
  const [showCreateModal, setShowCreateModal] = useState(currentView === "add-booking");
  const [newBookingData, setNewBookingData] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    city: "New Delhi",
    packageId: initialPackages[0]?.id || "pkg-3",
    travelDate: "2026-10-25",
    travellers: 2,
    amount: 39998,
    paymentStatus: "Paid",
    amountPaid: 39998,
    paymentMode: "UPI (Google Pay)",
    coordinatorName: "Rohit Sharma",
    internalNote: "Created by Admin via phone booking",
  });

  // Toast feedback
  const [toastMessage, setToastMessage] = useState("");
  const [showToast, setShowToast] = useState(false);

  const menuDropdownRef = useRef(null);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Close 3-dots menu on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (menuDropdownRef.current && !menuDropdownRef.current.contains(e.target)) {
        setActiveMenuId(null);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const isModalOrViewCreate = showCreateModal || currentView === "add-booking";

  // Lock background page scroll when any modal is active
  useEffect(() => {
    const isAnyModalActive = Boolean(
      isModalOrViewCreate ||
      viewingBooking ||
      statusChangeBooking ||
      paymentModalBooking ||
      coordinatorModalBooking ||
      notesModalBooking ||
      invoiceModalBooking ||
      voucherModalBooking ||
      cancelModalBooking
    );
    if (isAnyModalActive) {
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
  }, [
    isModalOrViewCreate,
    viewingBooking,
    statusChangeBooking,
    paymentModalBooking,
    coordinatorModalBooking,
    notesModalBooking,
    invoiceModalBooking,
    voucherModalBooking,
    cancelModalBooking,
  ]);

  // Combined search term
  const effectiveSearch = (globalSearch || localSearch).trim().toLowerCase();

  // Filtered Bookings
  const filteredBookings = useMemo(() => {
    return bookings.filter((item) => {
      // Status Filter
      if (statusFilter !== "All" && item.status.toLowerCase() !== statusFilter.toLowerCase()) {
        return false;
      }
      // Payment Filter
      if (paymentFilter !== "All" && item.paymentStatus.toLowerCase() !== paymentFilter.toLowerCase()) {
        return false;
      }
      // Package Filter
      if (packageFilter !== "All" && item.package.id !== packageFilter && item.package.name !== packageFilter) {
        return false;
      }
      // Search term
      if (effectiveSearch) {
        const idMatch = item.bookingId.toLowerCase().includes(effectiveSearch);
        const custMatch = (item.customer.name + " " + (item.customer.fullName || "")).toLowerCase().includes(effectiveSearch);
        const pkgMatch = (item.package.name + " " + item.package.destination).toLowerCase().includes(effectiveSearch);
        const phoneMatch = item.customer.phone.toLowerCase().includes(effectiveSearch);
        const emailMatch = item.customer.email.toLowerCase().includes(effectiveSearch);
        return idMatch || custMatch || pkgMatch || phoneMatch || emailMatch;
      }
      return true;
    });
  }, [bookings, statusFilter, paymentFilter, packageFilter, effectiveSearch]);

  // Pagination
  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage) || 1;
  const paginatedBookings = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredBookings.slice(start, start + itemsPerPage);
  }, [filteredBookings, currentPage, itemsPerPage]);

  // Status Tab Counts
  const statusCounts = useMemo(() => {
    const counts = { All: bookings.length };
    bookingStatusOptions.forEach((opt) => {
      if (opt !== "All") {
        counts[opt] = bookings.filter((b) => b.status.toLowerCase() === opt.toLowerCase()).length;
      }
    });
    return counts;
  }, [bookings]);

  // KPI Calculations
  const kpiStats = useMemo(() => {
    const total = bookings.length;
    const confirmed = bookings.filter((b) => b.status === "Confirmed").length;
    const totalRevenue = bookings.reduce((acc, curr) => acc + (curr.amountPaid || 0), 0);
    const pendingBalance = bookings.reduce((acc, curr) => acc + (curr.amountBalance || 0), 0);
    return { total, confirmed, totalRevenue, pendingBalance };
  }, [bookings]);

  // ==========================================
  // ADMIN ACTION HANDLERS
  // ==========================================

  // 1. Confirm Booking
  const handleConfirmBooking = (bookingId) => {
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === bookingId || b.bookingId === bookingId) {
          return {
            ...b,
            status: "Confirmed",
            internalNotes: [
              ...b.internalNotes,
              {
                id: `note-${Date.now()}`,
                author: "Admin Action",
                text: "Booking marked as Confirmed.",
                timestamp: new Date().toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              },
            ],
          };
        }
        return b;
      })
    );
    setActiveMenuId(null);
    triggerToast(`Booking ${bookingId} confirmed successfully!`);
  };

  // 2. Cancel Booking
  const handleCancelBookingConfirm = () => {
    if (!cancelModalBooking) return;
    const targetId = cancelModalBooking.id;
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === targetId) {
          return {
            ...b,
            status: "Cancelled",
            internalNotes: [
              ...b.internalNotes,
              {
                id: `note-${Date.now()}`,
                author: "Admin Action",
                text: `Booking Cancelled. Reason: ${cancelReason}`,
                timestamp: new Date().toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              },
            ],
          };
        }
        return b;
      })
    );
    setCancelModalBooking(null);
    setActiveMenuId(null);
    triggerToast(`Booking ${cancelModalBooking.bookingId} cancelled.`);
  };

  // 3. Change Status
  const handleStatusChangeSubmit = (e) => {
    e.preventDefault();
    if (!statusChangeBooking) return;
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === statusChangeBooking.id) {
          return {
            ...b,
            status: selectedNewStatus,
            internalNotes: [
              ...b.internalNotes,
              {
                id: `note-${Date.now()}`,
                author: "Admin Action",
                text: `Status changed from ${b.status} to ${selectedNewStatus}.`,
                timestamp: new Date().toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              },
            ],
          };
        }
        return b;
      })
    );
    setStatusChangeBooking(null);
    triggerToast(`Booking status updated to ${selectedNewStatus}`);
  };

  // 4. Record Payment
  const handleRecordPaymentSubmit = (e) => {
    e.preventDefault();
    if (!paymentModalBooking) return;
    const payAmt = Number(paymentFormData.amount);
    if (isNaN(payAmt) || payAmt <= 0) {
      alert("Please enter a valid payment amount greater than 0");
      return;
    }

    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === paymentModalBooking.id) {
          const newPaid = (b.amountPaid || 0) + payAmt;
          const newBalance = Math.max(0, b.amount - newPaid);
          const newPaymentStatus = newBalance <= 0 ? "Paid" : "Partial";

          const newTx = {
            id: `tx-${Date.now()}`,
            amount: payAmt,
            mode: paymentFormData.mode,
            transactionRef: paymentFormData.transactionRef || `TXN/${Date.now().toString().slice(-6)}`,
            date: new Date().toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }),
            note: paymentFormData.note,
            status: "Success",
          };

          return {
            ...b,
            amountPaid: newPaid,
            amountBalance: newBalance,
            paymentStatus: newPaymentStatus,
            paymentDetails: [...b.paymentDetails, newTx],
            internalNotes: [
              ...b.internalNotes,
              {
                id: `note-${Date.now()}`,
                author: "Accounts",
                text: `Payment of ${formatINR(payAmt)} recorded via ${paymentFormData.mode}. Ref: ${newTx.transactionRef}`,
                timestamp: newTx.date,
              },
            ],
          };
        }
        return b;
      })
    );

    setPaymentModalBooking(null);
    triggerToast(`Payment of ${formatINR(payAmt)} recorded successfully!`);
  };

  // 5. Assign Trip Coordinator
  const handleAssignCoordinatorSubmit = (coord) => {
    if (!coordinatorModalBooking) return;
    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === coordinatorModalBooking.id) {
          return {
            ...b,
            tripCoordinator: {
              name: coord.name,
              phone: coord.phone,
              email: coord.email,
            },
            internalNotes: [
              ...b.internalNotes,
              {
                id: `note-${Date.now()}`,
                author: "Admin Action",
                text: `Trip Coordinator assigned: ${coord.name} (${coord.phone})`,
                timestamp: new Date().toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              },
            ],
          };
        }
        return b;
      })
    );
    setCoordinatorModalBooking(null);
    triggerToast(`Assigned ${coord.name} as Trip Coordinator!`);
  };

  // 6. Add Internal Note
  const handleAddInternalNote = (targetBookingId) => {
    if (!newNoteText.trim()) return;

    setBookings((prev) =>
      prev.map((b) => {
        if (b.id === targetBookingId || b.bookingId === targetBookingId) {
          const newNote = {
            id: `note-${Date.now()}`,
            author: "Admin Note",
            text: newNoteText.trim(),
            timestamp: new Date().toLocaleDateString("en-GB", {
              day: "2-digit",
              month: "short",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }),
          };
          const updated = {
            ...b,
            internalNotes: [...b.internalNotes, newNote],
          };
          if (viewingBooking && viewingBooking.id === b.id) {
            setViewingBooking(updated);
          }
          return updated;
        }
        return b;
      })
    );

    setNewNoteText("");
    if (notesModalBooking) {
      setNotesModalBooking(null);
    }
    triggerToast("Internal note added successfully!");
  };

  // 7. Create New Manual Booking
  const handleCreateNewBooking = (e) => {
    e.preventDefault();
    if (!newBookingData.customerName || !newBookingData.customerPhone) {
      alert("Please provide customer name and phone number");
      return;
    }

    const nextIdNum = 1032 + bookings.length;
    const newBookingId = `RSH${nextIdNum}`;
    const selectedPkg = initialPackages.find((p) => p.id === newBookingData.packageId) || initialPackages[0];

    const totalAmt = Number(newBookingData.amount) || 39998;
    const paidAmt = Number(newBookingData.amountPaid) || totalAmt;
    const balanceAmt = Math.max(0, totalAmt - paidAmt);
    const payStatus = balanceAmt === 0 ? "Paid" : paidAmt > 0 ? "Partial" : "Pending";

    const coordPreset = coordinatorPresets.find((c) => c.name === newBookingData.coordinatorName) || coordinatorPresets[0];

    // Format Travel Date into e.g. "25 Oct"
    const d = new Date(newBookingData.travelDate);
    const travelDateFormatted = !isNaN(d.getTime())
      ? `${d.getDate()} ${d.toLocaleString("en-US", { month: "short" })}`
      : "25 Oct";

    const newBookingItem = {
      id: `booking-${nextIdNum}`,
      bookingId: newBookingId,
      customer: {
        name: newBookingData.customerName.split(" ")[0],
        fullName: newBookingData.customerName,
        email: newBookingData.customerEmail || `${newBookingData.customerName.toLowerCase().replace(/\s+/g, ".")}@example.com`,
        phone: newBookingData.customerPhone,
        city: newBookingData.city || "New Delhi",
        emergencyContact: "Emergency: " + newBookingData.customerPhone,
        avatar: null,
      },
      package: {
        id: selectedPkg.id,
        name: selectedPkg.name.split(" ")[0],
        fullName: selectedPkg.name,
        destination: selectedPkg.destination,
        duration: selectedPkg.duration || "5 Days / 4 Nights",
        batchCode: `${selectedPkg.name.slice(0, 3).toUpperCase()}-26OCT25`,
        pickupLocation: selectedPkg.pickupLocation || "Majnu Ka Tilla, Delhi",
        image: selectedPkg.images?.[0] || "https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=600&q=80",
      },
      travelDate: travelDateFormatted,
      travelDateFull: newBookingData.travelDate,
      returnDate: "2026-10-30",
      travellers: Number(newBookingData.travellers) || 2,
      travellerDetails: [
        {
          name: newBookingData.customerName,
          age: 28,
          gender: "Not specified",
          isLead: true,
          idProof: "Aadhaar / ID Card",
        },
      ],
      amount: totalAmt,
      amountFormatted: formatINR(totalAmt),
      amountPaid: paidAmt,
      amountBalance: balanceAmt,
      paymentStatus: payStatus,
      status: "Confirmed",
      paymentDetails: paidAmt > 0 ? [
        {
          id: `tx-${Date.now()}`,
          amount: paidAmt,
          mode: newBookingData.paymentMode,
          transactionRef: `TXN/${Date.now().toString().slice(-6)}`,
          date: new Date().toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
          note: "Initial payment recorded",
          status: "Success",
        },
      ] : [],
      tripCoordinator: {
        name: coordPreset.name,
        phone: coordPreset.phone,
        email: coordPreset.email,
      },
      invoice: {
        invoiceNumber: `INV-2026-${nextIdNum}`,
        invoiceDate: new Date().toISOString().split("T")[0],
        generated: true,
        gstin: "07AAAAA0000A1Z5",
        basePrice: Math.round(totalAmt / 1.05),
        gstAmount: Math.round(totalAmt - totalAmt / 1.05),
      },
      voucher: {
        voucherNumber: `VCH-${selectedPkg.name.slice(0, 3).toUpperCase()}-${nextIdNum}`,
        generated: true,
        issuedDate: new Date().toISOString().split("T")[0],
        qrCode: `RSH-VCH-${nextIdNum}-VALID`,
      },
      internalNotes: [
        {
          id: `note-${Date.now()}`,
          author: "Admin Entry",
          text: newBookingData.internalNote || "Manual booking entered by Admin.",
          timestamp: new Date().toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ],
      createdAt: new Date().toISOString(),
    };

    setBookings([newBookingItem, ...bookings]);
    setShowCreateModal(false);
    if (setCurrentView) setCurrentView("all-bookings");
    triggerToast(`Booking ${newBookingId} created successfully!`);
  };

  // Copy Booking ID
  const handleCopyBookingId = (e, id) => {
    e.stopPropagation();
    navigator.clipboard.writeText(id);
    triggerToast(`Copied ${id} to clipboard!`);
  };

  // Print function
  const handlePrint = () => {
    window.print();
  };

  // Export CSV
  const handleExportCSV = () => {
    const headers = ["Booking ID", "Customer", "Phone", "Package", "Travel Date", "Travellers", "Amount", "Paid", "Balance", "Payment Status", "Booking Status"];
    const rows = filteredBookings.map((b) => [
      b.bookingId,
      b.customer.fullName || b.customer.name,
      b.customer.phone,
      b.package.name,
      b.travelDate,
      b.travellers,
      b.amount,
      b.amountPaid,
      b.amountBalance,
      b.paymentStatus,
      b.status,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `RS_Holidays_Bookings_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    triggerToast("Bookings CSV exported successfully!");
  };

  return (
    <div className="bookings-page-container">
      {/* 1. Page Header */}
      <div className="bookings-header-row">
        <div className="bookings-header-left">
          <h1 className="bookings-header-title">
            Bookings
            <span className="title-badge">{bookings.length} Total</span>
          </h1>
          <p className="bookings-header-subtitle">
            Manage customer trip reservations, track payment balances, dispatch travel vouchers, and assign coordinators.
          </p>
        </div>

        <div className="bookings-header-actions">
          <button
            type="button"
            className="btn-secondary-white"
            onClick={handleExportCSV}
            title="Export filtered bookings to CSV spreadsheet"
          >
            <i className="bi bi-file-earmark-spreadsheet" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            className="btn-primary-red"
            onClick={() => setShowCreateModal(true)}
          >
            <i className="bi bi-plus-lg" />
            <span>New Booking</span>
          </button>
        </div>
      </div>

      {/* 2. KPI Overview Stat Cards */}
      <div className="bookings-stats-grid">
        <div className="booking-stat-card">
          <div className="booking-stat-icon-box icon-box-blue">
            <i className="bi bi-ticket-perforated-fill" />
          </div>
          <div className="booking-stat-content">
            <span className="booking-stat-label">Total Bookings</span>
            <span className="booking-stat-value">{kpiStats.total}</span>
            <span className="booking-stat-meta">Active reservation registry</span>
          </div>
        </div>

        <div className="booking-stat-card">
          <div className="booking-stat-icon-box icon-box-green">
            <i className="bi bi-patch-check-fill" />
          </div>
          <div className="booking-stat-content">
            <span className="booking-stat-label">Confirmed Trips</span>
            <span className="booking-stat-value">{kpiStats.confirmed}</span>
            <span className="booking-stat-meta">Ready for departure</span>
          </div>
        </div>

        <div className="booking-stat-card">
          <div className="booking-stat-icon-box icon-box-rose">
            <i className="bi bi-currency-rupee" />
          </div>
          <div className="booking-stat-content">
            <span className="booking-stat-label">Collected Revenue</span>
            <span className="booking-stat-value">{formatINR(kpiStats.totalRevenue)}</span>
            <span className="booking-stat-meta">Total gross receipts</span>
          </div>
        </div>

        <div className="booking-stat-card">
          <div className="booking-stat-icon-box icon-box-amber">
            <i className="bi bi-hourglass-split" />
          </div>
          <div className="booking-stat-content">
            <span className="booking-stat-label">Pending Payments</span>
            <span className="booking-stat-value">{formatINR(kpiStats.pendingBalance)}</span>
            <span className="booking-stat-meta">Awaiting settlement</span>
          </div>
        </div>
      </div>

      {/* 3. Filter & Toolbar Bar */}
      <div className="bookings-toolbar-wrapper">
        <div className="bookings-toolbar-top">
          {/* Status Tabs */}
          <div className="bookings-status-tabs">
            {bookingStatusOptions.map((status) => (
              <button
                key={status}
                type="button"
                className={`booking-tab-btn ${statusFilter === status ? "active" : ""}`}
                onClick={() => {
                  setStatusFilter(status);
                  setCurrentPage(1);
                }}
              >
                <span>{status}</span>
                <span className="booking-tab-badge">{statusCounts[status] || 0}</span>
              </button>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: "0.785rem", color: "#64748b", fontWeight: 600 }}>
              Showing {filteredBookings.length} of {bookings.length} Bookings
            </span>
          </div>
        </div>

        <div className="bookings-toolbar-bottom">
          {/* Live Search */}
          <div className="bookings-search-box">
            <i className="bi bi-search bookings-search-icon" />
            <input
              type="text"
              className="bookings-search-input"
              placeholder="Search by Booking ID (e.g. RSH1025), Customer, Package, Phone..."
              value={localSearch}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                setCurrentPage(1);
              }}
            />
            {localSearch && (
              <button
                type="button"
                onClick={() => setLocalSearch("")}
                style={{
                  position: "absolute",
                  right: "10px",
                  background: "none",
                  border: "none",
                  color: "#94a3b8",
                  cursor: "pointer",
                }}
              >
                <i className="bi bi-x-circle-fill" />
              </button>
            )}
          </div>

          {/* Payment Status Filter */}
          <select
            className="bookings-filter-select"
            value={paymentFilter}
            onChange={(e) => {
              setPaymentFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            {paymentStatusOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt === "All" ? "Payment: All" : `Payment: ${opt}`}
              </option>
            ))}
          </select>

          {/* Package Filter */}
          <select
            className="bookings-filter-select"
            value={packageFilter}
            onChange={(e) => {
              setPackageFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All">All Packages</option>
            {initialPackages.map((pkg) => (
              <option key={pkg.id} value={pkg.name.split(" ")[0]}>
                {pkg.name}
              </option>
            ))}
          </select>

          {/* Reset Filters Button */}
          {(statusFilter !== "All" || paymentFilter !== "All" || packageFilter !== "All" || localSearch) && (
            <button
              type="button"
              className="btn-secondary-white"
              style={{ padding: "0.55rem 0.85rem", fontSize: "0.8rem" }}
              onClick={() => {
                setStatusFilter("All");
                setPaymentFilter("All");
                setPackageFilter("All");
                setLocalSearch("");
                setCurrentPage(1);
              }}
            >
              <i className="bi bi-arrow-counterclockwise" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* 4. Bookings Table */}
      <div className="bookings-table-card">
        <div className="bookings-table-wrapper">
          <table className="bookings-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Customer</th>
                <th>Package</th>
                <th>Travel Date</th>
                <th>Travellers</th>
                <th>Amount</th>
                <th>Payment</th>
                <th>Status</th>
                <th style={{ textAlign: "right", paddingRight: "1.25rem" }}>Admin Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedBookings.length > 0 ? (
                paginatedBookings.map((b) => (
                  <tr key={b.id}>
                    {/* 1. Booking ID */}
                    <td>
                      <span className="booking-id-tag">
                        {b.bookingId}
                        <button
                          type="button"
                          className="copy-id-btn"
                          title="Copy Booking ID"
                          onClick={(e) => handleCopyBookingId(e, b.bookingId)}
                        >
                          <i className="bi bi-copy" />
                        </button>
                      </span>
                    </td>

                    {/* 2. Customer */}
                    <td>
                      <div className="booking-customer-cell">
                        {b.customer.avatar ? (
                          <img
                            src={b.customer.avatar}
                            alt={b.customer.name}
                            className="customer-avatar-img"
                          />
                        ) : (
                          <div className="customer-avatar-fallback">
                            {b.customer.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="customer-info-box">
                          <span className="customer-name-text">
                            {b.customer.name}
                          </span>
                          <span className="customer-sub-text">
                            <i className="bi bi-telephone-fill" style={{ fontSize: "0.68rem" }} />
                            {b.customer.phone}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* 3. Package */}
                    <td>
                      <div className="booking-package-cell">
                        <img
                          src={b.package.image}
                          alt={b.package.name}
                          className="package-mini-thumb"
                        />
                        <div className="package-info-box">
                          <span className="package-name-text">{b.package.name}</span>
                          <span className="package-sub-text">
                            <i className="bi bi-geo-alt-fill" style={{ fontSize: "0.68rem", color: "#e11d48" }} />
                            {b.package.destination}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* 4. Travel Date */}
                    <td>
                      <div className="booking-date-cell">
                        <span className="date-main-text">
                          <i className="bi bi-calendar-event" style={{ color: "#e11d48", fontSize: "0.75rem" }} />
                          {b.travelDate}
                        </span>
                        <span className="date-sub-text">{b.package.duration}</span>
                      </div>
                    </td>

                    {/* 5. Travellers */}
                    <td>
                      <span className="booking-travellers-cell" title={`${b.travellers} Passenger(s)`}>
                        <i className="bi bi-people-fill" style={{ color: "#64748b" }} />
                        {b.travellers}
                      </span>
                    </td>

                    {/* 6. Amount */}
                    <td>
                      <div className="booking-amount-cell">
                        <span className="amount-main-text">
                          {b.amountFormatted || formatINR(b.amount)}
                        </span>
                        {b.amountBalance > 0 ? (
                          <span className="amount-balance-text">
                            Due: {formatINR(b.amountBalance)}
                          </span>
                        ) : (
                          <span style={{ fontSize: "0.72rem", color: "#10b981", fontWeight: 600 }}>
                            Cleared
                          </span>
                        )}
                      </div>
                    </td>

                    {/* 7. Payment */}
                    <td>
                      <span className={`payment-badge ${b.paymentStatus.toLowerCase()}`}>
                        <span className="badge-dot" />
                        {b.paymentStatus}
                      </span>
                    </td>

                    {/* 8. Status */}
                    <td>
                      <span
                        className={`booking-status-badge ${b.status.toLowerCase().replace(/\s+/g, "-")}`}
                      >
                        <span className="badge-dot" />
                        {b.status}
                      </span>
                    </td>

                    {/* 9. Actions Column */}
                    <td>
                      <div className="booking-actions-cell" style={{ justifyContent: "flex-end" }}>
                        {/* Quick View Button */}
                        <button
                          type="button"
                          className="action-icon-btn view"
                          title="View Full Booking"
                          onClick={() => {
                            setViewingBooking(b);
                            setActiveModalTab("overview");
                          }}
                        >
                          <i className="bi bi-eye" />
                        </button>

                        {/* Quick Confirm Button */}
                        {b.status !== "Confirmed" && (
                          <button
                            type="button"
                            className="action-icon-btn confirm"
                            title="Confirm Booking"
                            onClick={() => handleConfirmBooking(b.id)}
                          >
                            <i className="bi bi-check-lg" />
                          </button>
                        )}

                        {/* Quick Cancel Button */}
                        {b.status !== "Cancelled" && (
                          <button
                            type="button"
                            className="action-icon-btn cancel"
                            title="Cancel Booking"
                            onClick={() => setCancelModalBooking(b)}
                          >
                            <i className="bi bi-x-lg" />
                          </button>
                        )}

                        {/* 3-dots Menu Button */}
                        <button
                          type="button"
                          className="action-icon-btn"
                          title="More Actions"
                          onClick={() => setActiveMenuId(activeMenuId === b.id ? null : b.id)}
                        >
                          <i className="bi bi-three-dots-vertical" />
                        </button>

                        {/* Dropdown Menu for All Admin Actions */}
                        {activeMenuId === b.id && (
                          <div className="action-dropdown-menu" ref={menuDropdownRef}>
                            <button
                              type="button"
                              className="dropdown-action-item"
                              onClick={() => {
                                setViewingBooking(b);
                                setActiveModalTab("overview");
                                setActiveMenuId(null);
                              }}
                            >
                              <i className="bi bi-eye" />
                              <span>View Booking</span>
                            </button>

                            <button
                              type="button"
                              className="dropdown-action-item"
                              onClick={() => {
                                setStatusChangeBooking(b);
                                setSelectedNewStatus(b.status);
                                setActiveMenuId(null);
                              }}
                            >
                              <i className="bi bi-arrow-repeat" />
                              <span>Change Status</span>
                            </button>

                            <button
                              type="button"
                              className="dropdown-action-item"
                              onClick={() => {
                                setPaymentModalBooking(b);
                                setPaymentFormData({
                                  amount: b.amountBalance > 0 ? b.amountBalance : "",
                                  mode: "UPI (Google Pay)",
                                  transactionRef: "",
                                  note: "Payment recorded by admin",
                                });
                                setActiveMenuId(null);
                              }}
                            >
                              <i className="bi bi-cash-stack" />
                              <span>Record Payment</span>
                            </button>

                            <button
                              type="button"
                              className="dropdown-action-item"
                              onClick={() => {
                                setInvoiceModalBooking(b);
                                setActiveMenuId(null);
                              }}
                            >
                              <i className="bi bi-receipt" />
                              <span>Generate Invoice</span>
                            </button>

                            <button
                              type="button"
                              className="dropdown-action-item"
                              onClick={() => {
                                setVoucherModalBooking(b);
                                setActiveMenuId(null);
                              }}
                            >
                              <i className="bi bi-file-earmark-arrow-down" />
                              <span>Download Voucher</span>
                            </button>

                            <button
                              type="button"
                              className="dropdown-action-item"
                              onClick={() => {
                                setCoordinatorModalBooking(b);
                                setSelectedCoordinator(b.tripCoordinator);
                                setActiveMenuId(null);
                              }}
                            >
                              <i className="bi bi-person-badge" />
                              <span>Assign Coordinator</span>
                            </button>

                            <button
                              type="button"
                              className="dropdown-action-item"
                              onClick={() => {
                                setNotesModalBooking(b);
                                setActiveMenuId(null);
                              }}
                            >
                              <i className="bi bi-chat-left-text" />
                              <span>Add Internal Notes</span>
                            </button>

                            <div className="dropdown-divider" />

                            {b.status !== "Confirmed" && (
                              <button
                                type="button"
                                className="dropdown-action-item"
                                style={{ color: "#059669" }}
                                onClick={() => handleConfirmBooking(b.id)}
                              >
                                <i className="bi bi-check-circle" style={{ color: "#059669" }} />
                                <span>Confirm Booking</span>
                              </button>
                            )}

                            {b.status !== "Cancelled" && (
                              <button
                                type="button"
                                className="dropdown-action-item danger"
                                onClick={() => {
                                  setCancelModalBooking(b);
                                  setActiveMenuId(null);
                                }}
                              >
                                <i className="bi bi-x-circle" />
                                <span>Cancel Booking</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9">
                    <div className="trips-empty-state">
                      <div className="empty-icon-circle">
                        <i className="bi bi-search" />
                      </div>
                      <h3>No Bookings Found</h3>
                      <p>
                        We could not find any bookings matching your current search or filter criteria.
                      </p>
                      <button
                        type="button"
                        className="btn-secondary-white"
                        onClick={() => {
                          setStatusFilter("All");
                          setPaymentFilter("All");
                          setPackageFilter("All");
                          setLocalSearch("");
                        }}
                      >
                        Reset All Filters
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="table-pagination-bar">
          <div>
            Showing <strong>{filteredBookings.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}</strong> to{" "}
            <strong>{Math.min(currentPage * itemsPerPage, filteredBookings.length)}</strong> of{" "}
            <strong>{filteredBookings.length}</strong> bookings
          </div>
          <div className="pagination-controls">
            <button
              type="button"
              className="page-btn"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            >
              <i className="bi bi-chevron-left" /> Prev
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
              <button
                key={num}
                type="button"
                className={`page-btn ${currentPage === num ? "active" : ""}`}
                onClick={() => setCurrentPage(num)}
              >
                {num}
              </button>
            ))}
            <button
              type="button"
              className="page-btn"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            >
              Next <i className="bi bi-chevron-right" />
            </button>
          </div>
        </div>
      </div>

      {/* =========================================================
          MODAL 1: VIEW BOOKING FULL DETAILS
         ========================================================= */}
      {viewingBooking && (
        <div className="booking-modal-overlay" onClick={() => setViewingBooking(null)}>
          <div className="booking-modal-box large" onClick={(e) => e.stopPropagation()}>
            <div className="booking-modal-header">
              <div className="modal-header-title-box">
                <div className="modal-header-icon">
                  <i className="bi bi-ticket-detailed" />
                </div>
                <div>
                  <h3>Booking Details: {viewingBooking.bookingId}</h3>
                  <p>Customer: {viewingBooking.customer.fullName || viewingBooking.customer.name} • {viewingBooking.customer.phone}</p>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-icon-btn"
                onClick={() => setViewingBooking(null)}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <div className="booking-modal-body">
              {/* Hero Summary Card */}
              <div className="booking-detail-hero">
                <img
                  src={viewingBooking.package.image}
                  alt={viewingBooking.package.name}
                  className="hero-pkg-image"
                />
                <div className="hero-main-info">
                  <div className="hero-booking-badge">
                    <span className="booking-id-tag">{viewingBooking.bookingId}</span>
                    <span className={`booking-status-badge ${viewingBooking.status.toLowerCase().replace(/\s+/g, "-")}`}>
                      {viewingBooking.status}
                    </span>
                    <span className={`payment-badge ${viewingBooking.paymentStatus.toLowerCase()}`}>
                      {viewingBooking.paymentStatus}
                    </span>
                  </div>
                  <h3 className="hero-title">{viewingBooking.package.fullName || viewingBooking.package.name}</h3>
                  <p className="hero-subtitle">
                    <span><i className="bi bi-calendar-check" /> Travel: {viewingBooking.travelDate} ({viewingBooking.package.duration})</span>
                    <span><i className="bi bi-people" /> {viewingBooking.travellers} Travellers</span>
                    <span><i className="bi bi-pin-map" /> {viewingBooking.package.destination}</span>
                  </p>
                </div>

                <div className="hero-actions-box">
                  <span style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0f172a" }}>
                    {formatINR(viewingBooking.amount)}
                  </span>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      className="btn-secondary-white btn-xs"
                      onClick={() => setInvoiceModalBooking(viewingBooking)}
                    >
                      <i className="bi bi-receipt" /> Invoice
                    </button>
                    <button
                      type="button"
                      className="btn-primary-red btn-xs"
                      onClick={() => setVoucherModalBooking(viewingBooking)}
                    >
                      <i className="bi bi-ticket-perforated" /> Voucher
                    </button>
                  </div>
                </div>
              </div>

              {/* Modal Tabs */}
              <div className="modal-nav-tabs">
                <button
                  type="button"
                  className={`modal-tab-btn ${activeModalTab === "overview" ? "active" : ""}`}
                  onClick={() => setActiveModalTab("overview")}
                >
                  <i className="bi bi-info-circle" /> Overview & Travellers
                </button>
                <button
                  type="button"
                  className={`modal-tab-btn ${activeModalTab === "payment" ? "active" : ""}`}
                  onClick={() => setActiveModalTab("payment")}
                >
                  <i className="bi bi-credit-card" /> Payment & Billing
                </button>
                <button
                  type="button"
                  className={`modal-tab-btn ${activeModalTab === "coordinator" ? "active" : ""}`}
                  onClick={() => setActiveModalTab("coordinator")}
                >
                  <i className="bi bi-person-badge" /> Trip Coordinator
                </button>
                <button
                  type="button"
                  className={`modal-tab-btn ${activeModalTab === "notes" ? "active" : ""}`}
                  onClick={() => setActiveModalTab("notes")}
                >
                  <i className="bi bi-chat-left-dots" /> Internal Notes ({viewingBooking.internalNotes.length})
                </button>
              </div>

              {/* Tab 1: Overview */}
              {activeModalTab === "overview" && (
                <div>
                  <div className="detail-grid-2">
                    <div className="detail-section-card">
                      <div className="detail-section-header">
                        <h4><i className="bi bi-person-circle" /> Lead Customer Contact</h4>
                      </div>
                      <div className="detail-info-row">
                        <span className="detail-info-label">Full Name</span>
                        <span className="detail-info-val">{viewingBooking.customer.fullName || viewingBooking.customer.name}</span>
                      </div>
                      <div className="detail-info-row">
                        <span className="detail-info-label">Phone</span>
                        <span className="detail-info-val">{viewingBooking.customer.phone}</span>
                      </div>
                      <div className="detail-info-row">
                        <span className="detail-info-label">Email</span>
                        <span className="detail-info-val">{viewingBooking.customer.email}</span>
                      </div>
                      <div className="detail-info-row">
                        <span className="detail-info-label">City</span>
                        <span className="detail-info-val">{viewingBooking.customer.city}</span>
                      </div>
                      <div className="detail-info-row">
                        <span className="detail-info-label">Emergency Contact</span>
                        <span className="detail-info-val">{viewingBooking.customer.emergencyContact}</span>
                      </div>
                    </div>

                    <div className="detail-section-card">
                      <div className="detail-section-header">
                        <h4><i className="bi bi-bus-front" /> Departure & Logistics</h4>
                      </div>
                      <div className="detail-info-row">
                        <span className="detail-info-label">Package Batch</span>
                        <span className="detail-info-val">{viewingBooking.package.batchCode || "Standard Batch"}</span>
                      </div>
                      <div className="detail-info-row">
                        <span className="detail-info-label">Travel Date</span>
                        <span className="detail-info-val">{viewingBooking.travelDate} (Return: {viewingBooking.returnDate || "N/A"})</span>
                      </div>
                      <div className="detail-info-row">
                        <span className="detail-info-label">Boarding / Pickup</span>
                        <span className="detail-info-val">{viewingBooking.package.pickupLocation}</span>
                      </div>
                      <div className="detail-info-row">
                        <span className="detail-info-label">Booking Created</span>
                        <span className="detail-info-val">
                          {new Date(viewingBooking.createdAt).toLocaleString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Travellers Manifest */}
                  <div className="detail-section-card">
                    <div className="detail-section-header">
                      <h4><i className="bi bi-people-fill" /> Passenger Manifest ({viewingBooking.travellers} Travellers)</h4>
                    </div>
                    <table className="travellers-subtable">
                      <thead>
                        <tr>
                          <th>#</th>
                          <th>Passenger Name</th>
                          <th>Age / Gender</th>
                          <th>Role</th>
                          <th>ID Proof Verification</th>
                        </tr>
                      </thead>
                      <tbody>
                        {viewingBooking.travellerDetails?.map((t, idx) => (
                          <tr key={idx}>
                            <td>{idx + 1}</td>
                            <td><strong>{t.name}</strong></td>
                            <td>{t.age} Yrs • {t.gender}</td>
                            <td>
                              {t.isLead ? (
                                <span style={{ color: "#e11d48", fontWeight: 700, fontSize: "0.75rem" }}>
                                  Lead Passenger
                                </span>
                              ) : (
                                "Companion"
                              )}
                            </td>
                            <td>
                              <span style={{ color: "#059669", fontSize: "0.75rem", fontWeight: 600 }}>
                                <i className="bi bi-shield-check" /> {t.idProof || "Government ID"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Tab 2: Payment & Invoicing */}
              {activeModalTab === "payment" && (
                <div>
                  <div className="detail-grid-2">
                    <div className="detail-section-card">
                      <div className="detail-section-header">
                        <h4><i className="bi bi-wallet2" /> Billing Status</h4>
                        <span className={`payment-badge ${viewingBooking.paymentStatus.toLowerCase()}`}>
                          {viewingBooking.paymentStatus}
                        </span>
                      </div>
                      <div className="detail-info-row">
                        <span className="detail-info-label">Total Booking Amount</span>
                        <span className="detail-info-val" style={{ fontSize: "1rem" }}>{formatINR(viewingBooking.amount)}</span>
                      </div>
                      <div className="detail-info-row">
                        <span className="detail-info-label">Amount Paid</span>
                        <span className="detail-info-val" style={{ color: "#059669", fontWeight: 700 }}>
                          {formatINR(viewingBooking.amountPaid)}
                        </span>
                      </div>
                      <div className="detail-info-row">
                        <span className="detail-info-label">Remaining Balance</span>
                        <span className="detail-info-val" style={{ color: viewingBooking.amountBalance > 0 ? "#dc2626" : "#059669", fontWeight: 700 }}>
                          {formatINR(viewingBooking.amountBalance)}
                        </span>
                      </div>
                      <div style={{ marginTop: "1rem", display: "flex", gap: 8 }}>
                        <button
                          type="button"
                          className="btn-primary-red btn-xs"
                          onClick={() => {
                            setPaymentModalBooking(viewingBooking);
                            setPaymentFormData({
                              amount: viewingBooking.amountBalance > 0 ? viewingBooking.amountBalance : "",
                              mode: "UPI (Google Pay)",
                              transactionRef: "",
                              note: "Payment recorded",
                            });
                          }}
                        >
                          <i className="bi bi-plus-circle" /> Record New Payment
                        </button>
                      </div>
                    </div>

                    <div className="detail-section-card">
                      <div className="detail-section-header">
                        <h4><i className="bi bi-receipt" /> Tax Invoice</h4>
                        <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
                          {viewingBooking.invoice?.invoiceNumber || "Pending"}
                        </span>
                      </div>
                      <div className="detail-info-row">
                        <span className="detail-info-label">Invoice Number</span>
                        <span className="detail-info-val">{viewingBooking.invoice?.invoiceNumber}</span>
                      </div>
                      <div className="detail-info-row">
                        <span className="detail-info-label">Invoice Date</span>
                        <span className="detail-info-val">{viewingBooking.invoice?.invoiceDate}</span>
                      </div>
                      <div className="detail-info-row">
                        <span className="detail-info-label">GSTIN</span>
                        <span className="detail-info-val">{viewingBooking.invoice?.gstin}</span>
                      </div>
                      <div style={{ marginTop: "1rem" }}>
                        <button
                          type="button"
                          className="btn-secondary-white btn-xs"
                          onClick={() => setInvoiceModalBooking(viewingBooking)}
                        >
                          <i className="bi bi-printer" /> Preview & Print Invoice
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Payment Transactions Log */}
                  <div className="detail-section-card" style={{ marginTop: "1rem" }}>
                    <div className="detail-section-header">
                      <h4><i className="bi bi-list-check" /> Recorded Payment Transactions</h4>
                    </div>
                    {viewingBooking.paymentDetails?.length > 0 ? (
                      <table className="travellers-subtable">
                        <thead>
                          <tr>
                            <th>Date & Time</th>
                            <th>Amount</th>
                            <th>Payment Mode</th>
                            <th>Reference / UTR</th>
                            <th>Note</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {viewingBooking.paymentDetails.map((tx, idx) => (
                            <tr key={idx}>
                              <td>{tx.date}</td>
                              <td><strong>{formatINR(tx.amount)}</strong></td>
                              <td>{tx.mode}</td>
                              <td><code style={{ fontSize: "0.75rem" }}>{tx.transactionRef}</code></td>
                              <td>{tx.note || "—"}</td>
                              <td>
                                <span style={{ color: tx.amount < 0 ? "#7c3aed" : "#059669", fontWeight: 700 }}>
                                  {tx.status || "Success"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    ) : (
                      <p style={{ fontSize: "0.85rem", color: "#64748b", margin: 0 }}>
                        No payments recorded yet for this booking. Click "Record New Payment" to add a transaction.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Tab 3: Coordinator */}
              {activeModalTab === "coordinator" && (
                <div>
                  <div className="detail-section-card" style={{ marginBottom: "1rem" }}>
                    <div className="detail-section-header">
                      <h4><i className="bi bi-person-badge-fill" /> Assigned Trip Coordinator</h4>
                      <button
                        type="button"
                        className="btn-secondary-white btn-xs"
                        onClick={() => {
                          setCoordinatorModalBooking(viewingBooking);
                          setSelectedCoordinator(viewingBooking.tripCoordinator);
                        }}
                      >
                        <i className="bi bi-arrow-repeat" /> Change Coordinator
                      </button>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "0.5rem 0" }}>
                      <div className="coord-avatar-circle" style={{ width: "54px", height: "54px", fontSize: "1.2rem" }}>
                        {viewingBooking.tripCoordinator?.name?.slice(0, 2).toUpperCase() || "RS"}
                      </div>
                      <div>
                        <h4 style={{ margin: "0 0 4px 0", fontSize: "1.05rem", fontWeight: 800 }}>
                          {viewingBooking.tripCoordinator?.name || "Not Assigned"}
                        </h4>
                        <p style={{ margin: 0, fontSize: "0.85rem", color: "#64748b" }}>
                          <i className="bi bi-telephone-fill" style={{ color: "#e11d48", marginRight: "6px" }} />
                          {viewingBooking.tripCoordinator?.phone} • {viewingBooking.tripCoordinator?.email}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="detail-section-card">
                    <div className="detail-section-header">
                      <h4><i className="bi bi-shield-check" /> Coordinator Responsibilities</h4>
                    </div>
                    <ul style={{ fontSize: "0.825rem", color: "#475569", lineHeight: 1.6, paddingLeft: "1.2rem", margin: 0 }}>
                      <li>Connect with customer 24 hours prior to travel date to confirm reporting time.</li>
                      <li>Verify government photo IDs and hand over physical trip welcome kit.</li>
                      <li>Handle hotel/campsite check-ins, local permits, and high-altitude emergency protocols.</li>
                      <li>Available 24x7 during the travel window for any customer assistance.</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* Tab 4: Internal Notes */}
              {activeModalTab === "notes" && (
                <div className="notes-container">
                  <div className="notes-timeline">
                    {viewingBooking.internalNotes?.map((n) => (
                      <div key={n.id} className="note-bubble">
                        <div className="note-bubble-header">
                          <span className="note-author">{n.author}</span>
                          <span className="note-time">{n.timestamp}</span>
                        </div>
                        <p className="note-text">{n.text}</p>
                      </div>
                    ))}
                  </div>

                  <div className="add-note-box">
                    <input
                      type="text"
                      className="add-note-input"
                      placeholder="Add an internal note for this booking (e.g. customer dietary preferences, luggage alerts)..."
                      value={newNoteText}
                      onChange={(e) => setNewNoteText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleAddInternalNote(viewingBooking.id);
                      }}
                    />
                    <button
                      type="button"
                      className="btn-primary-red"
                      onClick={() => handleAddInternalNote(viewingBooking.id)}
                    >
                      <i className="bi bi-send-fill" /> Post Note
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="booking-modal-footer">
              <button
                type="button"
                className="btn-secondary-white"
                onClick={() => setViewingBooking(null)}
              >
                Close
              </button>

              {viewingBooking.status !== "Confirmed" && (
                <button
                  type="button"
                  className="btn-primary-red"
                  onClick={() => {
                    handleConfirmBooking(viewingBooking.id);
                    setViewingBooking(null);
                  }}
                >
                  <i className="bi bi-check-lg" /> Confirm Booking
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 2: CHANGE STATUS
         ========================================================= */}
      {statusChangeBooking && (
        <div className="booking-modal-overlay" onClick={() => setStatusChangeBooking(null)}>
          <div className="booking-modal-box small" onClick={(e) => e.stopPropagation()}>
            <div className="booking-modal-header">
              <div className="modal-header-title-box">
                <div className="modal-header-icon">
                  <i className="bi bi-arrow-repeat" />
                </div>
                <div>
                  <h3>Change Booking Status</h3>
                  <p>{statusChangeBooking.bookingId} • {statusChangeBooking.customer.name}</p>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-icon-btn"
                onClick={() => setStatusChangeBooking(null)}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <form onSubmit={handleStatusChangeSubmit}>
              <div className="booking-modal-body">
                <div className="form-group-item">
                  <label className="form-label-title">Select New Status</label>
                  <select
                    className="form-input-field"
                    value={selectedNewStatus}
                    onChange={(e) => setSelectedNewStatus(e.target.value)}
                  >
                    <option value="Confirmed">Confirmed</option>
                    <option value="Pending">Pending</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="form-group-item no-mb">
                  <label className="form-label-title">Current Status</label>
                  <span className={`booking-status-badge ${statusChangeBooking.status.toLowerCase().replace(/\s+/g, "-")}`}>
                    {statusChangeBooking.status}
                  </span>
                </div>
              </div>

              <div className="booking-modal-footer">
                <button
                  type="button"
                  className="btn-secondary-white"
                  onClick={() => setStatusChangeBooking(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary-red">
                  Update Status
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 3: RECORD PAYMENT
         ========================================================= */}
      {paymentModalBooking && (
        <div className="booking-modal-overlay" onClick={() => setPaymentModalBooking(null)}>
          <div className="booking-modal-box medium" onClick={(e) => e.stopPropagation()}>
            <div className="booking-modal-header">
              <div className="modal-header-title-box">
                <div className="modal-header-icon">
                  <i className="bi bi-cash-coin" />
                </div>
                <div>
                  <h3>Record Payment</h3>
                  <p>{paymentModalBooking.bookingId} • {paymentModalBooking.customer.fullName || paymentModalBooking.customer.name}</p>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-icon-btn"
                onClick={() => setPaymentModalBooking(null)}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <form onSubmit={handleRecordPaymentSubmit}>
              <div className="booking-modal-body">
                <div style={{ background: "#f8fafc", padding: "1rem", borderRadius: "10px", marginBottom: "1.25rem", border: "1px solid #e2e8f0" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "4px" }}>
                    <span>Total Package Cost:</span>
                    <strong>{formatINR(paymentModalBooking.amount)}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem", marginBottom: "4px" }}>
                    <span>Already Paid:</span>
                    <span style={{ color: "#059669", fontWeight: 700 }}>{formatINR(paymentModalBooking.amountPaid)}</span>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem" }}>
                    <span>Remaining Due:</span>
                    <span style={{ color: "#e11d48", fontWeight: 800 }}>{formatINR(paymentModalBooking.amountBalance)}</span>
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group-item">
                    <label className="form-label-title">
                      Amount to Record (₹) <span className="required-dot">*</span>
                    </label>
                    <input
                      type="number"
                      className="form-input-field"
                      required
                      placeholder="e.g. 15000"
                      value={paymentFormData.amount}
                      onChange={(e) => setPaymentFormData({ ...paymentFormData, amount: e.target.value })}
                    />
                  </div>

                  <div className="form-group-item">
                    <label className="form-label-title">Payment Mode</label>
                    <select
                      className="form-input-field"
                      value={paymentFormData.mode}
                      onChange={(e) => setPaymentFormData({ ...paymentFormData, mode: e.target.value })}
                    >
                      <option value="UPI (Google Pay)">UPI (Google Pay)</option>
                      <option value="UPI (PhonePe)">UPI (PhonePe)</option>
                      <option value="UPI (Paytm)">UPI (Paytm)</option>
                      <option value="Credit Card">Credit Card</option>
                      <option value="Debit Card">Debit Card</option>
                      <option value="Net Banking">Net Banking</option>
                      <option value="Cash Deposit">Cash</option>
                      <option value="Cheque / RTGS">RTGS / NEFT</option>
                    </select>
                  </div>
                </div>

                <div className="form-group-item">
                  <label className="form-label-title">Transaction Ref / UTR No.</label>
                  <input
                    type="text"
                    className="form-input-field"
                    placeholder="e.g. UPI/428901239845 or Bank Ref No."
                    value={paymentFormData.transactionRef}
                    onChange={(e) => setPaymentFormData({ ...paymentFormData, transactionRef: e.target.value })}
                  />
                </div>

                <div className="form-group-item no-mb">
                  <label className="form-label-title">Payment Notes / Remark</label>
                  <input
                    type="text"
                    className="form-input-field"
                    placeholder="e.g. Advance paid at counter, balance pending at pickup"
                    value={paymentFormData.note}
                    onChange={(e) => setPaymentFormData({ ...paymentFormData, note: e.target.value })}
                  />
                </div>
              </div>

              <div className="booking-modal-footer">
                <button
                  type="button"
                  className="btn-secondary-white"
                  onClick={() => setPaymentModalBooking(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary-red">
                  <i className="bi bi-check-circle-fill" /> Record & Update Balance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 4: ASSIGN TRIP COORDINATOR
         ========================================================= */}
      {coordinatorModalBooking && (
        <div className="booking-modal-overlay" onClick={() => setCoordinatorModalBooking(null)}>
          <div className="booking-modal-box medium" onClick={(e) => e.stopPropagation()}>
            <div className="booking-modal-header">
              <div className="modal-header-title-box">
                <div className="modal-header-icon">
                  <i className="bi bi-person-badge" />
                </div>
                <div>
                  <h3>Assign Trip Coordinator</h3>
                  <p>Booking: {coordinatorModalBooking.bookingId} • {coordinatorModalBooking.package.name}</p>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-icon-btn"
                onClick={() => setCoordinatorModalBooking(null)}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <div className="booking-modal-body">
              <p style={{ fontSize: "0.85rem", color: "#64748b", marginTop: 0, marginBottom: "1rem" }}>
                Select an experienced coordinator from the verified team below to lead this departure:
              </p>

              <div className="coordinator-select-list">
                {coordinatorPresets.map((coord, idx) => {
                  const isSelected = selectedCoordinator?.name === coord.name;
                  return (
                    <div
                      key={idx}
                      className={`coordinator-card-item ${isSelected ? "selected" : ""}`}
                      onClick={() => setSelectedCoordinator(coord)}
                    >
                      <div className="coord-profile-left">
                        <div className="coord-avatar-circle">
                          {coord.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <strong style={{ color: "#0f172a", fontSize: "0.9rem" }}>{coord.name}</strong>
                          <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                            {coord.phone} • {coord.email}
                          </div>
                        </div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center" }}>
                        {isSelected ? (
                          <span style={{ color: "#e11d48", fontWeight: 700, fontSize: "0.8rem" }}>
                            <i className="bi bi-check-circle-fill" /> Selected
                          </span>
                        ) : (
                          <button
                            type="button"
                            className="btn-secondary-white btn-xs"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedCoordinator(coord);
                            }}
                          >
                            Select
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="booking-modal-footer">
              <button
                type="button"
                className="btn-secondary-white"
                onClick={() => setCoordinatorModalBooking(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary-red"
                disabled={!selectedCoordinator}
                onClick={() => handleAssignCoordinatorSubmit(selectedCoordinator)}
              >
                Confirm Assignment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 5: ADD INTERNAL NOTES QUICK MODAL
         ========================================================= */}
      {notesModalBooking && (
        <div className="booking-modal-overlay" onClick={() => setNotesModalBooking(null)}>
          <div className="booking-modal-box medium" onClick={(e) => e.stopPropagation()}>
            <div className="booking-modal-header">
              <div className="modal-header-title-box">
                <div className="modal-header-icon">
                  <i className="bi bi-chat-left-text" />
                </div>
                <div>
                  <h3>Internal Notes: {notesModalBooking.bookingId}</h3>
                  <p>Customer: {notesModalBooking.customer.fullName || notesModalBooking.customer.name}</p>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-icon-btn"
                onClick={() => setNotesModalBooking(null)}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <div className="booking-modal-body">
              <div className="notes-container">
                <div className="notes-timeline" style={{ maxHeight: "280px" }}>
                  {notesModalBooking.internalNotes?.length > 0 ? (
                    notesModalBooking.internalNotes.map((n) => (
                      <div key={n.id} className="note-bubble">
                        <div className="note-bubble-header">
                          <span className="note-author">{n.author}</span>
                          <span className="note-time">{n.timestamp}</span>
                        </div>
                        <p className="note-text">{n.text}</p>
                      </div>
                    ))
                  ) : (
                    <p style={{ color: "#94a3b8", fontSize: "0.85rem", fontStyle: "italic" }}>
                      No internal notes recorded yet.
                    </p>
                  )}
                </div>

                <div className="add-note-box">
                  <input
                    type="text"
                    className="add-note-input"
                    placeholder="Type note and hit enter (e.g. GST billing details, emergency contact)..."
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleAddInternalNote(notesModalBooking.id);
                    }}
                  />
                  <button
                    type="button"
                    className="btn-primary-red"
                    onClick={() => handleAddInternalNote(notesModalBooking.id)}
                  >
                    Post
                  </button>
                </div>
              </div>
            </div>

            <div className="booking-modal-footer">
              <button
                type="button"
                className="btn-secondary-white"
                onClick={() => setNotesModalBooking(null)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 6: GENERATE & PRINT INVOICE
         ========================================================= */}
      {invoiceModalBooking && (
        <div className="booking-modal-overlay" onClick={() => setInvoiceModalBooking(null)}>
          <div className="booking-modal-box large" onClick={(e) => e.stopPropagation()}>
            <div className="booking-modal-header">
              <div className="modal-header-title-box">
                <div className="modal-header-icon">
                  <i className="bi bi-receipt-cutoff" />
                </div>
                <div>
                  <h3>Tax Invoice Preview</h3>
                  <p>Invoice Ref: {invoiceModalBooking.invoice?.invoiceNumber || "INV-2026-DRAFT"}</p>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <button
                  type="button"
                  className="btn-primary-red btn-xs"
                  onClick={handlePrint}
                >
                  <i className="bi bi-printer-fill" /> Print / Save PDF
                </button>
                <button
                  type="button"
                  className="modal-close-icon-btn"
                  onClick={() => setInvoiceModalBooking(null)}
                >
                  <i className="bi bi-x-lg" />
                </button>
              </div>
            </div>

            <div className="booking-modal-body" style={{ background: "#f8fafc" }}>
              <div className="invoice-sheet-container">
                {/* Invoice Header */}
                <div className="invoice-header-banner">
                  <div className="invoice-brand-col">
                    <h2>RS HOLIDAYS PVT. LTD.</h2>
                    <p>
                      Tower B, DLF Cyber City, Phase III, Gurugram, Haryana - 122002<br />
                      GSTIN: <strong>07AAAAA0000A1Z5</strong> | PAN: <strong>AABCR1234F</strong><br />
                      Contact: +91 98765 00000 | Email: bookings@rsholidays.com
                    </p>
                  </div>
                  <div className="invoice-meta-col">
                    <h3>TAX INVOICE</h3>
                    <p><strong>Invoice No:</strong> {invoiceModalBooking.invoice?.invoiceNumber || "INV-2026-1025"}</p>
                    <p><strong>Date:</strong> {invoiceModalBooking.invoice?.invoiceDate || "28 Sep 2026"}</p>
                    <p><strong>Booking Ref:</strong> {invoiceModalBooking.bookingId}</p>
                  </div>
                </div>

                {/* Billed To / Package Grid */}
                <div className="invoice-bill-to-grid">
                  <div>
                    <h5 style={{ margin: "0 0 6px 0", fontSize: "0.8rem", color: "#64748b", textTransform: "uppercase" }}>
                      Billed To (Customer):
                    </h5>
                    <strong style={{ fontSize: "0.95rem", color: "#0f172a" }}>
                      {invoiceModalBooking.customer.fullName || invoiceModalBooking.customer.name}
                    </strong>
                    <p style={{ margin: "4px 0 0 0", fontSize: "0.825rem", color: "#475569" }}>
                      Phone: {invoiceModalBooking.customer.phone}<br />
                      Email: {invoiceModalBooking.customer.email}<br />
                      City: {invoiceModalBooking.customer.city}
                    </p>
                  </div>

                  <div>
                    <h5 style={{ margin: "0 0 6px 0", fontSize: "0.8rem", color: "#64748b", textTransform: "uppercase" }}>
                      Tour & Departure Details:
                    </h5>
                    <strong style={{ fontSize: "0.95rem", color: "#0f172a" }}>
                      {invoiceModalBooking.package.fullName || invoiceModalBooking.package.name}
                    </strong>
                    <p style={{ margin: "4px 0 0 0", fontSize: "0.825rem", color: "#475569" }}>
                      Travel Date: {invoiceModalBooking.travelDate} ({invoiceModalBooking.package.duration})<br />
                      Pickup: {invoiceModalBooking.package.pickupLocation}<br />
                      Travellers Count: {invoiceModalBooking.travellers}
                    </p>
                  </div>
                </div>

                {/* Itemized Table */}
                <table className="invoice-items-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Service Description</th>
                      <th>SAC Code</th>
                      <th>Qty</th>
                      <th>Rate</th>
                      <th style={{ textAlign: "right" }}>Amount (INR)</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>1</td>
                      <td>
                        <strong>{invoiceModalBooking.package.fullName || invoiceModalBooking.package.name}</strong>
                        <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                          Tour package accommodation, transportation, coordinator assistance, and scheduled meals
                        </div>
                      </td>
                      <td>998555</td>
                      <td>{invoiceModalBooking.travellers}</td>
                      <td>{formatINR(Math.round(invoiceModalBooking.amount / invoiceModalBooking.travellers))}</td>
                      <td style={{ textAlign: "right", fontWeight: 700 }}>
                        {formatINR(invoiceModalBooking.amount)}
                      </td>
                    </tr>
                  </tbody>
                </table>

                {/* Total Summary Breakdown */}
                <div className="invoice-total-summary">
                  <div className="invoice-summary-box">
                    <div className="summary-calc-row">
                      <span>Taxable Value:</span>
                      <span>{formatINR(Math.round(invoiceModalBooking.amount / 1.05))}</span>
                    </div>
                    <div className="summary-calc-row">
                      <span>Integrated GST (IGST 5%):</span>
                      <span>{formatINR(Math.round(invoiceModalBooking.amount - invoiceModalBooking.amount / 1.05))}</span>
                    </div>
                    <div className="summary-calc-row grand-total">
                      <span>Total Invoice Value:</span>
                      <span>{formatINR(invoiceModalBooking.amount)}</span>
                    </div>
                    <div className="summary-calc-row" style={{ color: "#059669", fontWeight: 700 }}>
                      <span>Amount Received:</span>
                      <span>{formatINR(invoiceModalBooking.amountPaid)}</span>
                    </div>
                    {invoiceModalBooking.amountBalance > 0 && (
                      <div className="summary-calc-row" style={{ color: "#dc2626", fontWeight: 700 }}>
                        <span>Balance Due:</span>
                        <span>{formatINR(invoiceModalBooking.amountBalance)}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Authorized Signatory */}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderTop: "1px solid #e2e8f0", paddingTop: "1rem" }}>
                  <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                    * This is a computer-generated tax invoice and is valid without physical signature.
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontFamily: "cursive", fontSize: "1.1rem", color: "#e11d48", marginBottom: "4px" }}>
                      RS Holidays Authorized
                    </div>
                    <span style={{ fontSize: "0.75rem", fontWeight: 700, color: "#0f172a" }}>
                      Authorized Signatory
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="booking-modal-footer">
              <button
                type="button"
                className="btn-secondary-white"
                onClick={() => setInvoiceModalBooking(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn-primary-red"
                onClick={handlePrint}
              >
                <i className="bi bi-printer-fill" /> Print Invoice
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 7: DOWNLOAD / PREVIEW TRAVEL VOUCHER
         ========================================================= */}
      {voucherModalBooking && (
        <div className="booking-modal-overlay" onClick={() => setVoucherModalBooking(null)}>
          <div className="booking-modal-box large" onClick={(e) => e.stopPropagation()}>
            <div className="booking-modal-header">
              <div className="modal-header-title-box">
                <div className="modal-header-icon">
                  <i className="bi bi-ticket-perforated-fill" />
                </div>
                <div>
                  <h3>Official Travel Voucher</h3>
                  <p>Voucher Ref: {voucherModalBooking.voucher?.voucherNumber || "VCH-LDK-1025"}</p>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <button
                  type="button"
                  className="btn-primary-red btn-xs"
                  onClick={handlePrint}
                >
                  <i className="bi bi-download" /> Download Voucher PDF
                </button>
                <button
                  type="button"
                  className="modal-close-icon-btn"
                  onClick={() => setVoucherModalBooking(null)}
                >
                  <i className="bi bi-x-lg" />
                </button>
              </div>
            </div>

            <div className="booking-modal-body" style={{ background: "#f8fafc" }}>
              <div className="voucher-sheet-container">
                <div className="voucher-watermark">CONFIRMED VOUCHER</div>

                {/* Voucher Header */}
                <div className="voucher-header-bar">
                  <div>
                    <h2 style={{ margin: 0, color: "#e11d48", fontWeight: 900, fontSize: "1.4rem" }}>
                      RS HOLIDAYS BOARDING PASS
                    </h2>
                    <span style={{ fontSize: "0.8rem", color: "#64748b" }}>
                      Official Tour Reservation & Check-in Pass
                    </span>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <span className="booking-id-tag" style={{ fontSize: "0.95rem" }}>
                      {voucherModalBooking.bookingId}
                    </span>
                    <div style={{ fontSize: "0.75rem", color: "#059669", fontWeight: 700, marginTop: "4px" }}>
                      STATUS: CONFIRMED
                    </div>
                  </div>
                </div>

                {/* Voucher Hero Card */}
                <div className="voucher-trip-card">
                  <div>
                    <span style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "#cbd5e1", letterSpacing: "0.05em" }}>
                      Expedition / Tour Package
                    </span>
                    <h3 style={{ margin: "2px 0 6px 0", fontSize: "1.4rem" }}>
                      {voucherModalBooking.package.fullName || voucherModalBooking.package.name}
                    </h3>
                    <p style={{ margin: 0, fontSize: "0.85rem", color: "#94a3b8" }}>
                      Destination: {voucherModalBooking.package.destination} • Duration: {voucherModalBooking.package.duration}
                    </p>
                  </div>

                  <div className="voucher-qr-box">
                    <i className="bi bi-qr-code" style={{ fontSize: "3rem", color: "#0f172a" }} />
                    <span style={{ fontSize: "0.6rem", color: "#64748b", fontWeight: 700 }}>
                      SCAN TO VERIFY
                    </span>
                  </div>
                </div>

                {/* Key Details Grid */}
                <div className="detail-grid-2">
                  <div className="detail-section-card">
                    <div className="detail-section-header">
                      <h4><i className="bi bi-clock-history" /> Departure & Reporting</h4>
                    </div>
                    <div className="detail-info-row">
                      <span className="detail-info-label">Travel Date</span>
                      <span className="detail-info-val">{voucherModalBooking.travelDate}</span>
                    </div>
                    <div className="detail-info-row">
                      <span className="detail-info-label">Reporting Time</span>
                      <span className="detail-info-val">30 Mins Before Departure</span>
                    </div>
                    <div className="detail-info-row">
                      <span className="detail-info-label">Pickup Point</span>
                      <span className="detail-info-val">{voucherModalBooking.package.pickupLocation}</span>
                    </div>
                  </div>

                  <div className="detail-section-card">
                    <div className="detail-section-header">
                      <h4><i className="bi bi-person-badge" /> Trip Coordinator Contact</h4>
                    </div>
                    <div className="detail-info-row">
                      <span className="detail-info-label">Captain / Coordinator</span>
                      <span className="detail-info-val">{voucherModalBooking.tripCoordinator?.name}</span>
                    </div>
                    <div className="detail-info-row">
                      <span className="detail-info-label">Helpline Phone</span>
                      <span className="detail-info-val">{voucherModalBooking.tripCoordinator?.phone}</span>
                    </div>
                    <div className="detail-info-row">
                      <span className="detail-info-label">Email Support</span>
                      <span className="detail-info-val">{voucherModalBooking.tripCoordinator?.email}</span>
                    </div>
                  </div>
                </div>

                {/* Passengers List */}
                <div className="detail-section-card" style={{ marginTop: "1rem" }}>
                  <div className="detail-section-header">
                    <h4><i className="bi bi-people" /> Boarding Travellers List ({voucherModalBooking.travellers} Persons)</h4>
                  </div>
                  <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", fontSize: "0.85rem" }}>
                    {voucherModalBooking.travellerDetails?.map((t, idx) => (
                      <div key={idx} style={{ background: "#f8fafc", padding: "6px 12px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                        <strong>{idx + 1}. {t.name}</strong> ({t.age} Yrs, {t.gender}) {t.isLead && <span style={{ color: "#e11d48", fontWeight: 700 }}>(Lead)</span>}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Important Instructions Box */}
                <div className="voucher-instructions-box">
                  <strong>Important Boarding Guidelines:</strong>
                  <ul style={{ margin: "4px 0 0 0", paddingLeft: "1.2rem" }}>
                    <li>All travellers must carry original Government Photo ID proof (Aadhaar / Voter ID / Passport).</li>
                    <li>Please report at {voucherModalBooking.package.pickupLocation} promptly at scheduled reporting time.</li>
                    <li>For high altitude destinations, drink plenty of water and follow Trip Captain’s acclimatization instructions.</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="booking-modal-footer">
              <button
                type="button"
                className="btn-secondary-white"
                onClick={() => setVoucherModalBooking(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn-primary-red"
                onClick={handlePrint}
              >
                <i className="bi bi-printer-fill" /> Print Voucher
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 8: CANCEL BOOKING CONFIRMATION
         ========================================================= */}
      {cancelModalBooking && (
        <div className="booking-modal-overlay" onClick={() => setCancelModalBooking(null)}>
          <div className="booking-modal-box small" onClick={(e) => e.stopPropagation()}>
            <div className="booking-modal-header">
              <div className="modal-header-title-box">
                <div className="modal-header-icon" style={{ background: "#fef2f2", color: "#dc2626" }}>
                  <i className="bi bi-exclamation-triangle" />
                </div>
                <div>
                  <h3>Cancel Booking</h3>
                  <p>{cancelModalBooking.bookingId} • {cancelModalBooking.customer.name}</p>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-icon-btn"
                onClick={() => setCancelModalBooking(null)}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <div className="booking-modal-body">
              <p style={{ fontSize: "0.85rem", color: "#475569", marginTop: 0 }}>
                Are you sure you want to cancel this booking? This will update the status to <strong>Cancelled</strong> and record an entry in the internal activity log.
              </p>

              <div className="form-group-item no-mb">
                <label className="form-label-title">Cancellation Reason / Customer Remark</label>
                <input
                  type="text"
                  className="form-input-field"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="e.g. Customer requested refund due to emergency"
                />
              </div>
            </div>

            <div className="booking-modal-footer">
              <button
                type="button"
                className="btn-secondary-white"
                onClick={() => setCancelModalBooking(null)}
              >
                Keep Booking
              </button>
              <button
                type="button"
                className="btn-primary-red"
                style={{ background: "#dc2626" }}
                onClick={handleCancelBookingConfirm}
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          MODAL 9: CREATE NEW MANUAL BOOKING
         ========================================================= */}
      {isModalOrViewCreate && (
        <div
          className="booking-modal-overlay"
          onClick={() => {
            setShowCreateModal(false);
            if (setCurrentView) setCurrentView("all-bookings");
          }}
        >
          <div className="booking-modal-box medium" onClick={(e) => e.stopPropagation()}>
            <div className="booking-modal-header">
              <div className="modal-header-title-box">
                <div className="modal-header-icon">
                  <i className="bi bi-plus-circle" />
                </div>
                <div>
                  <h3>Create New Booking</h3>
                  <p>Register a phone / walk-in customer booking</p>
                </div>
              </div>
              <button
                type="button"
                className="modal-close-icon-btn"
                onClick={() => {
                  setShowCreateModal(false);
                  if (setCurrentView) setCurrentView("all-bookings");
                }}
              >
                <i className="bi bi-x-lg" />
              </button>
            </div>

            <form onSubmit={handleCreateNewBooking}>
              <div className="booking-modal-body">
                <div className="form-grid-2">
                  <div className="form-group-item">
                    <label className="form-label-title">
                      Customer Full Name <span className="required-dot">*</span>
                    </label>
                    <input
                      type="text"
                      className="form-input-field"
                      required
                      placeholder="e.g. Rahul Sharma"
                      value={newBookingData.customerName}
                      onChange={(e) => setNewBookingData({ ...newBookingData, customerName: e.target.value })}
                    />
                  </div>

                  <div className="form-group-item">
                    <label className="form-label-title">
                      Mobile Phone <span className="required-dot">*</span>
                    </label>
                    <input
                      type="text"
                      className="form-input-field"
                      required
                      placeholder="e.g. +91 98765 43210"
                      value={newBookingData.customerPhone}
                      onChange={(e) => setNewBookingData({ ...newBookingData, customerPhone: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group-item">
                    <label className="form-label-title">Customer Email</label>
                    <input
                      type="email"
                      className="form-input-field"
                      placeholder="e.g. rahul@example.com"
                      value={newBookingData.customerEmail}
                      onChange={(e) => setNewBookingData({ ...newBookingData, customerEmail: e.target.value })}
                    />
                  </div>

                  <div className="form-group-item">
                    <label className="form-label-title">City / State</label>
                    <input
                      type="text"
                      className="form-input-field"
                      placeholder="e.g. New Delhi"
                      value={newBookingData.city}
                      onChange={(e) => setNewBookingData({ ...newBookingData, city: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group-item">
                    <label className="form-label-title">Select Tour Package</label>
                    <select
                      className="form-input-field"
                      value={newBookingData.packageId}
                      onChange={(e) => {
                        const selPkg = initialPackages.find((p) => p.id === e.target.value);
                        const estPrice = (selPkg?.price || 19999) * (Number(newBookingData.travellers) || 2);
                        setNewBookingData({
                          ...newBookingData,
                          packageId: e.target.value,
                          amount: estPrice,
                          amountPaid: estPrice,
                        });
                      }}
                    >
                      {initialPackages.map((pkg) => (
                        <option key={pkg.id} value={pkg.id}>
                          {pkg.name} ({pkg.destination}) - ₹{pkg.price}/person
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group-item">
                    <label className="form-label-title">Travel Date</label>
                    <input
                      type="date"
                      className="form-input-field"
                      required
                      value={newBookingData.travelDate}
                      onChange={(e) => setNewBookingData({ ...newBookingData, travelDate: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-grid-3">
                  <div className="form-group-item">
                    <label className="form-label-title">Travellers</label>
                    <input
                      type="number"
                      min="1"
                      max="50"
                      className="form-input-field"
                      value={newBookingData.travellers}
                      onChange={(e) => {
                        const tCount = Number(e.target.value) || 1;
                        const selPkg = initialPackages.find((p) => p.id === newBookingData.packageId);
                        const estPrice = (selPkg?.price || 19999) * tCount;
                        setNewBookingData({
                          ...newBookingData,
                          travellers: tCount,
                          amount: estPrice,
                          amountPaid: estPrice,
                        });
                      }}
                    />
                  </div>

                  <div className="form-group-item">
                    <label className="form-label-title">Total Amount (₹)</label>
                    <input
                      type="number"
                      className="form-input-field"
                      value={newBookingData.amount}
                      onChange={(e) => setNewBookingData({ ...newBookingData, amount: e.target.value })}
                    />
                  </div>

                  <div className="form-group-item">
                    <label className="form-label-title">Amount Paid (₹)</label>
                    <input
                      type="number"
                      className="form-input-field"
                      value={newBookingData.amountPaid}
                      onChange={(e) => setNewBookingData({ ...newBookingData, amountPaid: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group-item">
                    <label className="form-label-title">Payment Mode</label>
                    <select
                      className="form-input-field"
                      value={newBookingData.paymentMode}
                      onChange={(e) => setNewBookingData({ ...newBookingData, paymentMode: e.target.value })}
                    >
                      <option value="UPI (Google Pay)">UPI (Google Pay)</option>
                      <option value="UPI (PhonePe)">UPI (PhonePe)</option>
                      <option value="Credit Card">Credit Card</option>
                      <option value="Net Banking">Net Banking</option>
                      <option value="Cash Deposit">Cash Deposit</option>
                    </select>
                  </div>

                  <div className="form-group-item">
                    <label className="form-label-title">Trip Coordinator</label>
                    <select
                      className="form-input-field"
                      value={newBookingData.coordinatorName}
                      onChange={(e) => setNewBookingData({ ...newBookingData, coordinatorName: e.target.value })}
                    >
                      {coordinatorPresets.map((c, idx) => (
                        <option key={idx} value={c.name}>
                          {c.name} ({c.phone})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group-item no-mb">
                  <label className="form-label-title">Initial Internal Note</label>
                  <input
                    type="text"
                    className="form-input-field"
                    placeholder="e.g. Phone booking taken by Rohit, paid advance via GPay"
                    value={newBookingData.internalNote}
                    onChange={(e) => setNewBookingData({ ...newBookingData, internalNote: e.target.value })}
                  />
                </div>
              </div>

              <div className="booking-modal-footer">
                <button
                  type="button"
                  className="btn-secondary-white"
                  onClick={() => {
                    setShowCreateModal(false);
                    if (setCurrentView) setCurrentView("all-bookings");
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary-red">
                  <i className="bi bi-check-lg" /> Create Booking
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

export default BookingsView;
