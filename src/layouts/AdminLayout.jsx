import { useState } from "react";
import "./AdminLayout.css";

function AdminLayout({ user, onLogout, children, activePage, setActivePage }) {
  const menuItems = [
    { key: "dashboard", label: "Dashboard", icon: "📊" },
    { key: "employees", label: "Employees", icon: "👥" },
    { key: "departments", label: "Departments", icon: "🏢" },
    { key: "attendance", label: "Attendance", icon: "📅" },
  ];

  const handleLogoutClick = () => {
  if (window.confirm("Are you sure you want to logout?")) {
    onLogout();
  }
};

  return (
    <div className="admin-shell">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="sidebar-brand">
          <span className="brand-logo">⚡</span>
          <span>SmartERP</span>
          <small>Admin</small>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <button
              key={item.key}
              className={`sidebar-item ${
                activePage === item.key ? "active" : ""
              }`}
              onClick={() => setActivePage(item.key)}
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main area */}
      <div className="admin-main">
        {/* Topbar */}
        <header className="admin-topbar">
          <h3>Admin Panel</h3>
          <div className="topbar-right">
            <span className="topbar-user">
              {user.name} ({user.role})
            </span>
       <button className="logout-btn" onClick={handleLogoutClick}>
  Logout
</button>
          </div>
        </header>

        {/* Content */}
        <main className="admin-content">{children}</main>
      </div>
    </div>
  );
}

export default AdminLayout;