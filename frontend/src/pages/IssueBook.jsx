import { useEffect, useState } from "react";
import api from "../api/axios";

export default function IssueBook() {
  const [students, setStudents] = useState([]);
  const [books, setBooks] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [bookId, setBookId] = useState("");
  const [issueDate, setIssueDate] = useState(new Date().toISOString().split("T")[0]);
  const [dueDate, setDueDate] = useState(
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0]
  );
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadOptions = async () => {
    try {
      const [sRes, bRes] = await Promise.all([api.get("/students"), api.get("/books")]);
      setStudents(sRes.data.filter((s) => s.status === "Active"));
      setBooks(bRes.data);
    } catch (err) {
      setError("Failed to load students or books");
    }
  };

  useEffect(() => {
    loadOptions();
  }, []);

  const handleIssue = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await api.post("/borrow/issue", { studentId, bookId, issueDate, dueDate });
      setSuccess("Book issued successfully! Available copies updated.");
      setBookId("");
      loadOptions();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to issue book");
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Issue Book to Student</h1>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}

      <div className="card" style={{ maxWidth: "600px" }}>
        <form onSubmit={handleIssue} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div>
            <label style={{ fontSize: "0.88rem", fontWeight: 600 }}>Select Active Student</label>
            <select value={studentId} onChange={(e) => setStudentId(e.target.value)} required>
              <option value="">-- Choose Student --</option>
              {students.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.rollNumber} - {s.name} ({s.department})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ fontSize: "0.88rem", fontWeight: 600 }}>Select Book</label>
            <select value={bookId} onChange={(e) => setBookId(e.target.value)} required>
              <option value="">-- Choose Book --</option>
              {books.map((b) => (
                <option key={b._id} value={b._id} disabled={b.availableCopies === 0}>
                  {b.title} ({b.isbn}) — Available: {b.availableCopies}
                </option>
              ))}
            </select>
          </div>

          <div className="form-grid">
            <div>
              <label style={{ fontSize: "0.88rem", fontWeight: 600 }}>Issue Date</label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                required
              />
            </div>
            <div>
              <label style={{ fontSize: "0.88rem", fontWeight: 600 }}>Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn-primary">Confirm Book Issue</button>
        </form>
      </div>
    </div>
  );
}
