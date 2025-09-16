// src/pages/VendorDashboard.jsx
import React from "react";
import Layout from "../components/Layout";

export default function VendorDashboard() {
  return (
    <Layout>
      <h2 className="text-2xl font-bold mb-4">Vendor Dashboard</h2>
      <p className="text-gray-600">
        Here vendor can view orders, low stock products, best sellers, and
        manage products.
      </p>
    </Layout>
  );
}
