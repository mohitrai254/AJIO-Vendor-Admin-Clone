// backend/server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const path = require("path");

const app = express();

// CORS - allow frontend origin from env or default Vite dev origin
const FRONTEND_ORIGIN = process.env.FRONTEND_URL || "http://localhost:5173";
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (origin === FRONTEND_ORIGIN) return cb(null, true);
      return cb(new Error("Not allowed by CORS"), false);
    },
    credentials: true,
  })
);

// body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// health check
app.get("/health", (req, res) => res.json({ ok: true }));

// load routes and middleware with defensive checks
let authRoutes;
let productRoutes;
let orderRoutes;
let vendorRoutes;
let userRoutes;
let authModule;

try {
  authRoutes = require("./routes/auth");
} catch (err) {
  console.error("Failed to load ./routes/auth:", err.message);
}

try {
  productRoutes = require("./routes/products");
} catch (err) {
  console.error("Failed to load ./routes/products:", err.message);
}

try {
  orderRoutes = require("./routes/orders");
} catch (err) {
  console.error("Failed to load ./routes/orders:", err.message);
}

try {
  vendorRoutes = require("./routes/vendors");
} catch (err) {
  console.error("Failed to load ./routes/vendors:", err.message);
}

try {
  userRoutes = require("./routes/users");
} catch (err) {
  console.error("Failed to load ./routes/users:", err.message);
}

try {
  authModule = require("./middleware/auth");
} catch (err) {
  console.error("Failed to load ./middleware/auth:", err.message);
}

// mount auth routes (no auth required)
if (authRoutes) {
  app.use("/api/auth", authRoutes);
} else {
  console.warn("authRoutes not mounted - check ./routes/auth export");
}

// mount products with optionalAuth so public callers only see approved products
if (
  authModule &&
  typeof authModule.optionalAuth === "function" &&
  productRoutes
) {
  app.use("/api/products", authModule.optionalAuth, productRoutes);
} else {
  console.warn("productRoutes not mounted - check ./routes/products export");
}

// mount protected routes with requireAuth
if (authModule && typeof authModule.requireAuth === "function") {
  const requireAuth = authModule.requireAuth;

  if (orderRoutes) {
    app.use("/api/orders", requireAuth, orderRoutes);
  } else {
    console.warn("orderRoutes not mounted - check ./routes/orders export");
  }

  if (vendorRoutes) {
    app.use("/api/vendors", requireAuth, vendorRoutes);
  } else {
    console.warn("vendorRoutes not mounted - check ./routes/vendors export");
  }

  if (userRoutes) {
    app.use("/api/users", requireAuth, userRoutes);
  } else {
    console.warn("userRoutes not mounted - check ./routes/users export");
  }
} else {
  console.warn(
    "requireAuth not available - some protected routes not mounted."
  );
}

// generic error handler (returns JSON)
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err && err.message ? err.message : err);
  res.status(500).json({ message: err?.message || "Server error" });
});

// start server and connect to MongoDB
const start = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      console.error("MONGO_URI not set in environment");
      process.exit(1);
    }
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("Mongo connected");

    const port = process.env.PORT || 5000;
    app.listen(port, () =>
      console.log(
        `Server started on ${port} (frontend origin: ${FRONTEND_ORIGIN})`
      )
    );
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
};

start();
