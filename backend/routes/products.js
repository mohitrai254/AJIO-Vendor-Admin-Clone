// backend/routes/products.js
const express = require("express");
const router = express.Router();
const Product = require("../models/Product");

// helper to ensure admin
const ensureAdmin = (req, res, next) => {
  if (req.user?.role !== "admin")
    return res.status(403).json({ message: "Admin only" });
  next();
};

/**
 * GET /api/products
 *
 * Behavior:
 * - Admin (req.user.role === 'admin'):
 *     - sees all products
 *     - ?pending=true => returns products where approved === false && rejected !== true
 * - Vendor (req.user.role === 'vendor'):
 *     - sees only their own products (both pending and approved)
 * - Public (no req.user):
 *     - sees only approved products (approved === true)
 *
 * Supports q for name/brand/productId search.
 */
router.get("/", async (req, res) => {
  try {
    const q = req.query.q || "";
    const pending = req.query.pending === "true";
    const filter = {};

    if (req.user?.role === "admin") {
      if (pending) {
        // admin wants pending vendor submissions (not rejected)
        filter.approved = false;
        filter.rejected = { $ne: true };
      }
      // else admin sees everything (no additional filter)
    } else if (req.user?.role === "vendor") {
      // vendor sees only his/her products
      filter.vendorId = req.user.id;
    } else {
      // public users see only approved products
      filter.approved = true;
    }

    if (q) {
      filter.$or = [
        { name: new RegExp(q, "i") },
        { brand: new RegExp(q, "i") },
        { productId: new RegExp(q, "i") },
      ];
    }

    const products = await Product.find(filter).sort({ updatedAt: -1 });
    res.json({ products });
  } catch (err) {
    console.error("List products error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * POST /api/products
 * - Admin-created products are approved immediately.
 * - Vendor-created products are set approved=false and vendorId set.
 * Requires req.user (this route should be mounted behind auth middleware).
 */
router.post("/", async (req, res) => {
  try {
    const body = { ...(req.body || {}) };

    if (req.user?.role === "admin") {
      body.approved = true;
      body.rejected = false;
    } else if (req.user?.role === "vendor") {
      // ensure vendor can't force approval
      body.approved = false;
      body.rejected = false;
      body.vendorId = req.user.id;
      delete body.approved; // ensure we don't accidentally accept vendor-provided approved
    } else {
      return res.status(403).json({ message: "Auth required" });
    }

    const p = await Product.create(body);
    res.json({ product: p });
  } catch (err) {
    console.error("Create product error:", err);
    if (err.code === 11000)
      return res.status(400).json({ message: "Duplicate productId" });
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * PUT /api/products/:id
 * - Admin or vendor can update (vendors only if they own it).
 * - Vendor updates set approved=false so admin must re-approve.
 */
router.put("/:id", async (req, res) => {
  try {
    const body = { ...(req.body || {}) };

    if (req.user?.role === "vendor") {
      const existing = await Product.findById(req.params.id);
      if (!existing)
        return res.status(404).json({ message: "Product not found" });
      if (
        !existing.vendorId ||
        existing.vendorId.toString() !== req.user.id.toString()
      ) {
        return res.status(403).json({ message: "Not allowed" });
      }
      // vendor edits require re-approval
      body.approved = false;
      body.rejected = false;
    }

    const p = await Product.findByIdAndUpdate(req.params.id, body, {
      new: true,
    });
    if (!p) return res.status(404).json({ message: "Product not found" });
    res.json({ product: p });
  } catch (err) {
    console.error("Update product error:", err);
    if (err.code === 11000)
      return res.status(400).json({ message: "Duplicate productId" });
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * DELETE /api/products/:id
 * - Admin can delete any product; vendor can delete their own.
 */
router.delete("/:id", async (req, res) => {
  try {
    const existing = await Product.findById(req.params.id);
    if (!existing)
      return res.status(404).json({ message: "Product not found" });

    if (req.user?.role === "vendor") {
      if (
        !existing.vendorId ||
        existing.vendorId.toString() !== req.user.id.toString()
      ) {
        return res.status(403).json({ message: "Not allowed" });
      }
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "deleted" });
  } catch (err) {
    console.error("Delete product error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * PUT /api/products/:id/approve
 * Admin approves a pending product
 */
router.put("/:id/approve", ensureAdmin, async (req, res) => {
  try {
    const p = await Product.findByIdAndUpdate(
      req.params.id,
      { approved: true, rejected: false },
      { new: true }
    );
    if (!p) return res.status(404).json({ message: "Product not found" });
    res.json({ product: p });
  } catch (err) {
    console.error("Approve error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

/**
 * PUT /api/products/:id/reject
 *
 * Current behavior: delete the product when admin rejects (keeps storefront clean).
 * If you prefer to mark as rejected (audit), swap to the commented alternative.
 */
router.put("/:id/reject", ensureAdmin, async (req, res) => {
  try {
    // Option A: delete product on reject
    const p = await Product.findByIdAndDelete(req.params.id);
    if (!p) return res.status(404).json({ message: "Product not found" });
    return res.json({ message: "product rejected and deleted" });

    // Option B: keep product but mark rejected:
    // const p = await Product.findByIdAndUpdate(
    //   req.params.id,
    //   { approved: false, rejected: true },
    //   { new: true }
    // );
    // res.json({ product: p });
  } catch (err) {
    console.error("Reject error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
