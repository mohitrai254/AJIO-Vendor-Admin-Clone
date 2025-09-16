// src/pages/LoginPage.jsx
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/authContext";
import { api } from "../api";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [step, setStep] = useState(1);
  const [username, setUsername] = useState("");
  const [role, setRole] = useState("vendor");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleNext = () => {
    setError("");
    if (!username) return setError("Username required");
    setStep(2);
  };

  const handleLogin = async () => {
    setError("");
    setLoading(true);
    try {
      if (role === "admin") {
        const res = await api.adminLogin(username.trim(), password);
        login("admin", {
          username: res.user?.username || username.trim(),
          token: res.token,
          id: res.user?.id || res.user?.username || "admin-local",
        });
        setTimeout(() => navigate("/admin"), 120);
      } else {
        const res = await api.vendorLogin(username.trim(), password);
        login("vendor", {
          username: res.user?.email || username.trim(),
          token: res.token,
          id: res.user?.id || res.user?._id || "vendor-local",
        });
        setTimeout(() => navigate("/vendor"), 120);
      }
    } catch (err) {
      console.error("Login error:", err);
      const msg = err?.body?.message || err?.message || "Login failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <div className="bg-white p-6 rounded-lg shadow-md w-96">
        <h1 className="text-xl font-bold mb-4 text-center">
          Admin / Vendor Login
        </h1>

        {error && <div className="text-red-600 text-sm mb-2">{error}</div>}

        {step === 1 && (
          <>
            <input
              type="text"
              placeholder={role === "admin" ? "Admin username" : "Vendor email"}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border px-3 py-2 mb-3 rounded"
            />

            <div className="flex gap-4 mb-4">
              <label className="flex items-center gap-1">
                <input
                  type="radio"
                  checked={role === "admin"}
                  onChange={() => setRole("admin")}
                />
                Admin
              </label>
              <label className="flex items-center gap-1">
                <input
                  type="radio"
                  checked={role === "vendor"}
                  onChange={() => setRole("vendor")}
                />
                Vendor
              </label>
            </div>

            <button
              onClick={handleNext}
              className="w-full bg-amber-600 text-white py-2 rounded"
            >
              Next
            </button>

            {/* Vendor Register Link */}
            {role === "vendor" && (
              <p className="text-center text-sm mt-3">
                New vendor?{" "}
                <Link
                  to="/vendor/register"
                  className="text-amber-600 hover:underline"
                >
                  Register here
                </Link>
              </p>
            )}
          </>
        )}

        {step === 2 && (
          <>
            <p className="text-sm mb-2">Hello, {username}</p>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border px-3 py-2 mb-3 rounded"
            />
            <button
              onClick={handleLogin}
              disabled={loading}
              className="w-full bg-amber-600 text-white py-2 rounded"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
