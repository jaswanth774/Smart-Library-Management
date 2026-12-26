const express = require("express");
const router = express.Router();
const {
  issueBook,
  returnBook,
  getBorrowRecords,
  getOverdueRecords,
  getDashboardStats,
} = require("../controllers/borrowController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getBorrowRecords);
router.get("/overdue", protect, getOverdueRecords);
router.get("/dashboard", protect, getDashboardStats);
router.post("/issue", protect, issueBook);
router.post("/return/:id", protect, returnBook);

module.exports = router;
