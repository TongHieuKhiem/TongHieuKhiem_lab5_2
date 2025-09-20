const express = require("express");
const User = require("../models/User");

const router = express.Router();

// Middleware: check if logged in
function isAuthenticated(req, res, next) {
  if (req.session.userId) return next();
  res.status(401).json({ message: "Unauthorized" });
}

// Register
router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = new User({ username, password });
    await user.save();
    res.status(201).json({ message: "User registered" });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user || !(await user.comparePassword(password))) {
    return res.status(400).json({ message: "Invalid credentials" });
  }
  req.session.userId = user._id;

  //Express-session will set a cookie named 'connect.sid' by default
  res.cookie("sessionId", req.sessionID, {
    httpOnly: true,
    secure: false, // đặt true nếu dùng HTTPS
    sameSite: "lax",
    maxAge: 1000 * 60 * 60,
  });

  res.json({ message: "Logged in successfully" });
});

// Logout
router.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) return res.status(500).json({ message: "Logout failed" });
    // Clear the cookie
    res.clearCookie("sessionId");
    // If you want to clear the default cookie as well
    res.clearCookie("connect.sid");
    res.json({ message: "Logged out successfully" });
  });
});

// Protected route
router.get("/profile", isAuthenticated, async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
    const user = await User.findById(req.session.userId).select("-password");
    res.json({ user });
});

module.exports = router;
