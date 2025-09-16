// backend/models/Product.js
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    productId: { type: String, unique: true, index: true, sparse: true }, // unique product identifier (sparse so docs without productId won't conflict)
    name: { type: String, required: true },
    brand: { type: String, default: "" },
    price: { type: Number, default: 0 },
    rating: { type: Number, default: null },
    imageUrl: { type: String, default: "" },
    backImageUrl: { type: String, default: "" },
    sideImageUrl: { type: String, default: "" },
    category: { type: String, default: "" },
    categorySummary: { type: String, default: "" },
    stockQuantity: { type: Number, default: 0 },

    vendorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vendor",
      default: null,
    },

    // approval workflow
    approved: { type: Boolean, default: false }, // admin must approve vendor-submitted products
    rejected: { type: Boolean, default: false }, // admin rejection flag
  },
  {
    timestamps: true, // adds createdAt and updatedAt
  }
);

module.exports = mongoose.model("Product", productSchema);
