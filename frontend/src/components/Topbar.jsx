// src/components/Topbar.jsx
import React from "react";
import { useAuth } from "../context/authContext";
import { useNavigate } from "react-router-dom";

export default function Topbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <header className="bg-white border-b px-6 py-3 flex justify-between items-center">
      <h1 className="text-lg font-bold text-gray-700">
        Welcome, {user?.name || user?.username || user?.email || "User"}
      </h1>
      <div>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-3 py-1 rounded"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
