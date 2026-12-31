"use client";

import { useCallback, useEffect, useState } from "react";
import RoleGuard from "@/components/RoleGuard";
import { useAuth } from "@/context/AuthContext";
import ArtworkForm from "@/components/ArtworkForm";
import ProfileSettingsPanel from "@/components/dashboard/ProfileSettingsPanel";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");

function getToken(propToken) {
  if (propToken) return propToken;
  if (typeof window === "undefined") return "";
  return localStorage.getItem("token") || localStorage.getItem("arthub_token") || "";
}

function ArtistDashboardContent() {
  const { user, token } = useAuth() || {};
  const [tab, setTab] = useState("artworks");
  const [artworks, setArtworks] = useState([]);
  const [sales, setSales] = useState([]);
  const [editingArtwork, setEditingArtwork] = useState(null);

  const loadData = useCallback(async () => {
    if (!user) return;
    const authToken = getToken(token);
    const headers = authToken ? { Authorization: `Bearer ${authToken}` } : {};

    const [artRes, salesRes] = await Promise.all([
      fetch(`${API}/api/artworks?includeAll=true&artistId=${user._id}`, {
        headers,
        credentials: "include",
      }),
      fetch(`${API}/api/payments/my-sales`, { headers, credentials: "include" }).catch(() => null),
    ]);

    if (artRes.ok) {
      const d = await artRes.json();
      setArtworks(d.artworks || []);
    }
    if (salesRes?.ok) {
      const s = await salesRes.json();
      setSales(s.sales || s || []);
    }
  }, [user, token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this artwork permanently?")) return;
    const authToken = getToken(token);
    const res = await fetch(`${API}/api/artworks/${id}`, {
      method: "DELETE",
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
      credentials: "include",
    });
    if (res.ok) setArtworks((prev) => prev.filter((a) => a._id !== id));
  };

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Artist Dashboard</h1>
        <div className="flex flex-wrap gap-2">
          {[
            ["artworks", "Manage Artworks"],
            ["form", editingArtwork ? "Edit Artwork" : "Add Artwork"],
            ["sales", "Sales History"],
            ["profile", "Profile"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                if (key === "form" && tab !== "form") setEditingArtwork(null);
                setTab(key);
              }}
              className={`rounded-lg px-3.5 py-2 text-sm font-medium ${
                tab === key
                  ? "bg-[#484A36] text-[#FAF8F5]"
                  : "border border-[#484A36]/25 bg-[#FAF8F5]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {tab === "artworks" && (
        <div className="overflow-x-auto rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#484A36]/15 bg-[#F4F1EC] text-[#484A36]">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#484A36]/10">
              {artworks.map((art) => (
                <tr key={art._id}>
                  <td className="px-4 py-3 font-medium">{art.title}</td>
                  <td className="px-4 py-3">${Number(art.price).toFixed(2)}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingArtwork(art);
                        setTab("form");
                      }}
                      className="rounded-md border border-[#484A36]/30 px-2.5 py-1 text-xs"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(art._id)}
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
      )}

      {tab === "form" && (
        <ArtworkForm
          initialData={editingArtwork}
          token={getToken(token)}
          onSuccess={() => {
            setEditingArtwork(null);
            setTab("artworks");
            loadData();
          }}
        />
      )}

      {tab === "sales" && (
        <div className="overflow-x-auto rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#484A36]/15 bg-[#F4F1EC] text-[#484A36]">
              <tr>
                <th className="px-4 py-3">Artwork Title</th>
                <th className="px-4 py-3">Buyer Name</th>
                <th className="px-4 py-3">Purchase Date</th>
                <th className="px-4 py-3">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#484A36]/10">
              {sales.map((s) => (
                <tr key={s._id}>
                  <td className="px-4 py-3">{s.artwork?.title || s.artworkTitle}</td>
                  <td className="px-4 py-3">{s.buyer?.name || s.buyerName || "Buyer"}</td>
                  <td className="px-4 py-3">
                    {s.createdAt ? new Date(s.createdAt).toLocaleDateString() : "—"}
                  </td>
                  <td className="px-4 py-3">${Number(s.amount ?? 0).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "profile" && <ProfileSettingsPanel />}
    </main>
  );
}

export default function ArtistDashboardPage() {
  return (
    <RoleGuard allowedRoles={["artist", "admin"]}>
      <ArtistDashboardContent />
    </RoleGuard>
  );
}
