import { useState } from "react";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import PackagesView from "../components/PackagesView";
import "../styles/AdminLayout.css";

function Template() {
  // Default to "add-package" view to match screenshot exactly
  const [currentView, setCurrentView] = useState("add-package");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className="admin-layout-wrapper">
      {/* Sidebar with only Packages page & toggle button */}
      <Sidebar
        currentView={currentView}
        setCurrentView={setCurrentView}
        isSidebarCollapsed={isSidebarCollapsed}
        setIsSidebarCollapsed={setIsSidebarCollapsed}
      />

      {/* Main Admin Section */}
      <div className={`admin-main-container ${isSidebarCollapsed ? "sidebar-collapsed" : ""}`}>
        {/* Top Navbar */}
        <Navbar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
        />

        {/* Dynamic Content Area: Packages */}
        <main className="admin-content-area">
          <PackagesView
            currentView={currentView}
            setCurrentView={setCurrentView}
            searchQuery={searchQuery}
          />
        </main>
      </div>
    </div>
  );
}

export default Template;
