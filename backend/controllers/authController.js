const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const Librarian = require("../models/Librarian");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1d" });
};

// @desc    Login librarian
// @route   POST /api/auth/login
const loginLibrarian = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Please provide email and password" });
    }

    const librarian = await Librarian.findOne({ email: email.toLowerCase() });

    if (librarian && (await librarian.matchPassword(password))) {
      return res.status(200).json({
        _id: librarian._id,
        name: librarian.name,
        email: librarian.email,
        role: librarian.role,
        token: generateToken(librarian._id),
      });
    } else {
      return res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get logged-in librarian profile
// @route   GET /api/auth/me
const getMe = async (req, res) => {
  res.status(200).json(req.librarian);
};

// @desc    Seed initial demo librarian if none exists
// @route   POST /api/auth/seed
const seedLibrarian = async (req, res) => {
  try {
    const existing = await Librarian.findOne({ email: "admin@library.com" });
    if (existing) {
      return res.status(200).json({
        message: "Demo librarian already exists",
        email: "admin@library.com",
        password: "Password@123",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash("Password@123", salt);

    const librarian = await Librarian.create({
      name: "Head Librarian",
      email: "admin@library.com",
      passwordHash,
    });

    res.status(201).json({
      message: "Demo librarian created successfully",
      email: librarian.email,
      password: "Password@123",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { loginLibrarian, getMe, seedLibrarian };
