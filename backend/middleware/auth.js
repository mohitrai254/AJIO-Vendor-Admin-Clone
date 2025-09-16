// backend/middleware/auth.js
const jwt = require("jsonwebtoken");
const Vendor = require("../models/Vendor");

/**
 * Strict auth: requires Authorization header with valid JWT.
 * - sets req.user
 * - for vendor role: ensures vendor exists and is approved and sets req.vendor
 */
async function requireAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: "No token" });
  const parts = auth.split(" ");
  if (parts.length !== 2)
    return res.status(401).json({ message: "Invalid token" });
  const token = parts[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;

    if (payload.role === "vendor") {
      const vendor = await Vendor.findById(payload.id);
      if (!vendor) return res.status(403).json({ message: "Vendor not found" });
      if (!vendor.approved)
        return res.status(403).json({ message: "Vendor not approved" });
      req.vendor = vendor;
    }

    return next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

/**
 * Optional auth: if Authorization header present, validate it and set req.user.
 * If no header present, continue as unauthenticated (do NOT fail).
 * If token exists but invalid, return 401 (to avoid ambiguous behavior).
 */
async function optionalAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return next();

  const parts = auth.split(" ");
  if (parts.length !== 2)
    return res.status(401).json({ message: "Invalid token" });
  const token = parts[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;

    if (payload.role === "vendor") {
      const vendor = await Vendor.findById(payload.id);
      if (!vendor) return res.status(403).json({ message: "Vendor not found" });
      if (!vendor.approved)
        return res.status(403).json({ message: "Vendor not approved" });
      req.vendor = vendor;
    }

    return next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

module.exports = {
  requireAuth,
  optionalAuth,
};
