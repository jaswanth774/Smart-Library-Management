const jwt = require("jsonwebtoken");
const Librarian = require("../models/Librarian");

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      req.librarian = await Librarian.findById(decoded.id).select("-passwordHash");
      if (!req.librarian) {
        return res.status(401).json({ message: "Not authorized, librarian not found" });
      }
      next();
    } catch (error) {
      return res.status(401).json({ message: "Not authorized, invalid token" });
    }
  } else {
    return res.status(401).json({ message: "Not authorized, no token provided" });
  }
};

module.exports = { protect };
