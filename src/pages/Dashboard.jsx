import { useEffect, useState } from "react";
import api from "../api/axios";
import "./Dashboard.css";

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get("/dashboard/stats");
      setStats(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="dash-loading">Loading dashboard...</div>;
  if (error) return <div className="dash-error">{error}</div>;
  if (!stats) return null;

  return (
    <div className="dash-container">
      <h2 className="dash-title">Dashboard</h2>

      <div className="dash-cards">
        <div className="dash-card purple">
          <p>Total Employees</p>
          <h3>{stats.totalEmployees}</h3>
        </div>
        <div className="dash-card green">
          <p>Active Employees</p>
          <h3>{stats.activeEmployees}</h3>
        </div>
        <div className="dash-card blue">
          <p>Total Departments</p>
          <h3>{stats.totalDepartments}</h3>
        </div>
      </div>

      <div className="dash-grid">
        <div className="dash-panel">
          <h3>Department-wise Employees</h3>
          {stats.departmentWise.length === 0 ? (
            <p className="dash-empty">No data</p>
          ) : (
            <div className="dept-bars">
              {stats.departmentWise.map((d, i) => (
                <div key={i} className="dept-bar-row">
                  <span className="dept-bar-label">{d.department}</span>
                  <div className="dept-bar-track">
                    <div
                      className="dept-bar-fill"
                      style={{
                        width: `${
                          (d.count /
                            Math.max(
                              ...stats.departmentWise.map((x) => x.count)
                            )) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                  <span className="dept-bar-count">{d.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="dash-panel">
          <h3>Recent Employees</h3>
          {stats.recentEmployees.length === 0 ? (
            <p className="dash-empty">No employees yet</p>
          ) : (
            <ul className="recent-list">
              {stats.recentEmployees.map((emp) => (
                <li key={emp._id}>
                  <div>
                    <strong>{emp.name}</strong>
                    <small>{emp.designation}</small>
                  </div>
                  <span className="recent-dept">
                    {emp.department?.name || "—"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;