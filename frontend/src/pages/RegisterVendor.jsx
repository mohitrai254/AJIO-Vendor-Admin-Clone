// src/pages/RegisterVendor.jsx
import React, { useState } from "react";
import { api } from "../api";
import { useNavigate } from "react-router-dom";

export default function RegisterVendor() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const onChange = (e) =>
    setForm((s) => ({ ...s, [e.target.name]: e.target.value }));

  const handleRegister = async () => {
    setLoading(true);
    setMsg("");
    try {
      await api.vendorRegister(form);
      setMsg("Registered — waiting for admin approval. You will be notified.");
      setTimeout(() => navigate("/"), 2000);
    } catch (err) {
      setMsg(err.body?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <div className="bg-white p-6 rounded-lg shadow-md w-96">
        <h2 className="text-lg font-bold mb-3">Vendor Registration</h2>
        {msg && <div className="text-sm mb-2">{msg}</div>}
        <input
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={onChange}
          className="w-full border px-3 py-2 mb-2 rounded"
        />
        <input
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={onChange}
          className="w-full border px-3 py-2 mb-2 rounded"
        />
        <input
          name="phone"
          placeholder="Phone"
          value={form.phone}
          onChange={onChange}
          className="w-full border px-3 py-2 mb-2 rounded"
        />
        <input
          name="password"
          placeholder="Password"
          type="password"
          value={form.password}
          onChange={onChange}
          className="w-full border px-3 py-2 mb-4 rounded"
        />
        <button
          onClick={handleRegister}
          disabled={loading}
          className="w-full bg-amber-600 text-white py-2 rounded"
        >
          {loading ? "Registering..." : "Register"}
        </button>
      </div>
    </div>
  );
}
