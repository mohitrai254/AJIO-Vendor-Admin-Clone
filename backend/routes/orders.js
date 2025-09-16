// backend/routes/orders.js
const express = require("express");
const router = express.Router();
const Order = require("../models/Order");

// list orders (admin & vendors), optionally search by orderId or user email
router.get("/", async (req, res) => {
  const q = req.query.q || "";
  const filter = q
    ? {
        $or: [
          { orderId: new RegExp(q, "i") },
          { "user.email": new RegExp(q, "i") },
        ],
      }
    : {};
  const orders = await Order.find(filter).sort({ createdAt: -1 });
  res.json({ orders });
});

router.put("/:id/status", async (req, res) => {
  const { status } = req.body;
  await Order.findByIdAndUpdate(req.params.id, { status });
  res.json({ message: "status updated" });
});

module.exports = router;
