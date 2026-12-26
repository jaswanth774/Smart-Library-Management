import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await api.get("/borrow/dashboard");
        setStats(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard");
      }
    };
    fetchStats();
  }, []);

  if (error) return <div className="alert-error">{error}</div>;
  if (!stats) return <p>Loading dashboard metrics...</p>;

  return (
    <div>
      <div className="page-header">
        <h1>Library Overview</h1>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <h4>Total Book Titles</h4>
          <p>{stats.totalTitles}</p>
        </div>
        <div className="stat-card">
          <h4>Total Copies</h4>
          <p>{stats.totalCopies}</p>
        </div>
        <div className="stat-card success">
          <h4>Available Copies</h4>
          <p>{stats.availableCopies}</p>
        </div>
        <div className="stat-card">
          <h4>Active Students</h4>
          <p>{stats.activeStudents}</p>
        </div>
        <div className="stat-card">
          <h4>Currently Issued</h4>
          <p>{stats.issuedBooks}</p>
        </div>
        <div className="stat-card danger">
          <h4>Overdue Books</h4>
          <p>{stats.overdueBooks}</p>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: "14px" }}>Recent Borrow & Return Activity</h3>
        {stats.recentActivity.length === 0 ? (
          <p style={{ color: "#6b7280" }}>No borrowing activity recorded yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Student</th>
                <th>Book</th>
                <th>Issue Date</th>
                <th>Due Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentActivity.map((item) => (
                <tr key={item._id}>
                  <td>{item.student?.name} ({item.student?.rollNumber})</td>
                  <td>{item.book?.title}</td>
                  <td>{new Date(item.issueDate).toLocaleDateString()}</td>
                  <td>{new Date(item.dueDate).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge badge-${item.status.toLowerCase()}`}>
                      {item.status}
                    </span>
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
