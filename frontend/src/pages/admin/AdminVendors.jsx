// src/pages/admin/AdminVendors.jsx
import React, { useEffect, useState } from "react";
import Layout from "../../components/Layout";
import { api } from "../../api";
import { useAuth } from "../../context/authContext";

export default function AdminVendors() {
  const { token } = useAuth();
  const [vendors, setVendors] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState({}); // { [id]: true }

  const load = async (search = "") => {
    try {
      setLoading(true);
      const data = await api.getVendors(token, search);
      setVendors(data.vendors || []);
    } catch (err) {
      console.error("Failed to load vendors:", err);
      alert(err?.body?.message || err.message || "Failed to load vendors");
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

  const approve = async (id) => {
    if (!confirm("Approve this vendor?")) return;
    try {
      setActionLoading((s) => ({ ...s, [id]: true }));
      await api.approveVendor(token, id);
      await load(q);
    } catch (err) {
      console.error(err);
      alert(err?.body?.message || err.message || "Failed to approve vendor");
    } finally {
      setActionLoading((s) => ({ ...s, [id]: false }));
    }
  };

  const reject = async (id) => {
    if (!confirm("Reject this vendor? This will mark them as rejected."))
      return;
    try {
      setActionLoading((s) => ({ ...s, [id]: true }));
      await api.rejectVendor(token, id);
      await load(q);
    } catch (err) {
      console.error(err);
      alert(err?.body?.message || err.message || "Failed to reject vendor");
    } finally {
      setActionLoading((s) => ({ ...s, [id]: false }));
    }
  };

  return (
    <Layout>
      <div className="max-w-6xl mx-auto w-full">
        <div className="flex items-center justify-between mb-6 mt-2">
          <div>
            <h2 className="text-3xl font-bold">Vendors</h2>
            <p className="text-sm text-gray-500 mt-1">
              Approve or reject vendor registrations.
            </p>
          </div>

          <form onSubmit={doSearch} className="flex items-center gap-2">
            <input
              className="border px-2 py-1 mr-2 rounded w-64"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search vendors"
            />
            <button className="px-3 py-1 bg-amber-600 text-white rounded">
              Search
            </button>
          </form>
        </div>

        <div className="bg-white p-4 rounded shadow">
          <table className="w-full">
            <thead>
              <tr className="text-left">
                <th className="px-3 py-2">Name</th>
                <th className="px-3 py-2">Email</th>
                <th className="px-3 py-2">Phone</th>
                <th className="px-3 py-2">Approved</th>
                <th className="px-3 py-2">Rejected</th>
                <th className="px-3 py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center">
                    Loading...
                  </td>
                </tr>
              ) : vendors.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-6 text-center">
                    No vendors
                  </td>
                </tr>
              ) : (
                vendors.map((v) => (
                  <tr key={v._id} className="border-t">
                    <td className="px-3 py-3">{v.name}</td>
                    <td className="px-3 py-3">{v.email}</td>
                    <td className="px-3 py-3">{v.phone}</td>
                    <td className="px-3 py-3">{v.approved ? "Yes" : "No"}</td>
                    <td className="px-3 py-3">{v.rejected ? "Yes" : "No"}</td>
                    <td className="px-3 py-3">
                      <div className="flex gap-2">
                        {!v.approved && !v.rejected && (
                          <>
                            <button
                              onClick={() => approve(v._id)}
                              disabled={actionLoading[v._id]}
                              className="px-3 py-1 bg-green-600 text-white rounded"
                            >
                              {actionLoading[v._id] ? "..." : "Approve"}
                            </button>
                            <button
                              onClick={() => reject(v._id)}
                              disabled={actionLoading[v._id]}
                              className="px-3 py-1 bg-red-500 text-white rounded"
                            >
                              {actionLoading[v._id] ? "..." : "Reject"}
                            </button>
                          </>
                        )}
                        {v.approved && (
                          <span className="text-sm text-green-700">
                            Approved
                          </span>
                        )}
                        {v.rejected && (
                          <span className="text-sm text-red-700">Rejected</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
