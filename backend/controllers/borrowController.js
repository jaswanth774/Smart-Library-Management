const Book = require("../models/Book");
const Student = require("../models/Student");
const BorrowRecord = require("../models/BorrowRecord");

const refreshOverdueStatuses = async () => {
  const now = new Date();
  await BorrowRecord.updateMany(
    {
      status: "Issued",
      dueDate: { $lt: now },
    },
    { $set: { status: "Overdue" } }
  );
};

const issueBook = async (req, res) => {
  try {
    const { studentId, bookId, issueDate, dueDate } = req.body;

    if (!studentId || !bookId || !dueDate) {
      return res.status(400).json({ message: "Student, book, and due date are required" });
    }

    const issue = issueDate ? new Date(issueDate) : new Date();
    const due = new Date(dueDate);

    if (due < issue) {
      return res.status(400).json({ message: "Due date cannot be earlier than issue date" });
    }

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }
    if (student.status !== "Active") {
      return res.status(400).json({ message: "Cannot issue book to an inactive student" });
    }

    const book = await Book.findById(bookId);
    if (!book) {
      return res.status(404).json({ message: "Book not found" });
    }
    if (book.availableCopies <= 0) {
      return res.status(400).json({ message: "No available copies left for this book" });
    }

    const record = await BorrowRecord.create({
      student: student._id,
      book: book._id,
      issueDate: issue,
      dueDate: due,
      status: due < new Date() ? "Overdue" : "Issued",
    });

    book.availableCopies -= 1;
    await book.save();

    const populatedRecord = await BorrowRecord.findById(record._id)
      .populate("student", "name rollNumber department")
      .populate("book", "title author isbn");

    res.status(201).json(populatedRecord);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const returnBook = async (req, res) => {
  try {
    const record = await BorrowRecord.findById(req.params.id);
    if (!record) {
      return res.status(404).json({ message: "Borrow record not found" });
    }

    if (record.status === "Returned") {
      return res.status(400).json({ message: "This book has already been returned" });
    }

    record.status = "Returned";
    record.returnDate = new Date();
    await record.save();

    const book = await Book.findById(record.book);
    if (book && book.availableCopies < book.totalCopies) {
      book.availableCopies += 1;
      await book.save();
    }

    const updatedRecord = await BorrowRecord.findById(record._id)
      .populate("student", "name rollNumber department")
      .populate("book", "title author isbn");

    res.status(200).json(updatedRecord);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getBorrowRecords = async (req, res) => {
  try {
    await refreshOverdueStatuses();

    const { status } = req.query;
    const query = {};
    if (status && status !== "All") {
      query.status = status;
    }

    const records = await BorrowRecord.find(query)
      .populate("student", "name rollNumber department email")
      .populate("book", "title author isbn category")
      .sort({ createdAt: -1 });

    res.status(200).json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getOverdueRecords = async (req, res) => {
  try {
    await refreshOverdueStatuses();

    const overdue = await BorrowRecord.find({ status: "Overdue" })
      .populate("student", "name rollNumber department email")
      .populate("book", "title author isbn")
      .sort({ dueDate: 1 });

    res.status(200).json(overdue);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    await refreshOverdueStatuses();

    const books = await Book.find();
    const totalTitles = books.length;
    const totalCopies = books.reduce((sum, b) => sum + b.totalCopies, 0);
    const availableCopies = books.reduce((sum, b) => sum + b.availableCopies, 0);

    const activeStudents = await Student.countDocuments({ status: "Active" });
    const issuedBooks = await BorrowRecord.countDocuments({ status: { $in: ["Issued", "Overdue"] } });
    const overdueBooks = await BorrowRecord.countDocuments({ status: "Overdue" });

    const recentActivity = await BorrowRecord.find()
      .populate("student", "name rollNumber")
      .populate("book", "title isbn")
      .sort({ updatedAt: -1 })
      .limit(5);

    res.status(200).json({
      totalTitles,
      totalCopies,
      availableCopies,
      activeStudents,
      issuedBooks,
      overdueBooks,
      recentActivity,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  issueBook,
  returnBook,
  getBorrowRecords,
  getOverdueRecords,
  getDashboardStats,
};
