// src/pages/vendor/VendorOrders.jsx
import React, { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import { api } from "../../api";
import { useAuth } from "../../context/authContext";

export default function VendorOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [changing, setChanging] = useState({}); // { [orderId]: true }

  // modal state
  const [detailOrder, setDetailOrder] = useState(null);

  // load orders — requires token
  const load = async (search = "") => {
    if (!token) return;
    try {
      setLoading(true);
      // api.getOrders(token, q) expects token first — pass query string for server filtering
      const data = await api.getOrders(token, search || "");
      setOrders(data.orders || []);
    } catch (err) {
      console.error("Failed to load orders:", err);
      alert(err?.body?.message || err.message || "Failed to load orders");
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

  const markShipped = async (order) => {
    if (!window.confirm(`Mark order ${order.orderId || order._id} as shipped?`))
      return;
    try {
      setChanging((s) => ({ ...s, [order._id]: true }));
      await api.updateOrderStatus(token, order._id, "shipped");
      alert("Order marked as shipped");
      await load(q);
    } catch (err) {
      console.error("Failed to update order:", err);
      alert(err?.body?.message || err.message || "Failed to update order");
    } finally {
      setChanging((s) => ({ ...s, [order._id]: false }));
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
            <h1 className="text-3xl font-bold text-gray-800">Orders</h1>
            <p className="text-sm text-gray-500 mt-1">
              View your orders. Mark orders from <strong>placed</strong> to{" "}
              <strong>shipped</strong>.
            </p>
          </div>

          <form onSubmit={doSearch} className="flex items-center gap-3">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search by order id or user email"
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

        {/* Card */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 table-fixed">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left w-12">#</th>
                  <th className="px-4 py-3 text-left">OrderId</th>
                  <th className="px-4 py-3 text-left w-40">Status</th>
                  <th className="px-4 py-3 text-center w-24">Items</th>
                  <th className="px-4 py-3 text-center w-44">Action</th>
                </tr>
              </thead>

              <tbody className="bg-white divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-8 text-center text-gray-500"
                    >
                      Loading...
                    </td>
                  </tr>
                ) : orders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-8 text-center text-gray-500"
                    >
                      No orders found.
                    </td>
                  </tr>
                ) : (
                  orders.map((o, i) => (
                    <tr
                      key={o._id}
                      className={i % 2 === 0 ? "bg-white" : "bg-gray-50"}
                    >
                      <td className="px-4 py-4 text-sm text-gray-600">
                        {i + 1}
                      </td>

                      <td className="px-4 py-3 text-sm text-gray-800">
                        <div className="break-words max-w-xs">
                          {o.orderId || o.txnId || o._id}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {o.user?.email || o.user?.name || "—"}
                        </div>
                      </td>

                      <td className="px-4 py-3 text-left">
                        {o.status === "placed" && (
                          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm bg-yellow-100 text-yellow-800">
                            placed
                          </span>
                        )}
                        {o.status === "shipped" && (
                          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
                            shipped
                          </span>
                        )}
                        {o.status === "out_for_delivery" && (
                          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm bg-indigo-100 text-indigo-800">
                            out for delivery
                          </span>
                        )}
                        {o.status === "delivered" && (
                          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm bg-green-100 text-green-800">
                            delivered
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-center">
                        <div className="text-sm text-gray-700">
                          {(o.items && o.items.length) || 0}
                        </div>
                      </td>

                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => setDetailOrder(o)}
                            className="px-3 py-1 rounded-md bg-gray-200 text-gray-800 text-sm hover:bg-gray-300 transition"
                          >
                            Details
                          </button>

                          {o.status === "placed" ? (
                            <button
                              onClick={() => markShipped(o)}
                              disabled={!!changing[o._id]}
                              className="px-3 py-1 rounded-md bg-blue-600 text-white text-sm shadow-sm hover:bg-blue-700 transition"
                            >
                              {changing[o._id] ? "Saving..." : "Mark Shipped"}
                            </button>
                          ) : (
                            <button
                              disabled
                              className="px-3 py-1 rounded-md bg-gray-100 text-gray-500 text-sm"
                            >
                              ---
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          <div className="px-4 py-3 bg-gray-50 flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {orders.length} items
            </div>
            <div className="text-sm text-gray-600">
              {/* pagination placeholder */}
            </div>
          </div>
        </div>
      </div>

      {/* Details Modal */}
      {detailOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="fixed inset-0 bg-black opacity-40"
            onClick={() => setDetailOrder(null)}
          />
          <div className="bg-white rounded-lg shadow-lg max-w-3xl w-full z-10 p-6 overflow-auto max-h-[90vh]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold">Order Details</h3>
              <button
                onClick={() => setDetailOrder(null)}
                className="text-gray-500"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-sm text-gray-800">
              <div>
                <strong>OrderId:</strong>{" "}
                {detailOrder.orderId || detailOrder._id}
              </div>
              <div>
                <strong>Status:</strong> {detailOrder.status}
              </div>
              <div>
                <strong>Amount:</strong> {detailOrder.amount}{" "}
                {detailOrder.currency}
              </div>
              <div>
                <strong>User:</strong> {detailOrder.user?.name} (
                {detailOrder.user?.email})
              </div>
              <div>
                <strong>Shipping Address:</strong>
                <div className="ml-3">
                  {detailOrder.shippingAddress ? (
                    <>
                      <div>{detailOrder.shippingAddress.name}</div>
                      <div>{detailOrder.shippingAddress.addressLine1}</div>
                      <div>
                        {detailOrder.shippingAddress.city} -{" "}
                        {detailOrder.shippingAddress.pin}
                      </div>
                    </>
                  ) : (
                    <div className="text-gray-500">—</div>
                  )}
                </div>
              </div>

              <div>
                <strong>Items ({detailOrder.items?.length || 0}):</strong>
                <div className="mt-2 grid grid-cols-1 gap-3">
                  {detailOrder.items && detailOrder.items.length > 0 ? (
                    detailOrder.items.map((it) => (
                      <div
                        key={it._id || `${it.productId}-${Math.random()}`}
                        className="flex items-center gap-3 border p-3 rounded"
                      >
                        <div className="w-16 h-16 overflow-hidden rounded border">
                          <img
                            src={it.imageUrl || "/placeholder-200.png"}
                            alt={it.name}
                            className="w-full h-full object-cover"
                            onError={(e) =>
                              (e.currentTarget.src = "/placeholder-200.png")
                            }
                          />
                        </div>
                        <div>
                          <div className="font-medium">{it.name}</div>
                          <div className="text-xs text-gray-500">
                            Qty: {it.qty || it.quantity || 1}
                          </div>
                          <div className="text-sm text-gray-700">
                            ₹{it.price}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-gray-500">No items data</div>
                  )}
                </div>
              </div>

              <div className="pt-4 flex justify-end">
                {detailOrder.status === "placed" && (
                  <button
                    onClick={() => {
                      setDetailOrder(null);
                      markShipped(detailOrder);
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded"
                  >
                    Mark Shipped
                  </button>
                )}
                <button
                  onClick={() => setDetailOrder(null)}
                  className="px-4 py-2 border ml-3 rounded"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
