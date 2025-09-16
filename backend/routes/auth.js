// backend/routes/auth.js
const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Vendor = require("../models/Vendor");

// helper to sign JWT
function makeToken(payload) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    console.error(
      "JWT_SECRET not set in environment. Tokens will be unsigned."
    );
    throw new Error("JWT_SECRET not configured");
  }
  return jwt.sign(payload, secret, { expiresIn: "7d" });
}

// Vendor register
router.post("/vendor/register", async (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: "email & password required" });
  try {
    const existing = await Vendor.findOne({ email });
    if (existing) return res.status(400).json({ message: "Vendor exists" });
    const hash = await bcrypt.hash(password, 10);
    const vendor = await Vendor.create({
      name,
      email,
      phone,
      passwordHash: hash,
      approved: false,
    });
    return res.json({ message: "registered", vendorId: vendor._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Vendor login -> returns real JWT
router.post("/vendor/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    if (!email || !password)
      return res.status(400).json({ message: "email & password required" });

    const vendor = await Vendor.findOne({ email });
    if (!vendor) return res.status(400).json({ message: "Vendor not found" });

    const ok = await bcrypt.compare(password, vendor.passwordHash || "");
    if (!ok) return res.status(400).json({ message: "Invalid password" });

    if (!vendor.approved)
      return res.status(403).json({ message: "Vendor not approved by admin" });

    const token = makeToken({ id: vendor._id.toString(), role: "vendor" });
    return res.json({
      token,
      user: { name: vendor.name, email: vendor.email, id: vendor._id },
    });
  } catch (err) {
    console.error("Vendor login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Admin login -> returns real JWT
router.post("/admin/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    // fallback defaults for local dev
    const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "mohitrai";
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "HelloTest@123#";

    if (!username || !password)
      return res.status(400).json({ message: "username & password required" });

    // simple check (in production, use hashed secrets)
    if (
      username.trim().toLowerCase() === ADMIN_USERNAME.toLowerCase() &&
      password === ADMIN_PASSWORD
    ) {
      const token = makeToken({ id: username.trim(), role: "admin" });
      return res.json({ token, user: { username: username.trim() } });
    }

    return res.status(401).json({ message: "Invalid admin credentials" });
  } catch (err) {
    console.error("Admin login error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
