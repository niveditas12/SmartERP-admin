import { useState } from "react";
import Login from "./pages/Login";
import AdminLayout from "./layouts/AdminLayout";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import Departments from "./pages/Departments";
import Attendance from "./pages/Attendance";

function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("admin_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [page, setPage] = useState("dashboard");

  const handleLogin = (userData) => {
    setUser(userData);
    setPage("dashboard");
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_user");
    setUser(null);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <AdminLayout
      user={user}
      onLogout={handleLogout}
      activePage={page}
      setActivePage={setPage}
    >
      {page === "dashboard" && <Dashboard />}
      {page === "employees" && <Employees />}
      {page === "departments" && <Departments />}
      {page === "attendance" && <Attendance />}
    </AdminLayout>
  );
}

export default App;