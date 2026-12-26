import { useEffect, useState } from "react";
import api from "../api/axios";

export default function Books() {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({
    title: "",
    author: "",
    isbn: "",
    category: "",
    totalCopies: 1,
  });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchBooks = async (query = "") => {
    try {
      const { data } = await api.get(`/books?search=${encodeURIComponent(query)}`);
      setBooks(data);
    } catch (err) {
      setError(err.response?.data?.message || "Error fetching books");
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      if (editingId) {
        await api.put(`/books/${editingId}`, form);
        setSuccess("Book updated successfully");
        setEditingId(null);
      } else {
        await api.post("/books", { ...form, availableCopies: Number(form.totalCopies) });
        setSuccess("Book added successfully");
      }
      setForm({ title: "", author: "", isbn: "", category: "", totalCopies: 1 });
      fetchBooks(search);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save book");
    }
  };

  const handleEdit = (book) => {
    setEditingId(book._id);
    setForm({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      category: book.category,
      totalCopies: book.totalCopies,
      availableCopies: book.availableCopies,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this book?")) return;
    setError("");
    setSuccess("");
    try {
      await api.delete(`/books/${id}`);
      setSuccess("Book deleted");
      fetchBooks(search);
    } catch (err) {
      setError(err.response?.data?.message || "Cannot delete book");
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>Books Inventory</h1>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {success && <div className="alert-success">{success}</div>}

      <div className="card">
        <h3 style={{ marginBottom: "12px" }}>{editingId ? "Edit Book" : "Add New Book"}</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <input
              placeholder="Book Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
            <input
              placeholder="Author"
              value={form.author}
              onChange={(e) => setForm({ ...form, author: e.target.value })}
              required
            />
            <input
              placeholder="ISBN (e.g. 978-0132350884)"
              value={form.isbn}
              onChange={(e) => setForm({ ...form, isbn: e.target.value })}
              required
            />
            <input
              placeholder="Category (e.g. Computer Science)"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              required
            />
            <input
              type="number"
              min="1"
              placeholder="Total Copies"
              value={form.totalCopies}
              onChange={(e) => setForm({ ...form, totalCopies: e.target.value })}
              required
            />
            {editingId && (
              <input
                type="number"
                min="0"
                placeholder="Available Copies"
                value={form.availableCopies}
                onChange={(e) => setForm({ ...form, availableCopies: e.target.value })}
                required
              />
            )}
          </div>
          <div style={{ display: "flex", gap: "10px" }}>
            <button type="submit" className="btn-primary">
              {editingId ? "Update Book" : "Add Book"}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setEditingId(null);
                  setForm({ title: "", author: "", isbn: "", category: "", totalCopies: 1 });
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <div style={{ display: "flex", gap: "10px", marginBottom: "14px" }}>
          <input
            placeholder="Search by title, author, or ISBN..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              fetchBooks(e.target.value);
            }}
          />
        </div>

        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>ISBN</th>
              <th>Category</th>
              <th>Available / Total</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {books.map((book) => (
              <tr key={book._id}>
                <td><strong>{book.title}</strong></td>
                <td>{book.author}</td>
                <td>{book.isbn}</td>
                <td>{book.category}</td>
                <td>
                  <strong style={{ color: book.availableCopies === 0 ? "#dc2626" : "#16a34a" }}>
                    {book.availableCopies}
                  </strong>{" "}
                  / {book.totalCopies}
                </td>
                <td style={{ display: "flex", gap: "8px" }}>
                  <button className="btn-secondary" onClick={() => handleEdit(book)}>Edit</button>
                  <button className="btn-danger" onClick={() => handleDelete(book._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
