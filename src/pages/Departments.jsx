import { useEffect, useState } from "react";
import api from "../api/axios";
import "./Departments.css";

function Departments() {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const emptyForm = { name: "", code: "", description: "", manager: "" };
    const [form, setForm] = useState(emptyForm);
    const [formError, setFormError] = useState("");
    const [saving, setSaving] = useState(false);

   const canAddEdit = true;
const canDelete = true;

    useEffect(() => {
        fetchDepartments();
    }, []);

    const fetchDepartments = async () => {
        try {
            setLoading(true);
            const res = await api.get("/departments");
            setDepartments(res.data.data);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to load departments");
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
            if (editingId) {
                await api.put(`/departments/${editingId}`, form);
            } else {
                await api.post("/departments", form);
            }

            setForm(emptyForm);
            setShowForm(false);
            setEditingId(null);
            await fetchDepartments();
        } catch (err) {
            setFormError(err.response?.data?.message || "Operation failed");
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (dept) => {
        setForm({
            name: dept.name,
            code: dept.code,
            description: dept.description || "",
            manager: dept.manager || "",
        });
        setEditingId(dept._id);
        setShowForm(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this department?")) return;

        try {
            await api.delete(`/departments/${id}`);
            await fetchDepartments();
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

    if (loading) return <div className="dept-loading">Loading...</div>;
    if (error) return <div className="dept-error">{error}</div>;

    return (
        <div className="dept-container">
            <div className="dept-header">
                <h2>Departments</h2>
                {canAddEdit && (
                    <button
                        className="add-btn"
                        onClick={() => {
                            if (showForm) handleCancel();
                            else {
                                setShowForm(true);
                                setEditingId(null);
                                setForm(emptyForm);
                            }
                        }}
                    >
                        {showForm ? "Cancel" : "+ Add Department"}
                    </button>
                )}
            </div>

            {showForm && (
                <form className="dept-form" onSubmit={handleSubmit}>
                    <h3>{editingId ? "Edit Department" : "Add Department"}</h3>
                    <div className="form-grid">
                        <input
                            name="name"
                            placeholder="Department Name"
                            value={form.name}
                            onChange={handleChange}
                            required
                        />
                        <input
                            name="code"
                            placeholder="Code (IT, HR)"
                            value={form.code}
                            onChange={handleChange}
                            required
                        />
                        <input
                            name="description"
                            placeholder="Description"
                            value={form.description}
                            onChange={handleChange}
                        />
                        <input
                            name="manager"
                            placeholder="Manager Name"
                            value={form.manager}
                            onChange={handleChange}
                        />
                    </div>

                    {formError && <div className="error-message">{formError}</div>}

                    <button type="submit" className="submit-btn" disabled={saving}>
                        {saving ? "Saving..." : editingId ? "Update" : "Create"}
                    </button>
                </form>
            )}

            <table className="dept-table">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Code</th>
                        <th>Description</th>
                        <th>Manager</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {departments.map((d) => (
                        <tr key={d._id}>
                            <td>{d.name}</td>
                            <td>{d.code}</td>
                            <td>{d.description || "—"}</td>
                            <td>{d.manager || "—"}</td>
                            <td>
                                <div className="action-btns">
                                    {canAddEdit && (
                                        <button className="edit-btn" onClick={() => handleEdit(d)}>
                                            Edit
                                        </button>
                                    )}
                                    {canDelete && (
                                        <button
                                            className="delete-btn"
                                            onClick={() => handleDelete(d._id)}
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

            {departments.length === 0 && (
                <p className="no-dept">No departments found.</p>
            )}
        </div>
    );
}

export default Departments;