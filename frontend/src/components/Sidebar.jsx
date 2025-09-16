// src/components/Sidebar.jsx
import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/authContext";

export default function Sidebar() {
  const { role } = useAuth();

  return (
    <div className="w-60 bg-white border-r shadow-sm flex flex-col">
      <div className="p-4 font-bold text-xl border-b">Dashboard</div>
      <nav className="flex-1 p-4 space-y-2">
        {role === "admin" ? (
          <>
            <Link to="/admin" className="block p-2 rounded hover:bg-gray-100">
              Overview
            </Link>
            <Link
              to="/admin/vendors"
              className="block p-2 rounded hover:bg-gray-100"
            >
              Approve Vendors
            </Link>
            <Link
              to="/admin/products"
              className="block p-2 rounded hover:bg-gray-100"
            >
              Products
            </Link>
            <Link
              to="/admin/orders"
              className="block p-2 rounded hover:bg-gray-100"
            >
              Orders
            </Link>
            <Link
              to="/admin/users"
              className="block p-2 rounded hover:bg-gray-100"
            >
              Users
            </Link>
          </>
        ) : (
          <>
            <Link to="/vendor" className="block p-2 rounded hover:bg-gray-100">
              Dashboard
            </Link>
            <Link
              to="/vendor/products"
              className="block p-2 rounded hover:bg-gray-100"
            >
              Manage Products
            </Link>
            <Link
              to="/vendor/orders"
              className="block p-2 rounded hover:bg-gray-100"
            >
              Orders
            </Link>
          </>
        )}
      </nav>
    </div>
  );
}
