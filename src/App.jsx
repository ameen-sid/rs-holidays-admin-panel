import "./App.css";
import Template from "./pages/Template";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { UpcomingTripsPage } from "./pages/UpcomingTripsPage";
import { BookingsPage } from "./pages/BookingsPage";
import { CouponsPage } from "./pages/CouponsPage";
import { UsersPage } from "./pages/UsersPage";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

function App() {
  return (
    <div className="container-fluid g-0">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/admin" element={<DashboardPage />} />
          <Route path="/admin/dashboard" element={<DashboardPage />} />
          <Route path="/admin/trips" element={<UpcomingTripsPage />} />
          <Route path="/admin/schedule-trip" element={<Template initialView="add-trip" />} />
          <Route path="/admin/packages" element={<Template initialView="all-packages" />} />
          <Route path="/admin/add-package" element={<Template initialView="add-package" />} />
          <Route path="/admin/bookings" element={<BookingsPage />} />
          <Route path="/admin/create-booking" element={<Template initialView="add-booking" />} />
          <Route path="/admin/coupons" element={<CouponsPage />} />
          <Route path="/admin/create-coupon" element={<Template initialView="add-coupon" />} />
          <Route path="/admin/users" element={<UsersPage />} />
          <Route path="/admin/user-logins" element={<UsersPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
