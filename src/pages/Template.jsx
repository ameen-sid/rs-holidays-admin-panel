import { useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import DashboardView from "../components/DashboardView";
import PackagesView from "../components/PackagesView";
import BookingsView from "../components/BookingsView";
import CouponsView from "../components/CouponsView";
import UsersView from "../components/UsersView";
import { BlogsView } from "../components/BlogsView";
import CustomerCrmView from "../components/CustomerCrmView";
import AgentCrmView from "../components/AgentCrmView";
import OperationsView from "../components/OperationsView";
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
  const isCustomerCrm = currentView.startsWith("customer-crm");
  const isAgentCrm = currentView.startsWith("agent-crm");
  const isOps = currentView.startsWith("ops");

  const isBookingsSection = (currentView === "all-bookings" || currentView === "add-booking") && !isOps && !isAgentCrm;
  const isBlogsSection = currentView === "all-blogs" || currentView === "add-blog" || currentView.includes("blog");
  const isCouponsSection = currentView === "all-coupons" || currentView === "add-coupon" || currentView.includes("coupon");
  const isUsersSection = currentView === "users" || currentView === "user-logins";

  // Subview resolution
  const getSubView = (prefix) => {
    return currentView.replace(prefix, "") || "dashboard";
  };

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
          ) : isCustomerCrm ? (
            <CustomerCrmView subView={getSubView("customer-crm-")} />
          ) : isAgentCrm ? (
            <AgentCrmView subView={getSubView("agent-crm-")} />
          ) : isOps ? (
            <OperationsView subView={getSubView("ops-")} />
          ) : isUsersSection ? (
            <UsersView searchQuery={searchQuery} />
          ) : isCouponsSection ? (
            <CouponsView currentView={currentView} setCurrentView={setCurrentView} searchQuery={searchQuery} />
          ) : isBookingsSection ? (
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
