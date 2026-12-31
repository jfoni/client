"use client";

import { useCallback, useEffect, useState } from "react";
import RoleGuard from "@/components/RoleGuard";
import { useAuth } from "@/context/AuthContext";
import AdminCharts from "@/components/dashboard/AdminCharts";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");

function getToken(propToken) {
  if (propToken) return propToken;
  if (typeof window === "undefined") return "";
  return localStorage.getItem("token") || localStorage.getItem("arthub_token") || "";
}

function AdminDashboardContent() {
  const { token } = useAuth() || {};
  const [users, setUsers] = useState([]);
  const [artworks, setArtworks] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalArtists: 0,
    totalSold: 0,
    totalRevenue: 0,
  });

  const loadAdmin = useCallback(async () => {
    const authToken = getToken(token);
    const headers = authToken ? { Authorization: `Bearer ${authToken}` } : {};

    const [uRes, aRes, tRes, sRes] = await Promise.all([
      fetch(`${API}/api/admin/users`, { headers, credentials: "include" }).catch(() => null),
      fetch(`${API}/api/artworks?includeAll=true`, { headers, credentials: "include" }),
      fetch(`${API}/api/payments/transactions`, { headers, credentials: "include" }).catch(() => null),
      fetch(`${API}/api/admin/analytics`, { headers, credentials: "include" }).catch(() => null),
    ]);

    if (uRes?.ok) {
      const d = await uRes.json();
      setUsers(d.users || d || []);
    }
    if (aRes?.ok) {
      const d = await aRes.json();
      setArtworks(d.artworks || []);
    }
    if (tRes?.ok) {
      const d = await tRes.json();
      setTransactions(d.transactions || d || []);
    }
    if (sRes?.ok) {
      const d = await sRes.json();
      setStats((prev) => ({ ...prev, ...d }));
    }
  }, [token]);

  useEffect(() => {
    loadAdmin();
  }, [loadAdmin]);

  const handleRoleChange = async (userId, role) => {
    const authToken = getToken(token);
    const res = await fetch(`${API}/api/admin/users/${userId}/role`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      credentials: "include",
      body: JSON.stringify({ role }),
    });
    if (res.ok) {
      setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, role } : u)));
    }
  };

  const handleDeleteArtwork = async (id) => {
    if (!window.confirm("Delete this artwork?")) return;
    const authToken = getToken(token);
    const res = await fetch(`${API}/api/artworks/${id}`, {
      method: "DELETE",
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
      credentials: "include",
    });
    if (res.ok) setArtworks((prev) => prev.filter((a) => a._id !== id));
  };

  const categoryMap = artworks.reduce((acc, art) => {
    const key = art.category || "Other";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const categorySeries = Object.entries(categoryMap).map(([name, value]) => ({ name, value }));

  const salesSeries = transactions.slice(-7).map((tx, idx) => ({
    label: tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : `#${idx + 1}`,
    amount: Number(tx.amount || 0),
  }));

  return (
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-10">
      <h1 className="text-2xl font-semibold">Admin Dashboard</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Total Users", stats.totalUsers || users.length],
          ["Total Artists", stats.totalArtists || users.filter((u) => u.role === "artist").length],
          ["Artworks Sold", stats.totalSold || artworks.filter((a) => a.status === "sold").length],
          ["Total Revenue", `$${Number(stats.totalRevenue || 0).toFixed(2)}`],
        ].map(([label, val]) => (
          <div key={label} className="rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5] p-5">
            <p className="text-xs text-[#54626f]">{label}</p>
            <p className="mt-1 text-2xl font-bold text-[#484A36]">{val}</p>
          </div>
        ))}
      </div>

      <AdminCharts salesSeries={salesSeries} categorySeries={categorySeries} />

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Manage Users</h2>
        <div className="overflow-x-auto rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#484A36]/15 bg-[#F4F1EC] text-[#484A36]">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#484A36]/10">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3">{u.name}</td>
                  <td className="px-4 py-3">{u.email}</td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleChange(u._id, e.target.value)}
                      className="rounded-md border border-[#484A36]/25 bg-white px-2 py-1 text-xs"
                    >
                      <option value="user">user</option>
                      <option value="artist">artist</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Manage All Artworks</h2>
        <div className="overflow-x-auto rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#484A36]/15 bg-[#F4F1EC] text-[#484A36]">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Artist</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#484A36]/10">
              {artworks.map((a) => (
                <tr key={a._id}>
                  <td className="px-4 py-3">{a.title}</td>
                  <td className="px-4 py-3">{a.artist?.name || "—"}</td>
                  <td className="px-4 py-3">${Number(a.price).toFixed(2)}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDeleteArtwork(a._id)}
                      className="rounded-md bg-red-600 px-2.5 py-1 text-xs text-white"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">All Transactions</h2>
        <div className="overflow-x-auto rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#484A36]/15 bg-[#F4F1EC] text-[#484A36]">
              <tr>
                <th className="px-4 py-3">Transaction ID</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">User / Artist Email</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#484A36]/10">
              {transactions.map((tx) => (
                <tr key={tx._id}>
                  <td className="px-4 py-3 font-mono text-xs">{tx.transactionId || tx._id}</td>
                  <td className="px-4 py-3">{tx.type}</td>
                  <td className="px-4 py-3">{tx.email || tx.userEmail || "—"}</td>
                  <td className="px-4 py-3">${Number(tx.amount || 0).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    {tx.createdAt ? new Date(tx.createdAt).toLocaleDateString() : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}

export default function AdminDashboardPage() {
  return (
    <RoleGuard allowedRoles={["admin"]}>
      <AdminDashboardContent />
    </RoleGuard>
  );
}
