// backend/routes/vendors.js
const express = require("express");
const router = express.Router();
const Vendor = require("../models/Vendor");

// middleware to allow only admin
const ensureAdmin = (req, res, next) => {
  if (req.user?.role !== "admin")
    return res.status(403).json({ message: "Admin only" });
  next();
};

// List vendors (supports ?q=)
router.get("/", ensureAdmin, async (req, res) => {
  try {
    const q = req.query.q || "";
    const filter = q
      ? { $or: [{ name: new RegExp(q, "i") }, { email: new RegExp(q, "i") }] }
      : {};
    const vendors = await Vendor.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ vendors });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Approve vendor
router.put("/:id/approve", ensureAdmin, async (req, res) => {
  try {
    const v = await Vendor.findByIdAndUpdate(
      req.params.id,
      { approved: true, rejected: false },
      { new: true }
    );
    res.json({ vendor: v });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Reject vendor (mark rejected; keep record)
router.put("/:id/reject", ensureAdmin, async (req, res) => {
  try {
    // Mark as rejected. You can also delete if you prefer.
    const v = await Vendor.findByIdAndUpdate(
      req.params.id,
      { approved: false, rejected: true },
      { new: true }
    );
    res.json({ vendor: v });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
