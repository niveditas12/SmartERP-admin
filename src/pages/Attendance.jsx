import { useEffect, useState } from "react";
import api from "../api/axios";
import "./Attendance.css";

function Attendance() {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState({
    employee: "",
    date: "",
    status: "Present",
    checkIn: "",
    checkOut: "",
    remarks: "",
  });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const [dateFilter, setDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  useEffect(() => {
    fetchEmployees();
  }, []);

  useEffect(() => {
    fetchAttendance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateFilter, statusFilter]);

  const fetchEmployees = async () => {
    try {
      const res = await api.get("/employees", { params: { limit: 100 } });
      setEmployees(res.data.data);
    } catch (err) {
      // ignore
    }
  };

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const params = {};
      if (dateFilter) params.date = dateFilter;
      if (statusFilter) params.status = statusFilter;

      const res = await api.get("/attendance", { params });
      setRecords(res.data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load attendance");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);

    try {
      await api.post("/attendance", form);
      setForm({
        employee: "",
        date: "",
        status: "Present",
        checkIn: "",
        checkOut: "",
        remarks: "",
      });
      setShowForm(false);
      await fetchAttendance();
    } catch (err) {
      setFormError(err.response?.data?.message || "Operation failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this attendance record?")) return;

    try {
      await api.delete(`/attendance/${id}`);
      await fetchAttendance();
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <div className="att-container">
      <div className="att-header">
        <h2>Attendance</h2>
        <button
          className="add-btn"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Cancel" : "+ Mark Attendance"}
        </button>
      </div>

      {showForm && (
        <form className="att-form" onSubmit={handleSubmit}>
          <h3>Mark Attendance</h3>
          <div className="form-grid">
            <select
              name="employee"
              value={form.employee}
              onChange={handleChange}
              required
            >
              <option value="">Select Employee</option>
              {employees.map((emp) => (
                <option key={emp._id} value={emp._id}>
                  {emp.name} ({emp.employeeId})
                </option>
              ))}
            </select>
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              required
            />
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
            >
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Leave">Leave</option>
              <option value="Half-Day">Half-Day</option>
            </select>
            <input
              name="checkIn"
              placeholder="Check In (09:15)"
              value={form.checkIn}
              onChange={handleChange}
            />
            <input
              name="checkOut"
              placeholder="Check Out (18:30)"
              value={form.checkOut}
              onChange={handleChange}
            />
            <input
              name="remarks"
              placeholder="Remarks"
              value={form.remarks}
              onChange={handleChange}
            />
          </div>

          {formError && <div className="error-message">{formError}</div>}

          <button type="submit" className="submit-btn" disabled={saving}>
            {saving ? "Saving..." : "Save Attendance"}
          </button>
        </form>
      )}

      <div className="filters-bar">
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Status</option>
          <option value="Present">Present</option>
          <option value="Absent">Absent</option>
          <option value="Leave">Leave</option>
          <option value="Half-Day">Half-Day</option>
        </select>
      </div>

      {loading ? (
        <div className="att-loading">Loading...</div>
      ) : error ? (
        <div className="att-error">{error}</div>
      ) : (
        <table className="att-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Date</th>
              <th>Status</th>
              <th>Check In</th>
              <th>Check Out</th>
              <th>Remarks</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r._id}>
                <td>
                  {r.employee?.name || "—"}
                  <br />
                  <small>{r.employee?.employeeId}</small>
                </td>
                <td>{new Date(r.date).toLocaleDateString()}</td>
                <td>
                  <span className={`att-badge ${r.status.toLowerCase()}`}>
                    {r.status}
                  </span>
                </td>
                <td>{r.checkIn || "—"}</td>
                <td>{r.checkOut || "—"}</td>
                <td>{r.remarks || "—"}</td>
                <td>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(r._id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {!loading && !error && records.length === 0 && (
        <p className="att-empty">No attendance records found.</p>
      )}
    </div>
  );
}

export default Attendance;