// backend/models/User.js
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  phone: String,
  email: String,
  name: String,
  role: { type: String, default: "customer" },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("User", userSchema);
