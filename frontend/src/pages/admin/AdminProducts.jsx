// src/pages/admin/AdminProducts.jsx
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

export default function AdminProducts() {
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [q, setQ] = useState("");
  const [showPendingOnly, setShowPendingOnly] = useState(true);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState({}); // { [id]: boolean }

  // edit modal state
  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    brand: "",
    price: 0,
    productId: "",
    category: "",
    categorySummary: "",
    imageUrl: "",
    sideImageUrl: "",
    backImageUrl: "",
    stockQuantity: 0,
  });
  const [savingEdit, setSavingEdit] = useState(false);

  // load products from server. If showPendingOnly is true, request pending flag from server.
  const load = async (opts = {}) => {
    try {
      setLoading(true);
      // pass q and pending to API; server will honor pending=true
      const res = await api.getProducts(token, {
        q: opts.q ?? q ?? undefined,
        pending: opts.pending ?? (showPendingOnly ? true : undefined),
      });

      let list = res.products || [];

      // When showPendingOnly is true, ensure we exclude rejected items
      if (showPendingOnly) {
        list = list.filter((p) => !p.approved && !p.rejected);
      }

      setProducts(list);
    } catch (err) {
      console.error("Load products error:", err);
      alert(err?.body?.message || err?.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // reload whenever pending filter or token changes
    if (!token) return;
    load();
    // eslint-disable-next-line
  }, [showPendingOnly, token]);

  const openEdit = (p) => {
    setEditing(p);
    setEditForm({
      name: p.name || "",
      brand: p.brand || "",
      price: p.price || 0,
      productId: p.productId || "",
      category: p.category || "",
      categorySummary: p.categorySummary || "",
      imageUrl: p.imageUrl || "",
      sideImageUrl: p.sideImageUrl || "",
      backImageUrl: p.backImageUrl || "",
      stockQuantity: p.stockQuantity || 0,
    });
  };

  const closeEdit = () => {
    setEditing(null);
    setEditForm({
      name: "",
      brand: "",
      price: 0,
      productId: "",
      category: "",
      categorySummary: "",
      imageUrl: "",
      sideImageUrl: "",
      backImageUrl: "",
      stockQuantity: 0,
    });
  };

  const handleEditSave = async () => {
    if (!editing) return;
    setSavingEdit(true);
    try {
      const payload = {
        name: editForm.name,
        brand: editForm.brand,
        price: Number(editForm.price),
        productId: editForm.productId,
        category: editForm.category,
        categorySummary: editForm.categorySummary,
        imageUrl: editForm.imageUrl,
        sideImageUrl: editForm.sideImageUrl,
        backImageUrl: editForm.backImageUrl,
        stockQuantity: Number(editForm.stockQuantity),
      };

      await api.updateProduct(token, editing._id, payload);
      alert("Product updated");
      closeEdit();
      await load();
    } catch (err) {
      console.error("Save edit error:", err);
      alert(err?.body?.message || err?.message || "Failed to save product");
    } finally {
      setSavingEdit(false);
    }
  };

  const approve = async (id) => {
    if (!confirm("Approve this product?")) return;
    try {
      setActionLoading((s) => ({ ...s, [id]: true }));
      await api.approveProduct(token, id);
      alert("Product approved");
      await load();
    } catch (err) {
      console.error("Approve error:", err);
      alert(err?.body?.message || err?.message || "Failed to approve");
    } finally {
      setActionLoading((s) => ({ ...s, [id]: false }));
    }
  };

  // improved reject function with explicit error handling
  const reject = async (id) => {
    if (!confirm("Reject this product?")) return;
    try {
      setActionLoading((s) => ({ ...s, [id]: true }));
      await api.rejectProduct(token, id);
      alert("Product rejected");
      await load();
    } catch (err) {
      console.error("Reject error:", err);
      const message =
        err?.body?.message || err?.message || "Failed to reject product";
      alert(message);
    } finally {
      setActionLoading((s) => ({ ...s, [id]: false }));
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto w-full">
        <div className="flex items-center justify-between mb-6 mt-2">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Products</h1>
            <p className="text-sm text-gray-500 mt-1">
              Approve, edit, or reject vendor-submitted products.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search"
              className="border rounded-lg px-3 py-2 w-64 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <button
              onClick={() => load({ q })}
              className="px-4 py-2 bg-amber-600 text-white rounded-lg shadow-sm hover:bg-amber-700 transition"
            >
              Search
            </button>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={showPendingOnly}
                onChange={() => setShowPendingOnly((s) => !s)}
              />
              Show pending only
            </label>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow overflow-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left">Name</th>
                <th className="px-4 py-3 text-left w-36">Vendor</th>
                <th className="px-4 py-3 text-left w-24">Price</th>
                <th className="px-4 py-3 text-left w-20">Stock</th>
                <th className="px-4 py-3 text-left w-28">Status</th>
                <th className="px-4 py-3 text-left w-52">Action</th>
              </tr>
            </thead>

            <tbody className="bg-white divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center">
                    Loading...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center">
                    No products
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p._id} className="border-t">
                    <td className="px-4 py-3">{p.name}</td>
                    <td className="px-4 py-3">
                      {p.vendorId ? String(p.vendorId).slice(0, 8) : "—"}
                    </td>
                    <td className="px-4 py-3">₹{p.price}</td>
                    <td className="px-4 py-3">{p.stockQuantity}</td>
                    <td className="px-4 py-3">
                      {p.approved
                        ? "Approved"
                        : p.rejected
                        ? "Rejected"
                        : "Pending"}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        {!p.approved && (
                          <>
                            <button
                              onClick={() => approve(p._id)}
                              disabled={!!actionLoading[p._id]}
                              className="px-3 py-1 bg-green-600 text-white rounded"
                            >
                              {actionLoading[p._id] ? "..." : "Approve"}
                            </button>
                            <button
                              onClick={() => reject(p._id)}
                              disabled={!!actionLoading[p._id]}
                              className="px-3 py-1 bg-red-500 text-white rounded"
                            >
                              {actionLoading[p._id] ? "..." : "Reject"}
                            </button>
                          </>
                        )}

                        <button
                          onClick={() => openEdit(p)}
                          className="px-3 py-1 bg-blue-600 text-white rounded"
                        >
                          Edit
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
            onClick={() => !savingEdit && closeEdit()}
          />
          <div className="bg-white rounded-lg shadow-lg max-w-3xl w-full z-10 p-6 overflow-auto max-h-[90vh]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">Edit Product</h3>
              <button
                className="text-gray-500"
                onClick={() => !savingEdit && closeEdit()}
              >
                ✕
              </button>
            </div>

            <div>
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
                <Field label="Brand">
                  <input
                    value={editForm.brand}
                    onChange={(e) =>
                      setEditForm((s) => ({ ...s, brand: e.target.value }))
                    }
                    className="w-full border rounded px-3 py-2"
                  />
                </Field>
                <Field label="Price">
                  <input
                    type="number"
                    value={editForm.price}
                    onChange={(e) =>
                      setEditForm((s) => ({ ...s, price: e.target.value }))
                    }
                    className="w-full border rounded px-3 py-2"
                  />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-3">
                <Field label="Product ID">
                  <input
                    value={editForm.productId}
                    onChange={(e) =>
                      setEditForm((s) => ({ ...s, productId: e.target.value }))
                    }
                    className="w-full border rounded px-3 py-2"
                  />
                </Field>
                <Field label="Category">
                  <input
                    value={editForm.category}
                    onChange={(e) =>
                      setEditForm((s) => ({ ...s, category: e.target.value }))
                    }
                    className="w-full border rounded px-3 py-2"
                  />
                </Field>
              </div>

              <Field label="Category Summary">
                <textarea
                  value={editForm.categorySummary}
                  onChange={(e) =>
                    setEditForm((s) => ({
                      ...s,
                      categorySummary: e.target.value,
                    }))
                  }
                  className="w-full border rounded px-3 py-2"
                  rows={2}
                />
              </Field>

              <div className="grid grid-cols-3 gap-4">
                <Field label="Main Image URL">
                  <input
                    value={editForm.imageUrl}
                    onChange={(e) =>
                      setEditForm((s) => ({ ...s, imageUrl: e.target.value }))
                    }
                    className="w-full border rounded px-3 py-2"
                  />
                </Field>
                <Field label="Side Image URL">
                  <input
                    value={editForm.sideImageUrl}
                    onChange={(e) =>
                      setEditForm((s) => ({
                        ...s,
                        sideImageUrl: e.target.value,
                      }))
                    }
                    className="w-full border rounded px-3 py-2"
                  />
                </Field>
                <Field label="Back Image URL">
                  <input
                    value={editForm.backImageUrl}
                    onChange={(e) =>
                      setEditForm((s) => ({
                        ...s,
                        backImageUrl: e.target.value,
                      }))
                    }
                    className="w-full border rounded px-3 py-2"
                  />
                </Field>
              </div>

              <Field label="Stock Quantity">
                <input
                  type="number"
                  value={editForm.stockQuantity}
                  onChange={(e) =>
                    setEditForm((s) => ({
                      ...s,
                      stockQuantity: e.target.value,
                    }))
                  }
                  className="w-full border rounded px-3 py-2"
                />
              </Field>

              <div className="flex items-center justify-end gap-3 mt-4">
                <button
                  disabled={savingEdit}
                  onClick={closeEdit}
                  className="px-4 py-2 border rounded"
                >
                  Cancel
                </button>
                <button
                  disabled={savingEdit}
                  onClick={handleEditSave}
                  className="px-4 py-2 bg-amber-600 text-white rounded"
                >
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
