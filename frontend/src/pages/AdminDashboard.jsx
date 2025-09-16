// src/pages/AdminDashboard.jsx
import React from "react";
import Layout from "../components/Layout";

export default function AdminDashboard() {
  return (
    <Layout>
      <h2 className="text-2xl font-bold mb-4">Admin Dashboard</h2>
      <p className="text-gray-600">
        Here admin can approve vendors, manage products, vendors, users, and
        orders.
      </p>
    </Layout>
  );
}
