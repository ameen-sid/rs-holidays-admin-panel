import "./App.css";
import Template from "./pages/Template";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { BookingsPage } from "./pages/BookingsPage";
import { CouponsPage } from "./pages/CouponsPage";
import { UsersPage } from "./pages/UsersPage";
import { authApi } from "./services/api";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

/**
 * Route protection wrapper:
 * Ensures only authenticated administrators / agents can access admin pages.
 * Redirects unauthorized visitors directly to login page.
 */
function ProtectedRoute({ children }) {
  if (!authApi.isAuthenticated()) {
    return <Navigate to="/" replace />;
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

          {/* Package Bookings & Scheduled Trips (List & Dedicated Add Page) */}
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
                <Template initialView="add-booking" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/create-booking"
            element={
              <ProtectedRoute>
                <Template initialView="add-booking" />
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

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
