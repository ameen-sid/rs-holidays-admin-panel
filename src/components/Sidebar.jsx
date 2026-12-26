import { useState } from "react";
import "../styles/Sidebar.css";

export function Sidebar({
  currentView,
  setCurrentView,
  isSidebarCollapsed,
  setIsSidebarCollapsed,
}) {
  const [isPackagesOpen, setIsPackagesOpen] = useState(currentView.includes("package"));
  const [isDeparturesOpen, setIsDeparturesOpen] = useState(
    currentView.includes("departure") ||
      currentView === "all-bookings" ||
      currentView === "add-booking"
  );
  const [isCustomerBookingsOpen, setIsCustomerBookingsOpen] = useState(
    currentView.includes("customer-booking")
  );
  const [isBlogsOpen, setIsBlogsOpen] = useState(currentView.includes("blog"));
  const [isCouponsOpen, setIsCouponsOpen] = useState(currentView.includes("coupon"));

  const isDashboardActive = currentView === "dashboard" || currentView === "admin";
  const isPackagesActive = currentView === "all-packages" || currentView === "add-package";
  const isDeparturesActive =
    currentView === "all-departures" ||
    currentView === "add-departure" ||
    currentView === "all-bookings" ||
    currentView === "add-booking";
  const isCustomerBookingsActive =
    currentView === "customer-bookings" || currentView === "add-customer-booking";
  const isBlogsActive = currentView === "all-blogs" || currentView === "add-blog";
  const isCouponsActive = currentView === "all-coupons" || currentView === "add-coupon";
  const isUsersActive = currentView === "users" || currentView === "user-logins";
  const isEnquiriesActive = currentView === "enquiries" || currentView === "queries";

  const handleToggleSidebar = () => setIsSidebarCollapsed(!isSidebarCollapsed);

  const handlePackagesClick = () => {
    if (isSidebarCollapsed) {
      setIsSidebarCollapsed(false);
      setIsPackagesOpen(true);
    } else {
      setIsPackagesOpen(!isPackagesOpen);
    }
  };

  const handleDeparturesClick = () => {
    if (isSidebarCollapsed) {
      setIsSidebarCollapsed(false);
      setIsDeparturesOpen(true);
    } else {
      setIsDeparturesOpen(!isDeparturesOpen);
    }
  };

  const handleCustomerBookingsClick = () => {
    if (isSidebarCollapsed) {
      setIsSidebarCollapsed(false);
      setIsCustomerBookingsOpen(true);
    } else {
      setIsCustomerBookingsOpen(!isCustomerBookingsOpen);
    }
  };

  const handleBlogsClick = () => {
    if (isSidebarCollapsed) {
      setIsSidebarCollapsed(false);
      setIsBlogsOpen(true);
    } else {
      setIsBlogsOpen(!isBlogsOpen);
    }
  };

  const handleCouponsClick = () => {
    if (isSidebarCollapsed) {
      setIsSidebarCollapsed(false);
      setIsCouponsOpen(true);
    } else {
      setIsCouponsOpen(!isCouponsOpen);
    }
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
            onError={(e) => {
              e.target.style.display = "none";
            }}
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
        {!isSidebarCollapsed && <div className="nav-section-title">Overview</div>}
        <ul className="sidebar-nav-list">
          {/* 1. DASHBOARD */}
          <li>
            <button
              type="button"
              className={`sidebar-item-btn ${isDashboardActive ? "active-primary" : ""}`}
              onClick={() => setCurrentView("dashboard")}
              title="Dashboard"
            >
              <div className="sidebar-item-left">
                <i className="bi bi-grid-1x2-fill sidebar-icon" />
                {!isSidebarCollapsed && <span>Dashboard</span>}
              </div>
            </button>
          </li>
        </ul>

        {!isSidebarCollapsed && <div className="nav-section-title mt-3">Catalog & Content</div>}
        <ul className="sidebar-nav-list">
          {/* 2. TOUR PACKAGES */}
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

          {/* 3. UPCOMING DEPARTURES */}
          <li style={{ marginTop: "2px" }}>
            <button
              type="button"
              className={`sidebar-item-btn ${isDeparturesActive ? "active-primary" : ""}`}
              onClick={handleDeparturesClick}
              aria-expanded={isDeparturesOpen}
              title="Upcoming Departures"
            >
              <div className="sidebar-item-left">
                <i className="bi bi-calendar2-week sidebar-icon" />
                {!isSidebarCollapsed && <span>Upcoming Departures</span>}
              </div>
              {!isSidebarCollapsed && (
                <i
                  className="bi bi-chevron-down sidebar-chevron"
                  style={{ transform: isDeparturesOpen ? "rotate(180deg)" : "rotate(0deg)" }}
                />
              )}
            </button>
            {!isSidebarCollapsed && isDeparturesOpen && (
              <ul className="sidebar-submenu">
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${
                      currentView === "all-departures" || currentView === "all-bookings"
                        ? "active-subitem"
                        : ""
                    }`}
                    onClick={() => setCurrentView("all-departures")}
                  >
                    {(currentView === "all-departures" || currentView === "all-bookings") && (
                      <span className="active-dot-indicator" />
                    )}
                    <span>All Departures</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${
                      currentView === "add-departure" || currentView === "add-booking"
                        ? "active-subitem"
                        : ""
                    }`}
                    onClick={() => setCurrentView("add-departure")}
                  >
                    {(currentView === "add-departure" || currentView === "add-booking") && (
                      <span className="active-dot-indicator" />
                    )}
                    <span>Schedule Departure</span>
                  </button>
                </li>
              </ul>
            )}
          </li>

          {/* 3B. CUSTOMER BOOKINGS (REVIEW & CRUD) */}
          <li style={{ marginTop: "2px" }}>
            <button
              type="button"
              className={`sidebar-item-btn ${isCustomerBookingsActive ? "active-primary" : ""}`}
              onClick={handleCustomerBookingsClick}
              aria-expanded={isCustomerBookingsOpen}
              title="Customer Bookings"
            >
              <div className="sidebar-item-left">
                <i className="bi bi-ticket-perforated-fill sidebar-icon" />
                {!isSidebarCollapsed && <span>Customer Bookings</span>}
              </div>
              {!isSidebarCollapsed && (
                <i
                  className="bi bi-chevron-down sidebar-chevron"
                  style={{
                    transform: isCustomerBookingsOpen ? "rotate(180deg)" : "rotate(0deg)",
                  }}
                />
              )}
            </button>
            {!isSidebarCollapsed && isCustomerBookingsOpen && (
              <ul className="sidebar-submenu">
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${
                      currentView === "customer-bookings" ? "active-subitem" : ""
                    }`}
                    onClick={() => setCurrentView("customer-bookings")}
                  >
                    {currentView === "customer-bookings" && (
                      <span className="active-dot-indicator" />
                    )}
                    <span>Review & All Bookings</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className={`submenu-item-btn ${
                      currentView === "add-customer-booking" ? "active-subitem" : ""
                    }`}
                    onClick={() => setCurrentView("add-customer-booking")}
                  >
                    {currentView === "add-customer-booking" && (
                      <span className="active-dot-indicator" />
                    )}
                    <span>Create Booking</span>
                  </button>
                </li>
              </ul>
            )}
          </li>

          {/* 4. BLOG POSTS */}
          <li style={{ marginTop: "2px" }}>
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

          {/* 5. COUPONS & OFFERS */}
          <li style={{ marginTop: "2px" }}>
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
                    <span>Create Coupon</span>
                  </button>
                </li>
              </ul>
            )}
          </li>

          {/* 6. REGISTERED USERS */}
          <li style={{ marginTop: "2px" }}>
            <button
              type="button"
              className={`sidebar-item-btn ${isUsersActive ? "active-primary" : ""}`}
              onClick={() => setCurrentView("users")}
              title="Registered Users & Live Sessions"
            >
              <div className="sidebar-item-left">
                <i className="bi bi-people-fill sidebar-icon" />
                {!isSidebarCollapsed && <span>Registered Users</span>}
              </div>
            </button>
          </li>

          {/* 7. QUERIES & ENQUIRIES */}
          <li style={{ marginTop: "2px" }}>
            <button
              type="button"
              className={`sidebar-item-btn ${isEnquiriesActive ? "active-primary" : ""}`}
              onClick={() => setCurrentView("enquiries")}
              title="Customer Queries & Agent Assignment"
            >
              <div className="sidebar-item-left">
                <i className="bi bi-chat-left-text-fill sidebar-icon" />
                {!isSidebarCollapsed && <span>Queries & Enquiries</span>}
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
