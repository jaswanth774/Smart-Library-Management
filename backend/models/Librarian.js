const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const librarianSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Librarian name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: [true, "Password is required"],
    },
    role: {
      type: String,
      default: "librarian",
    },
  },
  { timestamps: true }
);

librarianSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.passwordHash);
};

module.exports = mongoose.model("Librarian", librarianSchema);
