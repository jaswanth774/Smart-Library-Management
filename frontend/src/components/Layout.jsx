import { NavLink, useNavigate } from "react-router-dom";

export default function Layout({ children }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("library_user") || "{}");

  const handleLogout = () => {
    localStorage.removeItem("library_token");
    localStorage.removeItem("library_user");
    navigate("/login");
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div>
          <h2>Smart Library</h2>
          <nav className="nav-links">
            <NavLink to="/" end>Dashboard</NavLink>
            <NavLink to="/books">Books Inventory</NavLink>
            <NavLink to="/students">Students</NavLink>
            <NavLink to="/issue">Issue Book</NavLink>
            <NavLink to="/borrow-history">Return & History</NavLink>
            <NavLink to="/overdue">Overdue Books</NavLink>
          </nav>
        </div>

        <div>
          <p style={{ fontSize: "0.85rem", color: "#94a3b8", marginBottom: "10px" }}>
            Logged in as: <strong>{user.name || "Librarian"}</strong>
          </p>
          <button className="btn-danger" style={{ width: "100%" }} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>

      <main className="main-content">{children}</main>
    </div>
  );
}
