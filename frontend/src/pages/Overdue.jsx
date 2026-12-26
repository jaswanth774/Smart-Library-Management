import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Overdue() {
  const [overdue, setOverdue] = useState([]);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const fetchOverdue = async () => {
    try {
      const { data } = await api.get("/borrow/overdue");
      setOverdue(data);
    } catch (err) {
      setError("Failed to load overdue books");
    }
  };

  useEffect(() => {
    fetchOverdue();
  }, []);

  const handleReturn = async (id) => {
    try {
      await api.post(`/borrow/return/${id}`);
      setSuccess("Overdue book returned!");
      fetchOverdue();
    } catch (err) {
      setError(err.response?.data?.message || "Return failed");
    }
  };

  const getDaysOverdue = (dueDate) => {
    const diff = Math.floor((Date.now() - new Date(dueDate).getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? diff : 1;
  };

  return (
    <div>
      <div className="page-header">
        <h1 style={{ color: "#dc2626" }}>Overdue Books Alert</h1>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}

      <div className="card">
        {overdue.length === 0 ? (
          <p style={{ color: "#16a34a", fontWeight: 600 }}>No overdue books right now!</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Contact</th>
                <th>Book Title</th>
                <th>Due Date</th>
                <th>Days Overdue</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {overdue.map((item) => (
                <tr key={item._id}>
                  <td><strong>{item.student?.name}</strong> ({item.student?.rollNumber})</td>
                  <td>{item.student?.email}</td>
                  <td>{item.book?.title}</td>
                  <td>{new Date(item.dueDate).toLocaleDateString()}</td>
                  <td>
                    <span className="badge badge-overdue">
                      {getDaysOverdue(item.dueDate)} day(s) late
                    </span>
                  </td>
                  <td>
                    <button className="btn-success" onClick={() => handleReturn(item._id)}>
                      Collect Return
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
