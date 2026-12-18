import { useEffect, useState } from "react";
import api from "../api/axios";
import "./Employees.css";

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Search/filter/pagination states
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 5;

  const emptyForm = {
    employeeId: "",
    name: "",
    email: "",
    phone: "",
    department: "",
    designation: "",
    salary: "",
  };

  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

 const canAddEdit = true;
const canDelete = true;

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    fetchEmployees();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, deptFilter, statusFilter, page]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);

      const params = { page, limit };
      if (search) params.search = search;
      if (deptFilter) params.department = deptFilter;
      if (statusFilter) params.status = statusFilter;

      const res = await api.get("/employees", { params });

      setEmployees(res.data.data);
      setTotal(res.data.total);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load employees");
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const res = await api.get("/departments");
      setDepartments(res.data.data);
    } catch (err) {
      // ignore
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1); // naya search par page 1
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setSaving(true);

    try {
      const payload = { ...form, salary: Number(form.salary) };

      if (editingId) {
        await api.put(`/employees/${editingId}`, payload);
      } else {
        await api.post("/employees", payload);
      }

      setForm(emptyForm);
      setShowForm(false);
      setEditingId(null);
      await fetchEmployees();
    } catch (err) {
      setFormError(err.response?.data?.message || "Operation failed");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (emp) => {
    setForm({
      employeeId: emp.employeeId,
      name: emp.name,
      email: emp.email,
      phone: emp.phone,
      department: emp.department?._id || emp.department || "",
      designation: emp.designation,
      salary: emp.salary,
    });
    setEditingId(emp._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) return;

    try {
      await api.delete(`/employees/${id}`);
      await fetchEmployees();
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed");
    }
  };

  const handleCancel = () => {
    setForm(emptyForm);
    setShowForm(false);
    setEditingId(null);
    setFormError("");
  };

  return (
    <div className="employees-container">
      <div className="employees-header">
        <h2>Employees</h2>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <p>Total: {total}</p>
          {canAddEdit && (
            <button
              className="add-btn"
              onClick={() => {
                if (showForm) {
                  handleCancel();
                } else {
                  setShowForm(true);
                  setEditingId(null);
                  setForm(emptyForm);
                }
              }}
            >
              {showForm ? "Cancel" : "+ Add Employee"}
            </button>
          )}
        </div>
      </div>

      {showForm && (
        <form className="employee-form" onSubmit={handleSubmit}>
          <h3>{editingId ? "Edit Employee" : "Add Employee"}</h3>
          <div className="form-grid">
            <input
              name="employeeId"
              placeholder="Employee ID (EMP001)"
              value={form.employeeId}
              onChange={handleChange}
              required
            />
            <input
              name="name"
              placeholder="Full Name"
              value={form.name}
              onChange={handleChange}
              required
            />
            <input
              name="email"
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              required
            />
            <input
              name="phone"
              placeholder="Phone"
              value={form.phone}
              onChange={handleChange}
              required
            />
            <select
              name="department"
              value={form.department}
              onChange={handleChange}
              required
            >
              <option value="">Select Department</option>
              {departments.map((d) => (
                <option key={d._id} value={d._id}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
            <input
              name="designation"
              placeholder="Designation"
              value={form.designation}
              onChange={handleChange}
              required
            />
            <input
              name="salary"
              type="number"
              placeholder="Salary"
              value={form.salary}
              onChange={handleChange}
              required
            />
          </div>

          {formError && <div className="error-message">{formError}</div>}

          <div style={{ display: "flex", gap: 10 }}>
            <button type="submit" className="submit-btn" disabled={saving}>
              {saving
                ? "Saving..."
                : editingId
                ? "Update Employee"
                : "Create Employee"}
            </button>
            {editingId && (
              <button type="button" className="cancel-btn" onClick={handleCancel}>
                Cancel
              </button>
            )}
          </div>
        </form>
      )}

      {/* Search + Filters */}
      <div className="filters-bar">
        <input
          type="text"
          placeholder="Search by name, email, employeeId..."
          value={search}
          onChange={handleSearchChange}
          className="search-input"
        />

        <select
          value={deptFilter}
          onChange={(e) => {
            setDeptFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Departments</option>
          {departments.map((d) => (
            <option key={d._id} value={d._id}>
              {d.name}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>
      </div>

      {loading ? (
        <div className="employees-loading">Loading...</div>
      ) : error ? (
        <div className="employees-error">{error}</div>
      ) : (
        <>
          <table className="employees-table">
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Department</th>
                <th>Designation</th>
                <th>Salary</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp._id}>
                  <td>{emp.employeeId}</td>
                  <td>{emp.name}</td>
                  <td>{emp.email}</td>
                  <td>{emp.department?.name || "—"}</td>
                  <td>{emp.designation}</td>
                  <td>₹{emp.salary}</td>
                  <td>
                    <span
                      className={`status-badge ${
                        emp.status === "Active" ? "active" : "inactive"
                      }`}
                    >
                      {emp.status}
                    </span>
                  </td>
                  <td>
                    <div className="action-btns">
                      {canAddEdit && (
                        <button
                          className="edit-btn"
                          onClick={() => handleEdit(emp)}
                        >
                          Edit
                        </button>
                      )}
                      {canDelete && (
                        <button
                          className="delete-btn"
                          onClick={() => handleDelete(emp._id)}
                        >
                          Delete
                        </button>
                      )}
                      {!canAddEdit && !canDelete && (
                        <span style={{ color: "#aaa", fontSize: 13 }}>—</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {employees.length === 0 && (
            <p className="no-employees">No employees found.</p>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Prev
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Employees;