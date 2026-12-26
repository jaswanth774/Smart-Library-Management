import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Students() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    name: "",
    rollNumber: "",
    email: "",
    department: "",
    status: "Active",
  });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchStudents = async (query = "") => {
    try {
      const { data } = await api.get(`/students?search=${encodeURIComponent(query)}`);
      setStudents(data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch students");
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      if (editingId) {
        await api.put(`/students/${editingId}`, form);
        setSuccess("Student updated");
        setEditingId(null);
      } else {
        await api.post("/students", form);
        setSuccess("Student registered");
      }
      setForm({ name: "", rollNumber: "", email: "", department: "", status: "Active" });
      fetchStudents(search);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save student");
    }
  };

  const handleEdit = (s) => {
    setEditingId(s._id);
    setForm({
      name: s.name,
      rollNumber: s.rollNumber,
      email: s.email,
      department: s.department,
      status: s.status,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this student?")) return;
    setError("");
    setSuccess("");
    try {
      await api.delete(`/students/${id}`);
      setSuccess("Student deleted");
      fetchStudents(search);
    } catch (err) {
      setError(err.response?.data?.message || "Cannot delete student");
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Students Management</h1>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}

      <div className="card">
        <h3 style={{ marginBottom: "12px" }}>{editingId ? "Edit Student" : "Register Student"}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <input
              placeholder="Student Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <input
              placeholder="Roll Number (e.g. 22CS101)"
              value={form.rollNumber}
              onChange={(e) => setForm({ ...form, rollNumber: e.target.value })}
              required
            />
            <input
              type="email"
              placeholder="Email Address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            <input
              placeholder="Department (e.g. CSE, ECE)"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              required
            />
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <button type="submit" className="btn-primary">
              {editingId ? "Update Student" : "Add Student"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setEditingId(null);
                  setForm({ name: "", rollNumber: "", email: "", department: "", status: "Active" });
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <input
          style={{ marginBottom: "14px" }}
          placeholder="Search by name, roll number, or department..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            fetchStudents(e.target.value);
          }}
        />
        <table>
          <thead>
            <tr>
              <th>Roll No</th>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s._id}>
                <td><strong>{s.rollNumber}</strong></td>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td>{s.department}</td>
                <td>
                  <span className={`badge ${s.status === "Active" ? "badge-returned" : "badge-overdue"}`}>
                    {s.status}
                  </span>
                </td>
                <td style={{ display: "flex", gap: "8px" }}>
                  <button className="btn-secondary" onClick={() => handleEdit(s)}>Edit</button>
                  <button className="btn-danger" onClick={() => handleDelete(s._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
