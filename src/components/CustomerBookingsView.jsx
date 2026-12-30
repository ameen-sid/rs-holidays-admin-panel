import { useState, useEffect, useCallback, useMemo } from "react";
import {
  customerBookingsApi,
  packagesApi,
  bookingsApi,
  usersApi,
} from "../services/api";
import { AdminPagination } from "./AdminPagination";
import "../styles/CustomerBookings.css";

const BOOKING_STATUSES = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];
const PAYMENT_STATUSES = ["UNPAID", "PARTIALLY_PAID", "PAID", "REFUNDED", "FAILED"];
const GENDERS = ["MALE", "FEMALE", "OTHER", "PREFER_NOT_TO_SAY"];

const emptyPassenger = (isPrimary = false) => ({
  firstName: "",
  lastName: "",
  age: "",
  gender: "",
  email: "",
  phone: "",
  passportNumber: "",
  isPrimary,
});

function formatCurrency(amount, currency = "INR") {
  const num = Number(amount || 0);
  if (currency === "INR") {
    return `₹${num.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
  }
  return `${currency} ${num.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDate(value) {
  if (!value) return "—";
  const d = new Date(value);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function CustomerBookingsView({
  currentView = "customer-bookings",
  setCurrentView,
  searchQuery: globalSearch = "",
}) {
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    completed: 0,
    cancelled: 0,
    totalTravelers: 0,
    confirmedRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Reference data for Create/Edit modal
  const [usersList, setUsersList] = useState([]);
  const [packagesList, setPackagesList] = useState([]);
  const [departuresList, setDeparturesList] = useState([]);
  const [metaLoaded, setMetaLoaded] = useState(false);

  // Filters & Pagination
  const [localSearch, setLocalSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [paymentFilter, setPaymentFilter] = useState("ALL");
  const [packageFilter, setPackageFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modals
  const [reviewBooking, setReviewBooking] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Create / Edit Form Modal
  const [showFormModal, setShowFormModal] = useState(
    currentView === "add-customer-booking"
  );
  const [editingBooking, setEditingBooking] = useState(null);
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formData, setFormData] = useState({
    userId: "",
    packageId: "",
    departureId: "",
    currency: "INR",
    status: "PENDING",
    paymentStatus: "UNPAID",
    specialRequest: "",
    couponCode: "",
    cancellationReason: "",
    passengers: [emptyPassenger(true)],
  });

  // Toast
  const [toast, setToast] = useState("");
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

  // Open create modal when navigated directly to add-customer-booking
  useEffect(() => {
    if (currentView === "add-customer-booking") {
      openCreateModal();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentView]);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await customerBookingsApi.getAll({ limit: 100 });
      setBookings(Array.isArray(res?.data) ? res.data : []);
      if (res?.stats) {
        setStats(res.stats);
      }
    } catch (err) {
      setError(err.message || "Failed to load customer bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadReferenceData = useCallback(async () => {
    try {
      const [usersRes, pkgsRes, depsRes] = await Promise.all([
        usersApi.getAll({ limit: 100 }),
        packagesApi.getAll({ limit: 100 }),
        bookingsApi.getAll({ limit: 100 }),
      ]);
      setUsersList(Array.isArray(usersRes?.data) ? usersRes.data : []);
      setPackagesList(Array.isArray(pkgsRes?.data) ? pkgsRes.data : []);
      setDeparturesList(Array.isArray(depsRes?.data) ? depsRes.data : []);
      setMetaLoaded(true);
    } catch (err) {
      console.warn("Could not load reference lists:", err);
    }
  }, []);

  useEffect(() => {
    loadBookings();
    loadReferenceData();
  }, [loadBookings, loadReferenceData]);

  // Filtered bookings list
  const filteredBookings = useMemo(() => {
    const q = (localSearch || globalSearch || "").trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== "ALL" && b.status !== statusFilter) return false;
      if (paymentFilter !== "ALL" && b.paymentStatus !== paymentFilter) return false;
      if (packageFilter !== "ALL" && String(b.packageId) !== String(packageFilter)) {
        return false;
      }
      if (!q) return true;
      const passengerMatch = (b.passengers || []).some(
        (p) =>
          `${p.firstName} ${p.lastName}`.toLowerCase().includes(q) ||
          (p.email || "").toLowerCase().includes(q) ||
          (p.phone || "").toLowerCase().includes(q)
      );
      return (
        (b.bookingReference || "").toLowerCase().includes(q) ||
        (b.user?.name || "").toLowerCase().includes(q) ||
        (b.user?.email || "").toLowerCase().includes(q) ||
        (b.package?.packageName || "").toLowerCase().includes(q) ||
        passengerMatch
      );
    });
  }, [bookings, localSearch, globalSearch, statusFilter, paymentFilter, packageFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [localSearch, globalSearch, statusFilter, paymentFilter, packageFilter]);

  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage) || 1;
  const paginatedBookings = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredBookings.slice(start, start + itemsPerPage);
  }, [filteredBookings, currentPage, itemsPerPage]);

  // Departures filtered by selected package in form
  const availableDeparturesForPackage = useMemo(() => {
    if (!formData.packageId) return [];
    return departuresList.filter(
      (d) => String(d.packageId) === String(formData.packageId)
    );
  }, [departuresList, formData.packageId]);

  const selectedDeparture = useMemo(
    () => departuresList.find((d) => String(d.id) === String(formData.departureId)),
    [departuresList, formData.departureId]
  );

  const selectedPackage = useMemo(
    () => packagesList.find((p) => String(p.id) === String(formData.packageId)),
    [packagesList, formData.packageId]
  );

  const estimatedUnitPrice = Number(
    selectedDeparture?.tripPrice ?? selectedPackage?.prices ?? 0
  );
  const estimatedTotal = estimatedUnitPrice * formData.passengers.length;

  const openCreateModal = () => {
    if (!metaLoaded) loadReferenceData();
    setEditingBooking(null);
    setFormError("");
    setFormData({
      userId: "",
      packageId: "",
      departureId: "",
      currency: "INR",
      status: "PENDING",
      paymentStatus: "UNPAID",
      specialRequest: "",
      couponCode: "",
      cancellationReason: "",
      passengers: [emptyPassenger(true)],
    });
    setShowFormModal(true);
  };

  const openEditModal = (booking) => {
    if (!metaLoaded) loadReferenceData();
    setEditingBooking(booking);
    setFormError("");
    setFormData({
      userId: String(booking.userId),
      packageId: String(booking.packageId),
      departureId: String(booking.departureId),
      currency: booking.currency || "INR",
      status: booking.status || "PENDING",
      paymentStatus: booking.paymentStatus || "UNPAID",
      specialRequest: booking.specialRequest || "",
      couponCode: booking.couponCode || "",
      cancellationReason: booking.cancellationReason || "",
      passengers:
        booking.passengers && booking.passengers.length > 0
          ? booking.passengers.map((p) => ({
            firstName: p.firstName || "",
            lastName: p.lastName || "",
            age: p.age !== null && p.age !== undefined ? String(p.age) : "",
            gender: p.gender || "",
            email: p.email || "",
            phone: p.phone || "",
            passportNumber: p.passportNumber || "",
            isPrimary: Boolean(p.isPrimary),
          }))
          : [emptyPassenger(true)],
    });
    setShowFormModal(true);
  };

  const closeFormModal = () => {
    setShowFormModal(false);
    setEditingBooking(null);
    setFormError("");
    if (currentView === "add-customer-booking" && setCurrentView) {
      setCurrentView("customer-bookings");
    }
  };

  // Passenger array handlers
  const handlePassengerChange = (idx, field, value) => {
    setFormData((prev) => {
      const updated = prev.passengers.map((p, i) => {
        if (field === "isPrimary" && value === true) {
          return { ...p, isPrimary: i === idx };
        }
        if (i !== idx) return p;
        return { ...p, [field]: value };
      });
      return { ...prev, passengers: updated };
    });
  };

  const addPassengerRow = () => {
    setFormData((prev) => ({
      ...prev,
      passengers: [...prev.passengers, emptyPassenger(false)],
    }));
  };

  const removePassengerRow = (idx) => {
    setFormData((prev) => {
      if (prev.passengers.length <= 1) return prev;
      const next = prev.passengers.filter((_, i) => i !== idx);
      if (!next.some((p) => p.isPrimary)) {
        next[0] = { ...next[0], isPrimary: true };
      }
      return { ...prev, passengers: next };
    });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!editingBooking) {
      if (!formData.userId) return setFormError("Please select a customer.");
      if (!formData.packageId) return setFormError("Please select a package.");
      if (!formData.departureId) return setFormError("Please select a scheduled departure.");
    }

    if (formData.passengers.length === 0) {
      return setFormError("At least one passenger is required.");
    }
    if (!formData.passengers.some((p) => p.isPrimary)) {
      return setFormError("At least one passenger must be marked as primary.");
    }
    for (let i = 0; i < formData.passengers.length; i += 1) {
      const p = formData.passengers[i];
      if (!p.firstName.trim() || !p.lastName.trim()) {
        return setFormError(`Passenger #${i + 1} requires both first name and last name.`);
      }
    }

    const sanitizedPassengers = formData.passengers.map((p) => ({
      firstName: p.firstName.trim(),
      lastName: p.lastName.trim(),
      age: p.age === "" ? null : Number(p.age),
      gender: p.gender || null,
      email: p.email.trim() || null,
      phone: p.phone.trim() || null,
      passportNumber: p.passportNumber.trim() || null,
      isPrimary: Boolean(p.isPrimary),
    }));

    setFormSubmitting(true);
    try {
      if (editingBooking) {
        await customerBookingsApi.update(editingBooking.id, {
          totalTravelers: sanitizedPassengers.length,
          passengers: sanitizedPassengers,
          status: formData.status,
          paymentStatus: formData.paymentStatus,
          specialRequest: formData.specialRequest.trim() || null,
          couponCode: formData.couponCode.trim() || null,
          cancellationReason:
            formData.status === "CANCELLED"
              ? formData.cancellationReason.trim() || null
              : null,
        });
        showToast(`Booking ${editingBooking.bookingReference} updated successfully.`);
      } else {
        const res = await customerBookingsApi.create({
          userId: Number(formData.userId),
          packageId: Number(formData.packageId),
          departureId: Number(formData.departureId),
          totalTravelers: sanitizedPassengers.length,
          passengers: sanitizedPassengers,
          currency: formData.currency || "INR",
          specialRequest: formData.specialRequest.trim() || null,
          couponCode: formData.couponCode.trim() || null,
        });
        showToast(
          `Booking ${res?.data?.bookingReference || ""} created successfully.`
        );
      }

      closeFormModal();
      await Promise.all([loadBookings(), loadReferenceData()]);
    } catch (err) {
      setFormError(err.message || "Failed to save customer booking.");
    } finally {
      setFormSubmitting(false);
    }
  };

  // Review actions (CONFIRM / COMPLETE / CANCEL)
  const handleQuickReview = async (booking, action, reason = undefined) => {
    setActionLoadingId(booking.id);
    try {
      const payload = { action };
      if (action === "CANCEL" && reason) {
        payload.cancellationReason = reason;
      }
      const res = await customerBookingsApi.review(booking.id, payload);
      showToast(
        `Booking ${booking.bookingReference} marked as ${res?.data?.status || action}.`
      );
      if (reviewBooking && reviewBooking.id === booking.id && res?.data) {
        setReviewBooking(res.data);
      }
      setCancelTarget(null);
      setCancelReason("");
      await Promise.all([loadBookings(), loadReferenceData()]);
    } catch (err) {
      showToast(`Error: ${err.message || "Review action failed."}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteBooking = async () => {
    if (!deleteTarget) return;
    setActionLoadingId(deleteTarget.id);
    try {
      await customerBookingsApi.delete(deleteTarget.id);
      showToast(`Booking ${deleteTarget.bookingReference} deleted.`);
      if (reviewBooking && reviewBooking.id === deleteTarget.id) {
        setReviewBooking(null);
      }
      setDeleteTarget(null);
      await Promise.all([loadBookings(), loadReferenceData()]);
    } catch (err) {
      showToast(`Error: ${err.message || "Delete failed."}`);
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="cb-page-container">
      {/* Header */}
      <div className="cb-header-row">
        <div>
          <h1 className="cb-header-title">
            Customer Bookings & Review
            <span className="cb-title-badge">{stats.total} Total</span>
          </h1>
          <p className="cb-header-subtitle">
            Review incoming customer reservations, verify passenger manifests, confirm or cancel bookings, and manage records.
          </p>
        </div>

        <div className="cb-header-actions">

          <button
            type="button"
            className="btn btn-danger btn-sm d-inline-flex align-items-center gap-2 px-3 py-2 fw-semibold"
            onClick={openCreateModal}
          >
            <i className="bi bi-plus-lg" />
            Create Customer Booking
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="cb-stats-grid">
        <div className="cb-stat-card">
          <div className="cb-stat-icon cb-icon-blue">
            <i className="bi bi-ticket-perforated-fill" />
          </div>
          <div>
            <div className="cb-stat-label">Total Bookings</div>
            <div className="cb-stat-value">{stats.total}</div>
          </div>
        </div>

        <div className="cb-stat-card">
          <div className="cb-stat-icon cb-icon-amber">
            <i className="bi bi-hourglass-split" />
          </div>
          <div>
            <div className="cb-stat-label">Pending Review</div>
            <div className="cb-stat-value">{stats.pending}</div>
          </div>
        </div>

        <div className="cb-stat-card">
          <div className="cb-stat-icon cb-icon-green">
            <i className="bi bi-check-circle-fill" />
          </div>
          <div>
            <div className="cb-stat-label">Confirmed / Completed</div>
            <div className="cb-stat-value">{stats.confirmed + stats.completed}</div>
          </div>
        </div>

        <div className="cb-stat-card">
          <div className="cb-stat-icon cb-icon-rose">
            <i className="bi bi-currency-rupee" />
          </div>
          <div>
            <div className="cb-stat-label">Confirmed Value</div>
            <div className="cb-stat-value">{formatCurrency(stats.confirmedRevenue)}</div>
          </div>
        </div>
      </div>

      {/* Pending Review Alert Banner */}
      {stats.pending > 0 && statusFilter !== "PENDING" && (
        <div className="cb-review-banner">
          <div className="cb-review-banner-text">
            <i className="bi bi-exclamation-triangle-fill fs-5" />
            <span>
              {stats.pending} customer booking{stats.pending > 1 ? "s are" : " is"} waiting for admin review & confirmation.
            </span>
          </div>
          <button
            type="button"
            className="btn btn-warning btn-sm fw-semibold"
            onClick={() => setStatusFilter("PENDING")}
          >
            Review Pending ({stats.pending})
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="cb-filters-card">
        <div className="cb-search-input-wrap">
          <i className="bi bi-search" />
          <input
            type="text"
            placeholder="Search reference, customer, package, or passenger..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
          />
        </div>

        <select
          className="cb-filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by booking status"
        >
          <option value="ALL">All Statuses</option>
          {BOOKING_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          className="cb-filter-select"
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
          aria-label="Filter by payment status"
        >
          <option value="ALL">All Payment States</option>
          {PAYMENT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace("_", " ")}
            </option>
          ))}
        </select>

        <select
          className="cb-filter-select"
          value={packageFilter}
          onChange={(e) => setPackageFilter(e.target.value)}
          aria-label="Filter by package"
        >
          <option value="ALL">All Packages</option>
          {packagesList.map((pkg) => (
            <option key={pkg.id} value={pkg.id}>
              {pkg.packageName}
            </option>
          ))}
        </select>

        {(localSearch ||
          statusFilter !== "ALL" ||
          paymentFilter !== "ALL" ||
          packageFilter !== "ALL") && (
            <button
              type="button"
              className="btn btn-link btn-sm text-decoration-none text-danger fw-semibold"
              onClick={() => {
                setLocalSearch("");
                setStatusFilter("ALL");
                setPaymentFilter("ALL");
                setPackageFilter("ALL");
              }}
            >
              Clear Filters
            </button>
          )}
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm ms-auto"
          disabled={filteredBookings.length === 0}
          onClick={() => {
            const headers = [
              "Booking Ref",
              "Customer",
              "Email",
              "Package",
              "Travelers",
              "Total Amount",
              "Status",
              "Payment Status",
              "Booked On",
            ];
            const escapeCsv = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
            const rows = filteredBookings.map((b) => [
              b.bookingReference,
              b.user?.name || "",
              b.user?.email || "",
              b.package?.packageName || "",
              b.totalTravelers,
              b.totalAmount,
              b.status,
              b.paymentStatus,
              b.bookingDate || b.createdAt || "",
            ]);
            const csv = [headers, ...rows].map((r) => r.map(escapeCsv).join(",")).join("\n");
            const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `rs-holidays-customer-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
            a.click();
            URL.revokeObjectURL(url);
          }}
        >
          <i className="bi bi-download me-1" /> Export CSV
        </button>
      </div>

      {/* Error State */}
      {error && (
        <div className="alert alert-danger d-flex align-items-center justify-content-between">
          <span>
            <i className="bi bi-exclamation-circle me-2" />
            {error}
          </span>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={loadBookings}
          >
            Retry
          </button>
        </div>
      )}

      {/* Bookings Table */}
      <div className="cb-table-card">
        {loading ? (
          <div className="cb-empty-state">
            <div className="spinner-border text-danger mb-3" role="status" />
            <div>Loading customer bookings...</div>
          </div>
        ) : filteredBookings.length === 0 ? (
          <div className="cb-empty-state">
            <i className="bi bi-journal-bookmark" />
            <h5 className="fw-bold text-dark mb-1">No customer bookings found</h5>
            <p className="mb-3">
              {bookings.length === 0
                ? "Create your first customer booking or wait for customers to book scheduled departures."
                : "Try adjusting your search or status filters."}
            </p>
            {bookings.length === 0 && (
              <button
                type="button"
                className="btn btn-danger btn-sm fw-semibold"
                onClick={openCreateModal}
              >
                Create Customer Booking
              </button>
            )}
          </div>
        ) : (
          <div className="cb-table-responsive">
            <table className="cb-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Package & Departure</th>
                  <th>Travelers</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Booked On</th>
                  <th className="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedBookings.map((b) => {
                  const primaryPassenger =
                    (b.passengers || []).find((p) => p.isPrimary) || b.passengers?.[0];
                  const isBusy = actionLoadingId === b.id;

                  return (
                    <tr key={b.id}>
                      <td>
                        <span className="cb-ref-code">{b.bookingReference}</span>
                      </td>
                      <td>
                        <div className="cb-cell-primary">{b.user?.name || `User #${b.userId}`}</div>
                        <div className="cb-cell-sub">{b.user?.email || b.user?.mobile || "—"}</div>
                      </td>
                      <td>
                        <div className="cb-cell-primary">
                          {b.package?.packageName || `Package #${b.packageId}`}
                        </div>
                        <div className="cb-cell-sub">
                          <i className="bi bi-calendar-event me-1" />
                          {formatDate(b.departure?.departureTime)}
                          {b.departure?.departurePlace ? ` • ${b.departure.departurePlace}` : ""}
                        </div>
                      </td>
                      <td>
                        <div className="cb-cell-primary">
                          {b.totalTravelers} {b.totalTravelers === 1 ? "Traveler" : "Travelers"}
                        </div>
                        {primaryPassenger && (
                          <div className="cb-cell-sub">
                            Lead: {primaryPassenger.firstName} {primaryPassenger.lastName}
                          </div>
                        )}
                      </td>
                      <td>
                        <div className="cb-cell-primary">
                          {formatCurrency(b.totalAmount, b.currency)}
                        </div>
                        {Number(b.discountAmount) > 0 && (
                          <div className="cb-cell-sub text-success">
                            Disc: -{formatCurrency(b.discountAmount, b.currency)}
                          </div>
                        )}
                      </td>
                      <td>
                        <span
                          className={`cb-badge cb-status-${(b.status || "pending").toLowerCase()}`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`cb-badge cb-pay-${(b.paymentStatus || "unpaid").toLowerCase()}`}
                        >
                          {(b.paymentStatus || "UNPAID").replace("_", " ")}
                        </span>
                      </td>
                      <td>
                        <div className="cb-cell-sub">{formatDateTime(b.bookingDate)}</div>
                      </td>
                      <td>
                        <div className="cb-actions-group justify-content-end">
                          <button
                            type="button"
                            className="cb-icon-btn"
                            title="Review & View Details"
                            onClick={() => setReviewBooking(b)}
                          >
                            <i className="bi bi-eye" />
                          </button>

                          {b.status === "PENDING" && (
                            <button
                              type="button"
                              className="cb-icon-btn btn-confirm"
                              title="Quick Confirm Booking"
                              disabled={isBusy}
                              onClick={() => handleQuickReview(b, "CONFIRM")}
                            >
                              <i className="bi bi-check-lg" />
                            </button>
                          )}

                          {b.status !== "CANCELLED" && b.status !== "COMPLETED" && (
                            <button
                              type="button"
                              className="cb-icon-btn btn-cancel"
                              title="Cancel Booking"
                              disabled={isBusy}
                              onClick={() => {
                                setCancelTarget(b);
                                setCancelReason(b.cancellationReason || "");
                              }}
                            >
                              <i className="bi bi-x-circle" />
                            </button>
                          )}

                          <button
                            type="button"
                            className="cb-icon-btn"
                            title="Edit Booking"
                            onClick={() => openEditModal(b)}
                          >
                            <i className="bi bi-pencil" />
                          </button>

                          <button
                            type="button"
                            className="cb-icon-btn btn-delete"
                            title="Delete Booking"
                            disabled={isBusy}
                            onClick={() => setDeleteTarget(b)}
                          >
                            <i className="bi bi-trash" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <AdminPagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={filteredBookings.length}
              itemsPerPage={itemsPerPage}
              itemLabel="bookings"
              onPageChange={setCurrentPage}
            />
          </div>
        )}
      </div>

      {/* =========================================================
          BOOKING REVIEW & DETAIL MODAL
         ========================================================= */}
      {reviewBooking && (
        <div className="cb-modal-backdrop" onClick={() => setReviewBooking(null)}>
          <div className="cb-modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="cb-modal-header">
              <h5 className="cb-modal-title">
                <i className="bi bi-clipboard-check text-danger" />
                Booking Review —{" "}
                <span className="cb-ref-code">{reviewBooking.bookingReference}</span>
              </h5>
              <button
                type="button"
                className="btn-close"
                onClick={() => setReviewBooking(null)}
                aria-label="Close"
              />
            </div>

            <div className="cb-modal-body">
              <div className="d-flex align-items-center gap-2 mb-3 flex-wrap">
                <span
                  className={`cb-badge cb-status-${(reviewBooking.status || "pending").toLowerCase()}`}
                >
                  Status: {reviewBooking.status}
                </span>
                <span
                  className={`cb-badge cb-pay-${(reviewBooking.paymentStatus || "unpaid").toLowerCase()}`}
                >
                  Payment: {(reviewBooking.paymentStatus || "UNPAID").replace("_", " ")}
                </span>
                {reviewBooking.confirmedAt && (
                  <span className="cb-cell-sub ms-auto">
                    Confirmed: {formatDateTime(reviewBooking.confirmedAt)}
                  </span>
                )}
                {reviewBooking.cancelledAt && (
                  <span className="cb-cell-sub text-danger ms-auto">
                    Cancelled: {formatDateTime(reviewBooking.cancelledAt)}
                  </span>
                )}
              </div>

              <div className="cb-detail-grid">
                {/* Customer Info */}
                <div className="cb-detail-box">
                  <div className="cb-detail-box-title">Customer Information</div>
                  <div className="cb-detail-row">
                    <span>Name</span>
                    <span>{reviewBooking.user?.name || "—"}</span>
                  </div>
                  <div className="cb-detail-row">
                    <span>Email</span>
                    <span>{reviewBooking.user?.email || "—"}</span>
                  </div>
                  <div className="cb-detail-row">
                    <span>Mobile</span>
                    <span>{reviewBooking.user?.mobile || "—"}</span>
                  </div>
                  <div className="cb-detail-row">
                    <span>Booked On</span>
                    <span>{formatDateTime(reviewBooking.bookingDate)}</span>
                  </div>
                </div>

                {/* Package & Departure Info */}
                <div className="cb-detail-box">
                  <div className="cb-detail-box-title">Package & Departure</div>
                  <div className="cb-detail-row">
                    <span>Package</span>
                    <span>{reviewBooking.package?.packageName || "—"}</span>
                  </div>
                  <div className="cb-detail-row">
                    <span>Route</span>
                    <span>
                      {reviewBooking.departure?.departurePlace || reviewBooking.package?.fromPlace}{" "}
                      → {reviewBooking.departure?.arrivalPlace || reviewBooking.package?.toPlace}
                    </span>
                  </div>
                  <div className="cb-detail-row">
                    <span>Departure</span>
                    <span>{formatDateTime(reviewBooking.departure?.departureTime)}</span>
                  </div>
                  <div className="cb-detail-row">
                    <span>Seat Occupancy</span>
                    <span>
                      {reviewBooking.departure?.bookedSeats ?? 0} /{" "}
                      {reviewBooking.departure?.totalSeats ?? 0} seats
                    </span>
                  </div>
                </div>

                {/* Pricing Breakdown */}
                <div className="cb-detail-box">
                  <div className="cb-detail-box-title">Server Pricing Breakdown</div>
                  <div className="cb-detail-row">
                    <span>Travelers</span>
                    <span>{reviewBooking.totalTravelers}</span>
                  </div>
                  <div className="cb-detail-row">
                    <span>Subtotal</span>
                    <span>{formatCurrency(reviewBooking.subtotal, reviewBooking.currency)}</span>
                  </div>
                  <div className="cb-detail-row">
                    <span>Discount</span>
                    <span>
                      -{formatCurrency(reviewBooking.discountAmount, reviewBooking.currency)}
                    </span>
                  </div>
                  <div className="cb-detail-row">
                    <span>Tax</span>
                    <span>{formatCurrency(reviewBooking.taxAmount, reviewBooking.currency)}</span>
                  </div>
                  <div className="cb-detail-row border-top pt-2 mt-1">
                    <span className="fw-bold text-dark">Total Amount</span>
                    <span className="fw-bold text-success fs-6">
                      {formatCurrency(reviewBooking.totalAmount, reviewBooking.currency)}
                    </span>
                  </div>
                </div>

                {/* Notes & Metadata */}
                <div className="cb-detail-box">
                  <div className="cb-detail-box-title">Requests & Notes</div>
                  <div className="cb-detail-row">
                    <span>Coupon Code</span>
                    <span>{reviewBooking.couponCode || "None"}</span>
                  </div>
                  <div className="mt-2">
                    <div className="cb-cell-sub fw-semibold">Special Request:</div>
                    <div className="small text-dark">
                      {reviewBooking.specialRequest || "No special requests."}
                    </div>
                  </div>
                  {reviewBooking.cancellationReason && (
                    <div className="mt-2 p-2 rounded bg-danger-subtle text-danger small">
                      <strong>Cancellation Reason:</strong> {reviewBooking.cancellationReason}
                    </div>
                  )}
                  {departuresList.length > 0 && reviewBooking.status !== "CANCELLED" && (
                    <div className="mt-3 pt-2 border-top">
                      <label className="form-label small fw-semibold mb-1">
                        Reassign Scheduled Departure
                      </label>
                      <div className="d-flex gap-2">
                        <select
                          className="form-select form-select-sm"
                          defaultValue={reviewBooking.departureId || ""}
                          onChange={async (e) => {
                            const nextDepId = Number(e.target.value);
                            if (!nextDepId || nextDepId === reviewBooking.departureId) return;
                            try {
                              setActionLoadingId(reviewBooking.id);
                              const res = await customerBookingsApi.assignDeparture(
                                reviewBooking.id,
                                nextDepId
                              );
                              if (res?.data) setReviewBooking(res.data);
                              await loadBookings();
                            } catch (err) {
                              alert(err.message || "Failed to reassign departure.");
                            } finally {
                              setActionLoadingId(null);
                            }
                          }}
                        >
                          {departuresList.map((dep) => (
                            <option key={dep.id} value={dep.id}>
                              #{dep.id} — {dep.package?.packageName || "Trip"} ({formatDate(dep.departureTime)})
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Passenger Manifest */}
              <h6 className="fw-bold text-dark mb-2">
                Passenger Manifest ({reviewBooking.passengers?.length || 0})
              </h6>
              <div className="cb-table-card mb-2">
                <div className="cb-table-responsive">
                  <table className="cb-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Passenger Name</th>
                        <th>Age / Gender</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Passport</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(reviewBooking.passengers || []).map((p, i) => (
                        <tr key={p.id || i}>
                          <td>{i + 1}</td>
                          <td>
                            <span className="fw-semibold">
                              {p.firstName} {p.lastName}
                            </span>{" "}
                            {p.isPrimary && (
                              <span className="badge bg-danger-subtle text-danger ms-1">
                                Primary
                              </span>
                            )}
                          </td>
                          <td>
                            {p.age !== null && p.age !== undefined ? `${p.age} yrs` : "—"}
                            {p.gender ? ` / ${p.gender}` : ""}
                          </td>
                          <td>{p.email || "—"}</td>
                          <td>{p.phone || "—"}</td>
                          <td>{p.passportNumber || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <div className="cb-modal-footer justify-content-between flex-wrap">
              <div className="d-flex gap-2 flex-wrap">
                {reviewBooking.status !== "CONFIRMED" && reviewBooking.status !== "COMPLETED" && (
                  <button
                    type="button"
                    className="btn btn-success btn-sm fw-semibold"
                    disabled={actionLoadingId === reviewBooking.id}
                    onClick={() => handleQuickReview(reviewBooking, "CONFIRM")}
                  >
                    <i className="bi bi-check-circle me-1" />
                    Confirm Booking
                  </button>
                )}
                {reviewBooking.status === "CONFIRMED" && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm fw-semibold"
                    disabled={actionLoadingId === reviewBooking.id}
                    onClick={() => handleQuickReview(reviewBooking, "COMPLETE")}
                  >
                    <i className="bi bi-flag-fill me-1" />
                    Mark Completed
                  </button>
                )}
                {reviewBooking.status !== "CANCELLED" && reviewBooking.status !== "COMPLETED" && (
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm fw-semibold"
                    disabled={actionLoadingId === reviewBooking.id}
                    onClick={() => {
                      setCancelTarget(reviewBooking);
                      setCancelReason(reviewBooking.cancellationReason || "");
                    }}
                  >
                    <i className="bi bi-x-circle me-1" />
                    Cancel Booking
                  </button>
                )}
              </div>

              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={() => {
                    const b = reviewBooking;
                    setReviewBooking(null);
                    openEditModal(b);
                  }}
                >
                  <i className="bi bi-pencil me-1" />
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setReviewBooking(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          CREATE / EDIT CUSTOMER BOOKING MODAL
         ========================================================= */}
      {showFormModal && (
        <div className="cb-modal-backdrop" onClick={closeFormModal}>
          <div className="cb-modal-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="cb-modal-header">
              <h5 className="cb-modal-title">
                <i className="bi bi-ticket-detailed text-danger" />
                {editingBooking
                  ? `Edit Booking (${editingBooking.bookingReference})`
                  : "Create Customer Booking"}
              </h5>
              <button
                type="button"
                className="btn-close"
                onClick={closeFormModal}
                aria-label="Close"
              />
            </div>

            <form onSubmit={handleFormSubmit} style={{ display: "contents" }}>
              <div className="cb-modal-body">
                {formError && (
                  <div className="alert alert-danger py-2 small">{formError}</div>
                )}

                {/* Booking Selection Fields */}
                <div className="row g-3 mb-3">
                  <div className="col-md-4">
                    <label className="form-label small fw-bold">Customer *</label>
                    <select
                      className="form-select form-select-sm"
                      value={formData.userId}
                      disabled={Boolean(editingBooking)}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, userId: e.target.value }))
                      }
                      required
                    >
                      <option value="">Select customer...</option>
                      {usersList.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-4">
                    <label className="form-label small fw-bold">Package *</label>
                    <select
                      className="form-select form-select-sm"
                      value={formData.packageId}
                      disabled={Boolean(editingBooking)}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          packageId: e.target.value,
                          departureId: "",
                        }))
                      }
                      required
                    >
                      <option value="">Select package...</option>
                      {packagesList.map((pkg) => (
                        <option key={pkg.id} value={pkg.id}>
                          {pkg.packageName} (₹{Number(pkg.prices || 0).toLocaleString("en-IN")})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-4">
                    <label className="form-label small fw-bold">Scheduled Departure *</label>
                    <select
                      className="form-select form-select-sm"
                      value={formData.departureId}
                      disabled={Boolean(editingBooking) || !formData.packageId}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, departureId: e.target.value }))
                      }
                      required
                    >
                      <option value="">
                        {!formData.packageId
                          ? "Select package first..."
                          : availableDeparturesForPackage.length === 0
                            ? "No scheduled departures"
                            : "Select departure..."}
                      </option>
                      {availableDeparturesForPackage.map((d) => {
                        const avail = Math.max(0, d.totalSeats - d.bookedSeats);
                        return (
                          <option key={d.id} value={d.id}>
                            {formatDate(d.departureTime)} • {avail} seats left • ₹
                            {Number(d.tripPrice ?? selectedPackage?.prices ?? 0).toLocaleString(
                              "en-IN"
                            )}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>

                {/* Edit-only Status / Payment controls */}
                {editingBooking && (
                  <div className="row g-3 mb-3">
                    <div className="col-md-4">
                      <label className="form-label small fw-bold">Booking Status</label>
                      <select
                        className="form-select form-select-sm"
                        value={formData.status}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, status: e.target.value }))
                        }
                      >
                        {BOOKING_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="col-md-4">
                      <label className="form-label small fw-bold">Payment Status</label>
                      <select
                        className="form-select form-select-sm"
                        value={formData.paymentStatus}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, paymentStatus: e.target.value }))
                        }
                      >
                        {PAYMENT_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {s.replace("_", " ")}
                          </option>
                        ))}
                      </select>
                    </div>

                    {formData.status === "CANCELLED" && (
                      <div className="col-md-4">
                        <label className="form-label small fw-bold">Cancellation Reason</label>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Reason for cancellation"
                          value={formData.cancellationReason}
                          onChange={(e) =>
                            setFormData((prev) => ({
                              ...prev,
                              cancellationReason: e.target.value,
                            }))
                          }
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Special Request & Coupon */}
                <div className="row g-3 mb-3">
                  <div className="col-md-8">
                    <label className="form-label small fw-bold">Special Request</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Dietary notes, pickup preferences, accessibility requests..."
                      value={formData.specialRequest}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, specialRequest: e.target.value }))
                      }
                    />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small fw-bold">Coupon Code (Optional)</label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="e.g. SUMMER10"
                      value={formData.couponCode}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, couponCode: e.target.value }))
                      }
                    />
                  </div>
                </div>

                {/* Server Pricing Preview */}
                <div className="cb-price-preview-box mb-3">
                  <div>
                    <div className="small fw-bold text-success">
                      Authoritative Server Price Estimate
                    </div>
                    <div className="cb-cell-sub">
                      {formData.passengers.length} traveler(s) ×{" "}
                      {formatCurrency(estimatedUnitPrice, formData.currency)} — Final total is
                      always computed on the server.
                    </div>
                  </div>
                  <div className="fs-5 fw-bold text-success">
                    {formatCurrency(estimatedTotal, formData.currency)}
                  </div>
                </div>

                {/* Passengers Section */}
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h6 className="fw-bold text-dark mb-0">
                    Passengers ({formData.passengers.length})
                  </h6>
                  <button
                    type="button"
                    className="btn btn-outline-danger btn-sm fw-semibold"
                    onClick={addPassengerRow}
                  >
                    <i className="bi bi-person-plus me-1" />
                    Add Passenger
                  </button>
                </div>

                {formData.passengers.map((p, idx) => (
                  <div key={idx} className="cb-passenger-card">
                    <div className="cb-passenger-card-header">
                      <div className="d-flex align-items-center gap-3">
                        <span className="fw-bold small text-dark">Passenger #{idx + 1}</span>
                        <label className="form-check form-check-inline mb-0 small">
                          <input
                            type="radio"
                            name="primaryPassenger"
                            className="form-check-input"
                            checked={p.isPrimary}
                            onChange={() => handlePassengerChange(idx, "isPrimary", true)}
                          />
                          <span className="form-check-label fw-semibold text-danger">
                            Primary Contact
                          </span>
                        </label>
                      </div>
                      {formData.passengers.length > 1 && (
                        <button
                          type="button"
                          className="btn btn-link btn-sm text-danger p-0 text-decoration-none"
                          onClick={() => removePassengerRow(idx)}
                        >
                          <i className="bi bi-trash me-1" />
                          Remove
                        </button>
                      )}
                    </div>

                    <div className="row g-2">
                      <div className="col-md-3">
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="First Name *"
                          value={p.firstName}
                          onChange={(e) =>
                            handlePassengerChange(idx, "firstName", e.target.value)
                          }
                          required
                        />
                      </div>
                      <div className="col-md-3">
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Last Name *"
                          value={p.lastName}
                          onChange={(e) =>
                            handlePassengerChange(idx, "lastName", e.target.value)
                          }
                          required
                        />
                      </div>
                      <div className="col-md-2">
                        <input
                          type="number"
                          min="0"
                          max="150"
                          className="form-control form-control-sm"
                          placeholder="Age"
                          value={p.age}
                          onChange={(e) => handlePassengerChange(idx, "age", e.target.value)}
                        />
                      </div>
                      <div className="col-md-4">
                        <select
                          className="form-select form-select-sm"
                          value={p.gender}
                          onChange={(e) =>
                            handlePassengerChange(idx, "gender", e.target.value)
                          }
                        >
                          <option value="">Gender (Optional)</option>
                          {GENDERS.map((g) => (
                            <option key={g} value={g}>
                              {g.replace(/_/g, " ")}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-md-4">
                        <input
                          type="email"
                          className="form-control form-control-sm"
                          placeholder="Email (Optional)"
                          value={p.email}
                          onChange={(e) => handlePassengerChange(idx, "email", e.target.value)}
                        />
                      </div>
                      <div className="col-md-4">
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Phone (Optional)"
                          value={p.phone}
                          onChange={(e) => handlePassengerChange(idx, "phone", e.target.value)}
                        />
                      </div>
                      <div className="col-md-4">
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          placeholder="Passport Number (Optional)"
                          value={p.passportNumber}
                          onChange={(e) =>
                            handlePassengerChange(idx, "passportNumber", e.target.value)
                          }
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cb-modal-footer">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  onClick={closeFormModal}
                  disabled={formSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-danger btn-sm fw-semibold px-3"
                  disabled={formSubmitting}
                >
                  {formSubmitting
                    ? "Saving..."
                    : editingBooking
                      ? "Save Changes"
                      : "Create Booking"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =========================================================
          CANCEL REASON MODAL
         ========================================================= */}
      {cancelTarget && (
        <div className="cb-modal-backdrop" onClick={() => setCancelTarget(null)}>
          <div className="cb-modal-dialog cb-modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="cb-modal-header">
              <h5 className="cb-modal-title text-danger">
                <i className="bi bi-x-circle" />
                Cancel Booking
              </h5>
              <button
                type="button"
                className="btn-close"
                onClick={() => setCancelTarget(null)}
                aria-label="Close"
              />
            </div>
            <div className="cb-modal-body">
              <p className="small text-muted mb-2">
                Cancelling booking <strong>{cancelTarget.bookingReference}</strong> will release{" "}
                <strong>{cancelTarget.totalTravelers}</strong> seat(s) back to the scheduled
                departure.
              </p>
              <label className="form-label small fw-bold">Cancellation Reason</label>
              <textarea
                className="form-control form-control-sm"
                rows={3}
                placeholder="Enter reason for cancelling this booking..."
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
              />
            </div>
            <div className="cb-modal-footer">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => setCancelTarget(null)}
              >
                Keep Booking
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm fw-semibold"
                disabled={actionLoadingId === cancelTarget.id}
                onClick={() =>
                  handleQuickReview(
                    cancelTarget,
                    "CANCEL",
                    cancelReason.trim() || "Cancelled by administrator"
                  )
                }
              >
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================
          DELETE CONFIRMATION MODAL
         ========================================================= */}
      {deleteTarget && (
        <div className="cb-modal-backdrop" onClick={() => setDeleteTarget(null)}>
          <div className="cb-modal-dialog cb-modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="cb-modal-header">
              <h5 className="cb-modal-title text-danger">
                <i className="bi bi-trash" />
                Delete Customer Booking
              </h5>
              <button
                type="button"
                className="btn-close"
                onClick={() => setDeleteTarget(null)}
                aria-label="Close"
              />
            </div>
            <div className="cb-modal-body">
              <p className="small mb-0">
                Are you sure you want to permanently delete booking{" "}
                <strong>{deleteTarget.bookingReference}</strong> and its{" "}
                <strong>{deleteTarget.passengers?.length || deleteTarget.totalTravelers}</strong>{" "}
                passenger record(s)? This action cannot be undone.
              </p>
            </div>
            <div className="cb-modal-footer">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger btn-sm fw-semibold"
                disabled={actionLoadingId === deleteTarget.id}
                onClick={handleDeleteBooking}
              >
                {actionLoadingId === deleteTarget.id ? "Deleting..." : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="cb-toast">
          <i className="bi bi-check-circle-fill text-success" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}

export default CustomerBookingsView;
