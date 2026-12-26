import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Books from "./pages/Books";
import Students from "./pages/Students";
import IssueBook from "./pages/IssueBook";
import BorrowHistory from "./pages/BorrowHistory";
import Overdue from "./pages/Overdue";

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("library_token");
  if (!token) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/books" element={<ProtectedRoute><Books /></ProtectedRoute>} />
        <Route path="/students" element={<ProtectedRoute><Students /></ProtectedRoute>} />
        <Route path="/issue" element={<ProtectedRoute><IssueBook /></ProtectedRoute>} />
        <Route path="/borrow-history" element={<ProtectedRoute><BorrowHistory /></ProtectedRoute>} />
        <Route path="/overdue" element={<ProtectedRoute><Overdue /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}
