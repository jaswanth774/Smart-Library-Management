const Book = require("../models/Book");
const BorrowRecord = require("../models/BorrowRecord");

const getBooks = async (req, res) => {
  try {
    const { search, category } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { author: { $regex: search, $options: "i" } },
        { isbn: { $regex: search, $options: "i" } },
      ];
    }

    if (category && category !== "All") {
      query.category = { $regex: `^${category}$`, $options: "i" };
    }

    const books = await Book.find(query).sort({ createdAt: -1 });
    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createBook = async (req, res) => {
  try {
    const { title, author, isbn, category, totalCopies, availableCopies } = req.body;

    if (!title || !author || !isbn || !category || totalCopies === undefined) {
      return res.status(400).json({ message: "All book fields are required" });
    }

    const existingBook = await Book.findOne({ isbn: isbn.trim() });
    if (existingBook) {
      return res.status(400).json({ message: "A book with this ISBN already exists" });
    }

    const total = Number(totalCopies);
    const available = availableCopies !== undefined ? Number(availableCopies) : total;

    if (total < 1 || available < 0 || available > total) {
      return res.status(400).json({
        message: "Invalid copy counts: availableCopies must be between 0 and totalCopies",
      });
    }

    const book = await Book.create({
      title,
      author,
      isbn: isbn.trim(),
      category,
      totalCopies: total,
      availableCopies: available,
    });

    res.status(201).json(book);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    const { title, author, isbn, category, totalCopies, availableCopies } = req.body;

    if (isbn && isbn.trim() !== book.isbn) {
      const duplicate = await Book.findOne({ isbn: isbn.trim() });
      if (duplicate) {
        return res.status(400).json({ message: "Another book already uses this ISBN" });
      }
      book.isbn = isbn.trim();
    }

    const newTotal = totalCopies !== undefined ? Number(totalCopies) : book.totalCopies;
    const newAvailable = availableCopies !== undefined ? Number(availableCopies) : book.availableCopies;

    if (newTotal < 1 || newAvailable < 0 || newAvailable > newTotal) {
      return res.status(400).json({
        message: "Invalid copy counts: availableCopies must be between 0 and totalCopies",
      });
    }

    book.title = title || book.title;
    book.author = author || book.author;
    book.category = category || book.category;
    book.totalCopies = newTotal;
    book.availableCopies = newAvailable;

    const updatedBook = await book.save();
    res.status(200).json(updatedBook);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteBook = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }

    const activeBorrow = await BorrowRecord.findOne({
      book: book._id,
      status: { $in: ["Issued", "Overdue"] },
    });

    if (activeBorrow) {
      return res.status(400).json({
        message: "Cannot delete book while copies are currently issued to students",
      });
    }

    await book.deleteOne();
    res.status(200).json({ message: "Book deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getBooks, createBook, updateBook, deleteBook };
