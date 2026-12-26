import { useEffect, useState } from "react";
import api from "../api/axios";

export default function BorrowHistory() {
  const [records, setRecords] = useState([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchRecords = async (status = "All") => {
    try {
      const { data } = await api.get(`/borrow?status=${status}`);
      setRecords(data);
    } catch (err) {
      setError("Failed to fetch borrow records");
    }
  };

  useEffect(() => {
    fetchRecords(statusFilter);
  }, [statusFilter]);

  const handleReturn = async (id) => {
    setError("");
    setSuccess("");
    try {
      await api.post(`/borrow/return/${id}`);
      setSuccess("Book returned successfully! Stock incremented.");
      fetchRecords(statusFilter);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to return book");
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Return Books & Borrowing History</h1>
        <select
          style={{ width: "180px" }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="All">All Records</option>
          <option value="Issued">Issued</option>
          <option value="Overdue">Overdue</option>
          <option value="Returned">Returned</option>
        </select>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}

      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Book</th>
              <th>Issue Date</th>
              <th>Due Date</th>
              <th>Return Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r) => (
              <tr key={r._id}>
                <td>{r.student?.name} ({r.student?.rollNumber})</td>
                <td>{r.book?.title}</td>
                <td>{new Date(r.issueDate).toLocaleDateString()}</td>
                <td>{new Date(r.dueDate).toLocaleDateString()}</td>
                <td>{r.returnDate ? new Date(r.returnDate).toLocaleDateString() : "-"}</td>
                <td>
                  <span className={`badge badge-${r.status.toLowerCase()}`}>
                    {r.status}
                  </span>
                </td>
                <td>
                  {r.status !== "Returned" ? (
                    <button className="btn-success" onClick={() => handleReturn(r._id)}>
                      Mark Returned
                    </button>
                  ) : (
                    <span style={{ color: "#6b7280", fontSize: "0.85rem" }}>Completed</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
