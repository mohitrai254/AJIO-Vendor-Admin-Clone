// backend/routes/users.js
const express = require("express");
const router = express.Router();
const User = require("../models/User");

// admin only
const ensureAdmin = (req, res, next) => {
  if (req.user?.role !== "admin")
    return res.status(403).json({ message: "Admin only" });
  next();
};

router.get("/", ensureAdmin, async (req, res) => {
  try {
    const q = req.query.q || "";
    const filter = q
      ? {
          $or: [
            { name: new RegExp(q, "i") },
            { email: new RegExp(q, "i") },
            { phone: new RegExp(q, "i") },
          ],
        }
      : {};
    const users = await User.find(filter).sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id", ensureAdmin, async (req, res) => {
  try {
    const u = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json({ user: u });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE user (admin only)
router.delete("/:id", ensureAdmin, async (req, res) => {
  try {
    const existing = await User.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "User not found" });

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "deleted" });
  } catch (err) {
    console.error("Failed to delete user:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
