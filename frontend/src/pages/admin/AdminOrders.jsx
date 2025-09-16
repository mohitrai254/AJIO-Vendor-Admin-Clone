// src/pages/admin/AdminOrders.jsx
import React, { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import { api } from "../../api";
import { useAuth } from "../../context/authContext";

export default function AdminOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [changing, setChanging] = useState({}); // { [orderId]: true }

  const load = async (search = "") => {
    try {
      setLoading(true);
      const data = await api.getOrders(token, search);
      setOrders(data.orders || []);
    } catch (err) {
      console.error("Failed to load orders:", err);
      alert(err?.body?.message || err.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line
  }, []);

  const doSearch = async (e) => {
    if (e) e.preventDefault();
    await load(q);
  };

  const handleChangeStatus = async (order, newStatus) => {
    if (newStatus === order.status) return;
    if (
      !confirm(
        `Change status of ${order.orderId || order._id} to "${newStatus}"?`
      )
    )
      return;

    try {
      setChanging((s) => ({ ...s, [order._id]: true }));
      await api.updateOrderStatus(token, order._id, newStatus);
      // refresh list after change
      await load(q);
    } catch (err) {
      console.error(err);
      alert(err?.body?.message || err.message || "Failed to update status");
    } finally {
      setChanging((s) => ({ ...s, [order._id]: false }));
    }
  };

  const statusOptions = [
    { value: "placed", label: "placed" },
    { value: "shipped", label: "shipped" },
    { value: "out_for_delivery", label: "out for delivery" },
    { value: "delivered", label: "delivered" },
  ];

  return (
    <Layout>
      <div className="max-w-6xl mx-auto w-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 mt-2">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Orders</h1>
            <p className="text-sm text-gray-500 mt-1">
              View and change order status.
            </p>
          </div>

          <form onSubmit={doSearch} className="flex items-center gap-3">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search orders"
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
                  <th className="px-4 py-3 text-right w-28">Amount</th>
                  <th className="px-4 py-3 text-left w-44">Status</th>
                  <th className="px-4 py-3 text-left w-40">User</th>
                  <th className="px-4 py-3 text-center w-28">Items</th>
                  <th className="px-4 py-3 text-center w-36">Action</th>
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
                ) : orders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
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
                      </td>

                      <td className="px-4 py-3 text-right text-sm font-medium text-gray-900">
                        {o.amount}
                      </td>

                      <td className="px-4 py-3">
                        <select
                          value={o.status}
                          onChange={(e) =>
                            handleChangeStatus(o, e.target.value)
                          }
                          disabled={!!changing[o._id]}
                          className="border rounded px-3 py-2 bg-white"
                        >
                          {statusOptions.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-4 py-3 text-sm text-gray-700">
                        {o.user?.name || o.user?.email || "—"}
                      </td>

                      <td className="px-4 py-3 text-center text-sm text-gray-700">
                        {(o.items && o.items.length) || 0}
                      </td>

                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => {
                              // show quick details in alert (or replace with modal)
                              const itemsText = (o.items || [])
                                .map(
                                  (it) =>
                                    `${it.name} x${it.qty || it.quantity || 1}`
                                )
                                .join("\n");
                              alert(
                                `Order: ${o.orderId || o._id}\nAmount: ${
                                  o.amount
                                }\nStatus: ${o.status}\n\nItems:\n${
                                  itemsText || "—"
                                }`
                              );
                            }}
                            className="px-3 py-1 rounded-md bg-gray-200 text-gray-800 text-sm hover:bg-gray-300 transition"
                          >
                            Details
                          </button>

                          {/* optional: quick set to delivered */}
                          <button
                            onClick={() => handleChangeStatus(o, "delivered")}
                            disabled={
                              o.status === "delivered" || !!changing[o._id]
                            }
                            className="px-3 py-1 rounded-md bg-green-600 text-white text-sm hover:bg-green-700 transition"
                          >
                            Mark Delivered
                          </button>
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
              {/* pagination could go here */}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
