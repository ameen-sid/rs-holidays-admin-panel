import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import DashboardView from "../components/DashboardView";
import PackagesView from "../components/PackagesView";
import BookingsView from "../components/BookingsView";
import CustomerBookingsView from "../components/CustomerBookingsView";
import CouponsView from "../components/CouponsView";
import UsersView from "../components/UsersView";
import EnquiriesView from "../components/EnquiriesView";
import { BlogsView } from "../components/BlogsView";
import "../styles/AdminLayout.css";

const VIEW_TO_ROUTE = {
  dashboard: "/admin",
  admin: "/admin",
  "all-packages": "/admin/packages",
  "add-package": "/admin/add-package",
  "all-departures": "/admin/bookings",
  "add-departure": "/admin/add-booking",
  "all-bookings": "/admin/bookings",
  "add-booking": "/admin/add-booking",
  "customer-bookings": "/admin/customer-bookings",
  "add-customer-booking": "/admin/customer-bookings",
  "all-blogs": "/admin/blogs",
  "add-blog": "/admin/add-blog",
  "all-coupons": "/admin/coupons",
  "add-coupon": "/admin/add-coupon",
  users: "/admin/users",
  "user-logins": "/admin/users",
  enquiries: "/admin/enquiries",
};

function Template({ initialView = "dashboard" }) {
  const navigate = useNavigate();
  const [currentView, setCurrentViewState] = useState(initialView);
  const [prevInitialView, setPrevInitialView] = useState(initialView);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Synchronize when route initialView prop changes
  if (initialView !== prevInitialView) {
    setPrevInitialView(initialView);
    setCurrentViewState(initialView);
  }

  const setCurrentView = useCallback(
    (nextView) => {
      setCurrentViewState(nextView);
      const targetRoute = VIEW_TO_ROUTE[nextView];
      if (targetRoute && window.location.pathname !== targetRoute) {
        navigate(targetRoute);
      }
    },
    [navigate]
  );

  // Section checks
  const isDashboardSection = currentView === "dashboard" || currentView === "admin";
  const isDeparturesSection =
    currentView === "all-departures" ||
    currentView === "add-departure" ||
    currentView === "all-bookings" ||
    currentView === "add-booking";
  const isCustomerBookingsSection =
    currentView === "customer-bookings" || currentView === "add-customer-booking";
  const isBlogsSection = currentView === "all-blogs" || currentView === "add-blog" || currentView.includes("blog");
  const isCouponsSection = currentView === "all-coupons" || currentView === "add-coupon" || currentView.includes("coupon");
  const isUsersSection = currentView === "users" || currentView === "user-logins";
  const isEnquiriesSection = currentView === "enquiries" || currentView === "queries";

  return (
    <div className="admin-layout-wrapper">
      <Sidebar
        currentView={currentView}
        setCurrentView={setCurrentView}
        isSidebarCollapsed={isSidebarCollapsed}
        setIsSidebarCollapsed={setIsSidebarCollapsed}
      />

      <div className={`admin-main-container ${isSidebarCollapsed ? "sidebar-collapsed" : ""}`}>
        <Navbar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

        <main className="admin-content-area">
          {isDashboardSection ? (
            <DashboardView setCurrentView={setCurrentView} searchQuery={searchQuery} />
          ) : isEnquiriesSection ? (
            <EnquiriesView searchQuery={searchQuery} />
          ) : isUsersSection ? (
            <UsersView searchQuery={searchQuery} />
          ) : isCouponsSection ? (
            <CouponsView currentView={currentView} setCurrentView={setCurrentView} searchQuery={searchQuery} />
          ) : isCustomerBookingsSection ? (
            <CustomerBookingsView
              currentView={currentView}
              setCurrentView={setCurrentView}
              searchQuery={searchQuery}
            />
          ) : isDeparturesSection ? (
            <BookingsView currentView={currentView} setCurrentView={setCurrentView} searchQuery={searchQuery} />
          ) : isBlogsSection ? (
            <BlogsView currentView={currentView} setCurrentView={setCurrentView} searchQuery={searchQuery} />
          ) : (
            <PackagesView currentView={currentView} setCurrentView={setCurrentView} searchQuery={searchQuery} />
          )}
        </main>
      </div>
    </div>
  );
}

export default Template;
