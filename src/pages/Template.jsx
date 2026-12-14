import { useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import DashboardView from "../components/DashboardView";
import PackagesView from "../components/PackagesView";
import BookingsView from "../components/BookingsView";
import CustomerBookingsView from "../components/CustomerBookingsView";
import CouponsView from "../components/CouponsView";
import UsersView from "../components/UsersView";
import { BlogsView } from "../components/BlogsView";
import "../styles/AdminLayout.css";

function Template({ initialView = "dashboard" }) {
  const [currentView, setCurrentView] = useState(initialView);
  const [prevInitialView, setPrevInitialView] = useState(initialView);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Synchronize when route initialView prop changes
  if (initialView !== prevInitialView) {
    setPrevInitialView(initialView);
    setCurrentView(initialView);
  }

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
