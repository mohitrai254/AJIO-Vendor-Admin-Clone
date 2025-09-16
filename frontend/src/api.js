// src/api.js
const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

function buildQuery(params = {}) {
  const s = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== "")
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");
  return s ? `?${s}` : "";
}

async function request(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, opts);
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(data?.message || "API error");
    err.status = res.status;
    err.body = data;
    throw err;
  }
  return data;
}

function authHeader(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export const api = {
  // Auth
  adminLogin: (username, password) =>
    request("/api/auth/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    }),

  vendorRegister: (payload) =>
    request("/api/auth/vendor/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }),

  // vendorLogin expects email + password
  vendorLogin: (email, password) =>
    request("/api/auth/vendor/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    }),

  // Products
  // opts: { q: string, pending: boolean }
  getProducts: (token, opts = {}) =>
    request(
      `/api/products${buildQuery({
        q: opts.q,
        pending: opts.pending ? true : undefined,
      })}`,
      {
        headers: { ...authHeader(token) },
      }
    ),

  createProduct: (token, body) =>
    request("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeader(token) },
      body: JSON.stringify(body),
    }),

  updateProduct: (token, id, body) =>
    request(`/api/products/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...authHeader(token) },
      body: JSON.stringify(body),
    }),

  deleteProduct: (token, id) =>
    request(`/api/products/${id}`, {
      method: "DELETE",
      headers: { ...authHeader(token) },
    }),

  approveProduct: (token, id) =>
    request(`/api/products/${id}/approve`, {
      method: "PUT",
      headers: { ...authHeader(token) },
    }),

  rejectProduct: (token, id) =>
    request(`/api/products/${id}/reject`, {
      method: "PUT",
      headers: { ...authHeader(token) },
    }),

  // Orders
  getOrders: (token, q = "") =>
    request(`/api/orders${q ? `?q=${encodeURIComponent(q)}` : ""}`, {
      headers: { ...authHeader(token) },
    }),

  updateOrderStatus: (token, orderId, status) =>
    request(`/api/orders/${orderId}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...authHeader(token) },
      body: JSON.stringify({ status }),
    }),

  // Vendors (admin)
  getVendors: (token, q = "") =>
    request(`/api/vendors${q ? `?q=${encodeURIComponent(q)}` : ""}`, {
      headers: { ...authHeader(token) },
    }),

  approveVendor: (token, vendorId) =>
    request(`/api/vendors/${vendorId}/approve`, {
      method: "PUT",
      headers: { ...authHeader(token) },
    }),

  rejectVendor: (token, vendorId) =>
    request(`/api/vendors/${vendorId}/reject`, {
      method: "PUT",
      headers: { ...authHeader(token) },
    }),

  // Users (admin)
  getUsers: (token, q = "") =>
    request(`/api/users${q ? `?q=${encodeURIComponent(q)}` : ""}`, {
      headers: { ...authHeader(token) },
    }),

  updateUser: (token, id, body) =>
    request(`/api/users/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", ...authHeader(token) },
      body: JSON.stringify(body),
    }),

  // delete a user (admin only)
  deleteUser: (token, id) =>
    request(`/api/users/${id}`, {
      method: "DELETE",
      headers: { ...authHeader(token) },
    }),
};
