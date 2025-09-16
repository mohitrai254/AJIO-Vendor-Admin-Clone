// src/pages/vendor/VendorProducts.jsx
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

export default function VendorProducts() {
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);

  // modal state
  const [isOpen, setIsOpen] = useState(false);
  const [form, setForm] = useState({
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
  const [submitting, setSubmitting] = useState(false);

  const load = async (search = "") => {
    if (!token) return; // wait for token
    try {
      setLoading(true);
      const data = await api.getProducts(token, { q: search || undefined });
      setProducts(data.products || []);
    } catch (err) {
      console.error("Failed to load products:", err);
      alert(err?.body?.message || err.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // run when token becomes available
    if (!token) return;
    load();
    // eslint-disable-next-line
  }, [token]);

  const updateField = (k, v) => setForm((s) => ({ ...s, [k]: v }));

  const handleAdd = () => {
    setForm({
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
    setIsOpen(true);
  };

  const submitNew = async () => {
    if (!form.name || !form.price)
      return alert("Please provide name and price");
    setSubmitting(true);
    try {
      await api.createProduct(token, form);
      setIsOpen(false);
      alert("Product submitted for admin approval.");
      await load(q);
    } catch (err) {
      console.error(err);
      alert(err?.body?.message || err.message || "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  };

  const updateStock = async (id) => {
    const current = products.find((p) => p._id === id);
    const currentQty = current?.stockQuantity ?? 0;
    const input = prompt("Enter new stock quantity", String(currentQty));
    const qty = Number(input);
    if (input === null) return;
    if (!Number.isInteger(qty) || qty < 0) {
      alert("Please enter a valid non-negative integer");
      return;
    }
    try {
      await api.updateProduct(token, id, { stockQuantity: qty });
      await load(q);
    } catch (err) {
      console.error(err);
      alert(err?.body?.message || err.message || "Failed to update stock");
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
        {/* Header */}
        <div className="flex items-center justify-between mb-6 mt-2">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">My Products</h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage your catalog — products you add will require admin
              approval.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search products by name, brand or id"
                className="border rounded-lg px-3 py-2 w-64 focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
              <button
                onClick={() => load(q)}
                className="px-4 py-2 bg-amber-600 text-white rounded-lg shadow-sm hover:bg-amber-700 transition"
              >
                Search
              </button>
            </div>

            <button
              onClick={handleAdd}
              className="px-4 py-2 bg-green-600 text-white rounded-lg shadow hover:bg-green-700"
            >
              Add Product
            </button>
          </div>
        </div>

        {/* Card with table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 table-fixed">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left w-12">#</th>
                  <th className="px-4 py-3 text-left w-20">Image</th>
                  <th className="px-4 py-3 text-left">Name</th>
                  <th className="px-4 py-3 text-right w-32">Price</th>
                  <th className="px-4 py-3 text-center w-28">Stock</th>
                  <th className="px-4 py-3 text-center w-36">Status</th>
                  <th className="px-4 py-3 text-center w-44">Action</th>
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-8 text-center text-gray-500"
                    >
                      Loading...
                    </td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-8 text-center text-gray-500"
                    >
                      No products found.
                    </td>
                  </tr>
                ) : (
                  products.map((p, i) => (
                    <tr
                      key={p._id}
                      className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}
                    >
                      <td className="px-4 py-4 text-sm text-gray-600">
                        {i + 1}
                      </td>
                      <td className="px-4 py-3">
                        <div className="w-16 h-16 rounded overflow-hidden border">
                          <img
                            src={
                              p.imageUrl ||
                              p.sideImageUrl ||
                              p.backImageUrl ||
                              "/placeholder-200.png"
                            }
                            alt={p.name}
                            className="w-full h-full object-cover"
                            onError={(e) =>
                              (e.currentTarget.src = "/placeholder-200.png")
                            }
                          />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-800">
                        <div className="font-medium">{p.name}</div>
                        <div className="text-xs text-gray-500 mt-1">
                          {p.brand} • {p.category}
                        </div>
                        {p.productId && (
                          <div className="text-xs text-gray-400 mt-1">
                            ID: {p.productId}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right text-sm font-medium text-gray-900">
                        ₹{p.price}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-700">
                          {p.stockQuantity ?? 0}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {!p.approved ? (
                          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm bg-yellow-100 text-yellow-800">
                            Pending
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm bg-green-100 text-green-800">
                            Approved
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => updateStock(p._id)}
                            className="px-3 py-1 rounded-md bg-blue-600 text-white text-sm shadow-sm hover:bg-blue-700 transition"
                          >
                            Update Stock
                          </button>
                          <button
                            onClick={async () => {
                              if (!confirm("Delete this product?")) return;
                              try {
                                await api.deleteProduct(token, p._id);
                                await load(q);
                              } catch (err) {
                                console.error(err);
                                alert(
                                  err?.body?.message ||
                                    err.message ||
                                    "Failed to delete"
                                );
                              }
                            }}
                            className="px-3 py-1 rounded-md bg-red-500 text-white text-sm shadow-sm hover:bg-red-600 transition"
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

          <div className="px-4 py-3 bg-gray-50 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {products.length} items
            </div>
            <div className="text-sm text-gray-600">
              {/* pagination placeholder */}
            </div>
          </div>
        </div>
      </div>

      {/* Add Product Modal (same as before) */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="fixed inset-0 bg-black opacity-40"
            onClick={() => !submitting && setIsOpen(false)}
          />
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full z-10 p-6 overflow-auto max-h-[90vh]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-semibold">Add Product</h3>
              <button
                className="text-gray-500"
                onClick={() => !submitting && setIsOpen(false)}
              >
                ✕
              </button>
            </div>

            <div>
              <Field label="Name">
                <input
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  className="w-full border rounded px-3 py-2"
                />
              </Field>

              <div className="grid grid-cols-2 gap-4">
                <Field label="Brand">
                  <input
                    value={form.brand}
                    onChange={(e) => updateField("brand", e.target.value)}
                    className="w-full border rounded px-3 py-2"
                  />
                </Field>
                <Field label="Price">
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) =>
                      updateField("price", Number(e.target.value))
                    }
                    className="w-full border rounded px-3 py-2"
                  />
                </Field>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-3">
                <Field label="Product ID">
                  <input
                    value={form.productId}
                    onChange={(e) => updateField("productId", e.target.value)}
                    className="w-full border rounded px-3 py-2"
                  />
                </Field>
                <Field label="Category">
                  <input
                    value={form.category}
                    onChange={(e) => updateField("category", e.target.value)}
                    className="w-full border rounded px-3 py-2"
                  />
                </Field>
              </div>

              <Field label="Category Summary">
                <textarea
                  value={form.categorySummary}
                  onChange={(e) =>
                    updateField("categorySummary", e.target.value)
                  }
                  className="w-full border rounded px-3 py-2"
                  rows={2}
                />
              </Field>

              <div className="grid grid-cols-3 gap-4">
                <Field label="Main Image URL">
                  <input
                    value={form.imageUrl}
                    onChange={(e) => updateField("imageUrl", e.target.value)}
                    className="w-full border rounded px-3 py-2"
                  />
                </Field>
                <Field label="Side Image URL">
                  <input
                    value={form.sideImageUrl}
                    onChange={(e) =>
                      updateField("sideImageUrl", e.target.value)
                    }
                    className="w-full border rounded px-3 py-2"
                  />
                </Field>
                <Field label="Back Image URL">
                  <input
                    value={form.backImageUrl}
                    onChange={(e) =>
                      updateField("backImageUrl", e.target.value)
                    }
                    className="w-full border rounded px-3 py-2"
                  />
                </Field>
              </div>

              <Field label="Stock Quantity">
                <input
                  type="number"
                  value={form.stockQuantity}
                  onChange={(e) =>
                    updateField("stockQuantity", Number(e.target.value))
                  }
                  className="w-full border rounded px-3 py-2"
                />
              </Field>

              <div className="flex items-center justify-end gap-3 mt-4">
                <button
                  disabled={submitting}
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 border rounded"
                >
                  Cancel
                </button>
                <button
                  disabled={submitting}
                  onClick={submitNew}
                  className="px-4 py-2 bg-amber-600 text-white rounded"
                >
                  {submitting ? "Submitting..." : "Submit for Approval"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
