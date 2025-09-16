// backend/models/Order.js
const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
  orderId: String,
  amount: Number,
  currency: String,
  status: String, // placed, shipped, out_for_delivery, delivered
  paymentMethod: String,
  items: Array,
  shippingAddress: Object,
  paymentRaw: Object,
  txnId: String,
  user: Object,
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Order", orderSchema);
