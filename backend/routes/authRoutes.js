const express = require("express");
const router = express.Router();
const {
  loginLibrarian,
  getMe,
  seedLibrarian,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

router.post("/login", loginLibrarian);
router.get("/me", protect, getMe);
router.post("/seed", seedLibrarian);

module.exports = router;
