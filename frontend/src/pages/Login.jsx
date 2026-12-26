import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

export default function Login() {
  const [email, setEmail] = useState("admin@library.com");
  const [password, setPassword] = useState("Password@123");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem("library_token", data.token);
      localStorage.setItem("library_user", JSON.stringify(data));
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSeedAdmin = async () => {
    setError("");
    setInfo("");
    try {
      const { data } = await api.post("/auth/seed");
      setInfo(`${data.message} (${data.email} / ${data.password})`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to initialize demo admin");
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-box">
        <h2 style={{ marginBottom: "8px", color: "#1e293b" }}>Smart Library Login</h2>
        <p style={{ fontSize: "0.88rem", color: "#64748b", marginBottom: "20px" }}>
          Librarian Portal Access
        </p>

        {error && <div className="alert-error">{error}</div>}
        {info && <div className="alert-success">{info}</div>}

        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div>
            <label style={{ fontSize: "0.85rem", fontWeight: 600 }}>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label style={{ fontSize: "0.85rem", fontWeight: 600 }}>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <hr style={{ margin: "18px 0", borderColor: "#e2e8f0" }} />
        <button
          type="button"
          className="btn-secondary"
          style={{ width: "100%", fontSize: "0.82rem" }}
          onClick={handleSeedAdmin}
        >
          Initialize Demo Librarian Account
        </button>
      </div>
    </div>
  );
}
