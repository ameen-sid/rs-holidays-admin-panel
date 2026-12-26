import { useEffect, useState } from "react";
import "./App.css";
import Template from "./pages/Template";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { BookingsPage } from "./pages/BookingsPage";
import { CustomerBookingsPage } from "./pages/CustomerBookingsPage";
import { CouponsPage } from "./pages/CouponsPage";
import { UsersPage } from "./pages/UsersPage";
import { EnquiriesPage } from "./pages/EnquiriesPage";
import { authApi } from "./services/api";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

/**
 * Route protection wrapper:
 * Ensures only verified ADMIN sessions can access admin pages.
 * Validates the session against /admin/me on startup and redirects unauthorized visitors to /.
 */
function ProtectedRoute({ children }) {
  const [status, setStatus] = useState(() =>
    authApi.isAuthenticated() ? "checking" : "unauthenticated"
  );

  useEffect(() => {
    if (!authApi.isAuthenticated()) {
      setStatus("unauthenticated");
      return;
    }
    let mounted = true;
    authApi.getAdminProfile().then((user) => {
      if (!mounted) return;
      if (user && (user.role || "").toUpperCase() === "ADMIN") {
        setStatus("authenticated");
      } else {
        setStatus("unauthenticated");
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  if (status === "unauthenticated") {
    return <Navigate to="/" replace />;
  }
  if (status === "checking") {
    return (
      <div className="d-flex align-items-center justify-content-center vh-100 text-muted">
        <div className="spinner-border spinner-border-sm me-2" role="status" />
        <span>Verifying administrator session...</span>
      </div>
    );
  }
  return children;
}

/**
 * Public route wrapper for login page:
 * If already logged in as admin, redirects to /admin.
 */
function PublicRoute({ children }) {
  if (authApi.isAuthenticated()) {
    return <Navigate to="/admin" replace />;
  }
  return children;
}

function App() {
  return (
    <div className="container-fluid g-0">
      <BrowserRouter>
        <Routes>
          {/* Public Login Route */}
          <Route
            path="/"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />

          {/* Protected Dashboard */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          {/* Tour Packages (List & Dedicated Add Page) */}
          <Route
            path="/admin/packages"
            element={
              <ProtectedRoute>
                <Template initialView="all-packages" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/add-package"
            element={
              <ProtectedRoute>
                <Template initialView="add-package" />
              </ProtectedRoute>
            }
          />

          {/* Upcoming Departures (List & Dedicated Schedule Page) */}
          <Route
            path="/admin/upcoming-departures"
            element={
              <ProtectedRoute>
                <BookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/add-departure"
            element={
              <ProtectedRoute>
                <Template initialView="add-departure" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/bookings"
            element={
              <ProtectedRoute>
                <BookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/add-booking"
            element={
              <ProtectedRoute>
                <Template initialView="add-departure" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/create-booking"
            element={
              <ProtectedRoute>
                <Template initialView="add-departure" />
              </ProtectedRoute>
            }
          />

          {/* Customer Bookings Review & CRUD */}
          <Route
            path="/admin/customer-bookings"
            element={
              <ProtectedRoute>
                <CustomerBookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/add-customer-booking"
            element={
              <ProtectedRoute>
                <Template initialView="add-customer-booking" />
              </ProtectedRoute>
            }
          />

          {/* Blog Posts (List & Dedicated Add Page) */}
          <Route
            path="/admin/blogs"
            element={
              <ProtectedRoute>
                <Template initialView="all-blogs" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/add-blog"
            element={
              <ProtectedRoute>
                <Template initialView="add-blog" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/blogs/new"
            element={
              <ProtectedRoute>
                <Template initialView="add-blog" />
              </ProtectedRoute>
            }
          />

          {/* Coupons & Offers (List & Dedicated Add Page) */}
          <Route
            path="/admin/coupons"
            element={
              <ProtectedRoute>
                <CouponsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/add-coupon"
            element={
              <ProtectedRoute>
                <Template initialView="add-coupon" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/create-coupon"
            element={
              <ProtectedRoute>
                <Template initialView="add-coupon" />
              </ProtectedRoute>
            }
          />

          {/* Users */}
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute>
                <UsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/user-logins"
            element={
              <ProtectedRoute>
                <UsersPage />
              </ProtectedRoute>
            }
          />

          {/* Enquiries & Queries */}
          <Route
            path="/admin/enquiries"
            element={
              <ProtectedRoute>
                <EnquiriesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/queries"
            element={
              <ProtectedRoute>
                <EnquiriesPage />
              </ProtectedRoute>
            }
          />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
