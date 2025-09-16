// src/pages/admin/AdminUsers.jsx
import React, { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import { api } from "../../api";
import { useAuth } from "../../context/authContext";

function Field({ label, children }) {
  return (
    <div className="mb-3">
      <div className="text-sm font-medium text-gray-700 mb-1">{label}</div>
      {children}
    </div>
  );
}

export default function AdminUsers() {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
  });
  const [saving, setSaving] = useState(false);

  const load = async (search = "") => {
    if (!token) return;
    try {
      setLoading(true);
      const res = await api.getUsers(token, search);
      setUsers(res.users || []);
    } catch (err) {
      console.error("Failed to load users:", err);
      alert(err?.body?.message || err.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token) return;
    load();
    // eslint-disable-next-line
  }, [token]);

  const doSearch = async (e) => {
    if (e) e.preventDefault();
    await load(q);
  };

  const openEdit = (u) => {
    setEditing(u);
    setEditForm({
      name: u.name || "",
      email: u.email || "",
      phone: u.phone || "",
      role: u.role || "",
    });
  };

  const saveEdit = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await api.updateUser(token, editing._id, editForm);
      alert("User updated");
      setEditing(null);
      await load(q);
    } catch (err) {
      console.error(err);
      alert(err?.body?.message || err.message || "Failed to save user");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (u) => {
    if (!u || !u._id) return;
    if (!window.confirm(`Delete user ${u.name || u.email || u._id}?`)) return;
    try {
      setLoading(true);
      await api.deleteUser(token, u._id);
      alert("User deleted");
      await load(q);
    } catch (err) {
      console.error("Failed to delete user:", err);
      alert(err?.body?.message || err.message || "Failed to delete user");
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <Layout>
        <div className="p-6">
          <div className="text-center text-gray-600">
            You are not authenticated. Please login.
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-6xl mx-auto w-full">
        <div className="flex items-center justify-between mb-6 mt-2">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Users</h1>
            <p className="text-sm text-gray-500 mt-1">View and edit users.</p>
          </div>

          <form onSubmit={doSearch} className="flex items-center gap-3">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search users"
              className="border rounded-lg px-3 py-2 w-64 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-amber-600 text-white rounded-lg shadow-sm hover:bg-amber-700 transition"
            >
              Search
            </button>
            <button
              type="button"
              onClick={() => {
                setQ("");
                load("");
              }}
              className="px-3 py-2 border rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Reset
            </button>
          </form>
        </div>

        <div className="bg-white rounded-lg shadow overflow-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left">Email</th>
                <th className="px-4 py-3 text-left w-40">Phone</th>
                <th className="px-4 py-3 text-left w-32">Role</th>
                <th className="px-4 py-3 text-left w-40">Action</th>
              </tr>
            </thead>

            <tbody className="bg-white divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center">
                    Loading...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-6 text-center">
                    No users
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u._id} className="border-t">
                    <td className="px-4 py-3">{u.name}</td>
                    <td className="px-4 py-3">{u.email}</td>
                    <td className="px-4 py-3">{u.phone}</td>
                    <td className="px-4 py-3">{u.role || "customer"}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEdit(u)}
                          className="px-3 py-1 bg-blue-600 text-white rounded"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(u)}
                          className="px-3 py-1 bg-red-500 text-white rounded"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="fixed inset-0 bg-black opacity-40"
            onClick={() => !saving && setEditing(null)}
          />
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full z-10 p-6 overflow-auto max-h-[90vh]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">Edit User</h3>
              <button
                className="text-gray-500"
                onClick={() => !saving && setEditing(null)}
              >
                ✕
              </button>
            </div>

            <Field label="Name">
              <input
                value={editForm.name}
                onChange={(e) =>
                  setEditForm((s) => ({ ...s, name: e.target.value }))
                }
                className="w-full border rounded px-3 py-2"
              />
            </Field>

            <div className="grid grid-cols-2 gap-4">
              <Field label="Email">
                <input
                  value={editForm.email}
                  onChange={(e) =>
                    setEditForm((s) => ({ ...s, email: e.target.value }))
                  }
                  className="w-full border rounded px-3 py-2"
                />
              </Field>
              <Field label="Phone">
                <input
                  value={editForm.phone}
                  onChange={(e) =>
                    setEditForm((s) => ({ ...s, phone: e.target.value }))
                  }
                  className="w-full border rounded px-3 py-2"
                />
              </Field>
            </div>

            <Field label="Role">
              <select
                value={editForm.role}
                onChange={(e) =>
                  setEditForm((s) => ({ ...s, role: e.target.value }))
                }
                className="w-full border rounded px-3 py-2"
              >
                <option value="">customer</option>
                <option value="vendor">vendor</option>
                <option value="admin">admin</option>
              </select>
            </Field>

            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => setEditing(null)}
                disabled={saving}
                className="px-4 py-2 border rounded"
              >
                Cancel
              </button>
              <button
                onClick={saveEdit}
                disabled={saving}
                className="px-4 py-2 bg-amber-600 text-white rounded"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
