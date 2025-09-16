// src/context/authContext.jsx
import React, { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext();
const STORAGE_KEY = "authUser";

export function AuthProvider({ children }) {
  // initialize from localStorage (safe JSON parse)
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      console.error("auth: failed to parse localStorage", err);
      return null;
    }
  });

  useEffect(() => {
    // keep localStorage in sync
    try {
      if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      else localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      console.error("auth: failed to sync localStorage", err);
    }
  }, [user]);

  // login(role, data) where data can include token, username, id...
  const login = (role, data = {}) => {
    const payload = { role, ...data };
    console.log("auth: login called ->", payload); // DEBUG
    setUser(payload);
  };

  const logout = () => {
    console.log("auth: logout");
    setUser(null);
  };

  // convenience top-level values used across app
  const token = user?.token ?? null;
  const username = user?.username ?? user?.email ?? null;
  const role = user?.role ?? null;
  const id = user?.id ?? user?._id ?? null;

  return (
    <AuthContext.Provider
      value={{ user, token, username, role, id, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
