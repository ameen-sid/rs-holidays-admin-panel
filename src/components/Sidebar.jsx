import { useState } from "react";
import "../styles/Sidebar.css";

export function Sidebar({
  currentView,
  setCurrentView,
  isSidebarCollapsed,
  setIsSidebarCollapsed,
}) {
  const [isCustomerCrmOpen, setIsCustomerCrmOpen] = useState(currentView.startsWith("customer-crm"));
  const [isAgentCrmOpen, setIsAgentCrmOpen] = useState(currentView.startsWith("agent-crm"));
  const [isOpsOpen, setIsOpsOpen] = useState(currentView.startsWith("ops"));

  const [isPackagesOpen, setIsPackagesOpen] = useState(currentView.includes("package"));
  const [isBookingsOpen, setIsBookingsOpen] = useState(currentView.includes("booking") && !currentView.startsWith("ops") && !currentView.startsWith("agent-crm"));
  const [isBlogsOpen, setIsBlogsOpen] = useState(currentView.includes("blog"));
  const [isCouponsOpen, setIsCouponsOpen] = useState(currentView.includes("coupon"));

  const isDashboardActive = currentView === "dashboard" || currentView === "admin";

  const isCustomerCrmActive = currentView.startsWith("customer-crm");
  const isAgentCrmActive = currentView.startsWith("agent-crm");
  const isOpsActive = currentView.startsWith("ops");

  const isPackagesActive = currentView === "all-packages" || currentView === "add-package";
  const isBookingsActive = currentView === "all-bookings" || currentView === "add-booking";
  const isBlogsActive = currentView === "all-blogs" || currentView === "add-blog";
  const isCouponsActive = currentView === "all-coupons" || currentView === "add-coupon";
  const isUsersActive = currentView === "users" || currentView === "user-logins";

  const handleToggleSidebar = () => setIsSidebarCollapsed(!isSidebarCollapsed);

  const handleCustomerCrmClick = () => {
    if (isSidebarCollapsed) { setIsSidebarCollapsed(false); setIsCustomerCrmOpen(true); }
    else { setIsCustomerCrmOpen(!isCustomerCrmOpen); }
  };

  const handleAgentCrmClick = () => {
    if (isSidebarCollapsed) { setIsSidebarCollapsed(false); setIsAgentCrmOpen(true); }
    else { setIsAgentCrmOpen(!isAgentCrmOpen); }
  };

  const handleOpsClick = () => {
    if (isSidebarCollapsed) { setIsSidebarCollapsed(false); setIsOpsOpen(true); }
    else { setIsOpsOpen(!isOpsOpen); }
  };

  const handlePackagesClick = () => {
    if (isSidebarCollapsed) { setIsSidebarCollapsed(false); setIsPackagesOpen(true); }
    else { setIsPackagesOpen(!isPackagesOpen); }
  };

  const handleBookingsClick = () => {
    if (isSidebarCollapsed) { setIsSidebarCollapsed(false); setIsBookingsOpen(true); }
    else { setIsBookingsOpen(!isBookingsOpen); }
  };

  const handleBlogsClick = () => {
    if (isSidebarCollapsed) { setIsSidebarCollapsed(false); setIsBlogsOpen(true); }
    else { setIsBlogsOpen(!isBlogsOpen); }
  };

  const handleCouponsClick = () => {
    if (isSidebarCollapsed) { setIsSidebarCollapsed(false); setIsCouponsOpen(true); }
    else { setIsCouponsOpen(!isCouponsOpen); }
  };

  return (
    <aside className={`app-sidebar ${isSidebarCollapsed ? "collapsed" : ""}`}>
      {/* Top Header & Logo */}
      <div className="sidebar-header">
        <div className="sidebar-brand-box">
          <img
            src="/images/RS-logo.png"
            alt="RS Holidays"
            className="sidebar-logo-img"
            onError={(e) => { e.target.style.display = "none"; }}
          />
        </div>
        <button
          type="button"
          className="sidebar-toggle-btn"
          onClick={handleToggleSidebar}
          title={isSidebarCollapsed ? "Open sidebar" : "Close sidebar"}
          aria-label={isSidebarCollapsed ? "Open sidebar" : "Close sidebar"}
        >
          <i className={`bi ${isSidebarCollapsed ? "bi-text-indent-left" : "bi-text-indent-right"}`} />
        </button>
      </div>

      {/* Nav Menu */}
      <div className="sidebar-nav-container">
        {!isSidebarCollapsed && <div className="nav-section-title">Core CRM & Operations</div>}
        <ul className="sidebar-nav-list">

          {/* 1. EXECUTIVE DASHBOARD */}
          <li>
            <button
              type="button"
              className={`sidebar-item-btn ${isDashboardActive ? "active-primary" : ""}`}
              onClick={() => setCurrentView("dashboard")}
              title="Executive Dashboard"
            >
              <div className="sidebar-item-left">
                <i className="bi bi-grid-1x2-fill sidebar-icon" />
                {!isSidebarCollapsed && <span>Dashboard</span>}
              </div>
            </button>
          </li>

          {/* 2. CUSTOMER CRM (Direct Customers) */}
          <li style={{ marginTop: "4px" }}>
            <button
              type="button"
              className={`sidebar-item-btn ${isCustomerCrmActive ? "active-primary" : ""}`}
              onClick={handleCustomerCrmClick}
              aria-expanded={isCustomerCrmOpen}
              title="Customer CRM (Direct B2C Leads & Enquiries)"
            >
              <div className="sidebar-item-left">
                <i className="bi bi-person-heart sidebar-icon" />
                {!isSidebarCollapsed && <span>Customer CRM</span>}
              </div>
              {!isSidebarCollapsed && (
                <i
                  className="bi bi-chevron-down sidebar-chevron"
                  style={{ transform: isCustomerCrmOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                />
              )}
            </button>
            {!isSidebarCollapsed && isCustomerCrmOpen && (
              <ul className="sidebar-submenu">
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "customer-crm-dashboard" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("customer-crm-dashboard")}
                  >
                    {currentView === "customer-crm-dashboard" && <span className="active-dot-indicator" />}
                    <span>CRM Dashboard</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "customer-crm-enquiries" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("customer-crm-enquiries")}
                  >
                    {currentView === "customer-crm-enquiries" && <span className="active-dot-indicator" />}
                    <span>All Enquiries</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "customer-crm-followups" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("customer-crm-followups")}
                  >
                    {currentView === "customer-crm-followups" && <span className="active-dot-indicator" />}
                    <span>Calls & Follow-ups</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "customer-crm-customers" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("customer-crm-customers")}
                  >
                    {currentView === "customer-crm-customers" && <span className="active-dot-indicator" />}
                    <span>Customer Profiles</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "customer-crm-converted" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("customer-crm-converted")}
                  >
                    {currentView === "customer-crm-converted" && <span className="active-dot-indicator" />}
                    <span>Converted Leads</span>
                  </button>
                </li>
              </ul>
            )}
          </li>

          {/* 3. AGENT CRM (B2B Travel Agents) */}
          <li style={{ marginTop: "4px" }}>
            <button
              type="button"
              className={`sidebar-item-btn ${isAgentCrmActive ? "active-primary" : ""}`}
              onClick={handleAgentCrmClick}
              aria-expanded={isAgentCrmOpen}
              title="Agent CRM (B2B Travel Agency Partners)"
            >
              <div className="sidebar-item-left">
                <i className="bi bi-briefcase-fill sidebar-icon" />
                {!isSidebarCollapsed && <span>Agent CRM</span>}
              </div>
              {!isSidebarCollapsed && (
                <i
                  className="bi bi-chevron-down sidebar-chevron"
                  style={{ transform: isAgentCrmOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                />
              )}
            </button>
            {!isSidebarCollapsed && isAgentCrmOpen && (
              <ul className="sidebar-submenu">
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "agent-crm-dashboard" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("agent-crm-dashboard")}
                  >
                    {currentView === "agent-crm-dashboard" && <span className="active-dot-indicator" />}
                    <span>Agent Dashboard</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "agent-crm-agents" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("agent-crm-agents")}
                  >
                    {currentView === "agent-crm-agents" && <span className="active-dot-indicator" />}
                    <span>Partner Agencies</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "agent-crm-enquiries" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("agent-crm-enquiries")}
                  >
                    {currentView === "agent-crm-enquiries" && <span className="active-dot-indicator" />}
                    <span>Agent Enquiries</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "agent-crm-followups" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("agent-crm-followups")}
                  >
                    {currentView === "agent-crm-followups" && <span className="active-dot-indicator" />}
                    <span>Agent Follow-ups</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "agent-crm-bookings" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("agent-crm-bookings")}
                  >
                    {currentView === "agent-crm-bookings" && <span className="active-dot-indicator" />}
                    <span>Agent Bookings</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "agent-crm-commissions" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("agent-crm-commissions")}
                  >
                    {currentView === "agent-crm-commissions" && <span className="active-dot-indicator" />}
                    <span>Commissions Ledger</span>
                  </button>
                </li>
              </ul>
            )}
          </li>

          {/* 4. OPERATIONS & TRIP MANAGEMENT */}
          <li style={{ marginTop: "4px" }}>
            <button
              type="button"
              className={`sidebar-item-btn ${isOpsActive ? "active-primary" : ""}`}
              onClick={handleOpsClick}
              aria-expanded={isOpsOpen}
              title="Operations & Trip Management"
            >
              <div className="sidebar-item-left">
                <i className="bi bi-compass-fill sidebar-icon" />
                {!isSidebarCollapsed && <span>Operations & Trips</span>}
              </div>
              {!isSidebarCollapsed && (
                <i
                  className="bi bi-chevron-down sidebar-chevron"
                  style={{ transform: isOpsOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                />
              )}
            </button>
            {!isSidebarCollapsed && isOpsOpen && (
              <ul className="sidebar-submenu">
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "ops-dashboard" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("ops-dashboard")}
                  >
                    {currentView === "ops-dashboard" && <span className="active-dot-indicator" />}
                    <span>Ops Overview</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "ops-bookings" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("ops-bookings")}
                  >
                    {currentView === "ops-bookings" && <span className="active-dot-indicator" />}
                    <span>Confirmed Bookings</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "ops-assignments" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("ops-assignments")}
                  >
                    {currentView === "ops-assignments" && <span className="active-dot-indicator" />}
                    <span>Staff Assignments</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "ops-trips" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("ops-trips")}
                  >
                    {currentView === "ops-trips" && <span className="active-dot-indicator" />}
                    <span>Trip Batches & Fleet</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "ops-passengers" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("ops-passengers")}
                  >
                    {currentView === "ops-passengers" && <span className="active-dot-indicator" />}
                    <span>Passenger Manifest</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "ops-itinerary" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("ops-itinerary")}
                  >
                    {currentView === "ops-itinerary" && <span className="active-dot-indicator" />}
                    <span>Day-wise Itinerary</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "ops-cancellations" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("ops-cancellations")}
                  >
                    {currentView === "ops-cancellations" && <span className="active-dot-indicator" />}
                    <span>Cancellations</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "ops-refunds" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("ops-refunds")}
                  >
                    {currentView === "ops-refunds" && <span className="active-dot-indicator" />}
                    <span>Refunds Ledger</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "ops-vendors" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("ops-vendors")}
                  >
                    {currentView === "ops-vendors" && <span className="active-dot-indicator" />}
                    <span>Vendors & Partners</span>
                  </button>
                </li>
              </ul>
            )}
          </li>

        </ul>

        {!isSidebarCollapsed && <div className="nav-section-title mt-3">Catalog & Content</div>}
        <ul className="sidebar-nav-list">

          {/* 5. TOUR PACKAGES */}
          <li>
            <button
              type="button"
              className={`sidebar-item-btn ${isPackagesActive ? "active-primary" : ""}`}
              onClick={handlePackagesClick}
              aria-expanded={isPackagesOpen}
              title="Tour Packages"
            >
              <div className="sidebar-item-left">
                <i className="bi bi-map sidebar-icon" />
                {!isSidebarCollapsed && <span>Tour Packages</span>}
              </div>
              {!isSidebarCollapsed && (
                <i
                  className="bi bi-chevron-down sidebar-chevron"
                  style={{ transform: isPackagesOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                />
              )}
            </button>
            {!isSidebarCollapsed && isPackagesOpen && (
              <ul className="sidebar-submenu">
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "all-packages" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("all-packages")}
                  >
                    {currentView === "all-packages" && <span className="active-dot-indicator" />}
                    <span>All Packages</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "add-package" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("add-package")}
                  >
                    {currentView === "add-package" && <span className="active-dot-indicator" />}
                    <span>Add New Package</span>
                  </button>
                </li>
              </ul>
            )}
          </li>

          {/* 6. PACKAGE BOOKINGS */}
          <li style={{ marginTop: "4px" }}>
            <button
              type="button"
              className={`sidebar-item-btn ${isBookingsActive ? "active-primary" : ""}`}
              onClick={handleBookingsClick}
              aria-expanded={isBookingsOpen}
              title="Package Bookings & Departures"
            >
              <div className="sidebar-item-left">
                <i className="bi bi-ticket-perforated sidebar-icon" />
                {!isSidebarCollapsed && <span>Bookings & Trips</span>}
              </div>
              {!isSidebarCollapsed && (
                <i
                  className="bi bi-chevron-down sidebar-chevron"
                  style={{ transform: isBookingsOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                />
              )}
            </button>
            {!isSidebarCollapsed && isBookingsOpen && (
              <ul className="sidebar-submenu">
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "all-bookings" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("all-bookings")}
                  >
                    {currentView === "all-bookings" && <span className="active-dot-indicator" />}
                    <span>All Bookings</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "add-booking" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("add-booking")}
                  >
                    {currentView === "add-booking" && <span className="active-dot-indicator" />}
                    <span>Schedule Booking Trip</span>
                  </button>
                </li>
              </ul>
            )}
          </li>

          {/* 7. BLOG POSTS */}
          <li style={{ marginTop: "4px" }}>
            <button
              type="button"
              className={`sidebar-item-btn ${isBlogsActive ? "active-primary" : ""}`}
              onClick={handleBlogsClick}
              aria-expanded={isBlogsOpen}
              title="Blog Posts"
            >
              <div className="sidebar-item-left">
                <i className="bi bi-journal-text sidebar-icon" />
                {!isSidebarCollapsed && <span>Blog Posts</span>}
              </div>
              {!isSidebarCollapsed && (
                <i
                  className="bi bi-chevron-down sidebar-chevron"
                  style={{ transform: isBlogsOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                />
              )}
            </button>
            {!isSidebarCollapsed && isBlogsOpen && (
              <ul className="sidebar-submenu">
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "all-blogs" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("all-blogs")}
                  >
                    {currentView === "all-blogs" && <span className="active-dot-indicator" />}
                    <span>All Blog Posts</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "add-blog" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("add-blog")}
                  >
                    {currentView === "add-blog" && <span className="active-dot-indicator" />}
                    <span>Write New Blog Post</span>
                  </button>
                </li>
              </ul>
            )}
          </li>

          {/* 8. COUPONS & OFFERS */}
          <li style={{ marginTop: "4px" }}>
            <button
              type="button"
              className={`sidebar-item-btn ${isCouponsActive ? "active-primary" : ""}`}
              onClick={handleCouponsClick}
              aria-expanded={isCouponsOpen}
              title="Coupons & Offers"
            >
              <div className="sidebar-item-left">
                <i className="bi bi-tag-fill sidebar-icon" />
                {!isSidebarCollapsed && <span>Coupons & Offers</span>}
              </div>
              {!isSidebarCollapsed && (
                <i
                  className="bi bi-chevron-down sidebar-chevron"
                  style={{ transform: isCouponsOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                />
              )}
            </button>
            {!isSidebarCollapsed && isCouponsOpen && (
              <ul className="sidebar-submenu">
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "all-coupons" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("all-coupons")}
                  >
                    {currentView === "all-coupons" && <span className="active-dot-indicator" />}
                    <span>All Coupons</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${currentView === "add-coupon" ? "active-subitem" : ""}`}
                    onClick={() => setCurrentView("add-coupon")}
                  >
                    {currentView === "add-coupon" && <span className="active-dot-indicator" />}
                    <span>Create Coupon Page</span>
                  </button>
                </li>
              </ul>
            )}
          </li>

          {/* 9. REGISTERED USERS */}
          <li style={{ marginTop: "4px" }}>
            <button
              type="button"
              className={`sidebar-item-btn ${isUsersActive ? "active-primary" : ""}`}
              onClick={() => setCurrentView("users")}
              title="Registered Users & Last Login Activity"
            >
              <div className="sidebar-item-left">
                <i className="bi bi-people-fill sidebar-icon" />
                {!isSidebarCollapsed && <span>Registered Users</span>}
              </div>
            </button>
          </li>

        </ul>
      </div>

      {/* Footer */}
      {!isSidebarCollapsed && (
        <div className="sidebar-footer-wrapper">
          <div className="sidebar-deco-graphic">
            <div className="deco-wave-blue" />
            <div className="deco-wave-red" />
            <div className="deco-airplane">
              <i className="bi bi-airplane-fill" />
            </div>
          </div>
          <p className="sidebar-copyright-text">
            <strong>© 2026 RS Holidays</strong>
            All Rights Reserved.
          </p>
        </div>
      )}
    </aside>
  );
}

export default Sidebar;
