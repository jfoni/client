"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import RoleGuard from "@/components/RoleGuard";
import { useAuth } from "@/context/AuthContext";

const STATUSES = ["available", "sold", "hidden"];

function resolveToken(propToken) {
  if (propToken) return propToken;
  if (typeof window === "undefined") return "";
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("arthub_token") ||
    ""
  );
}

function DashboardArtworksContent() {
  const { user, token } = useAuth() || {};
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardArtworks = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError("");
    try {
      const baseUrl = (
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
      ).replace(/\/+$/, "");
      const params = new URLSearchParams({ includeAll: "true" });
      if (user.role !== "admin") {
        params.set("artistId", user._id);
      }

      const authToken = resolveToken(token);
      const res = await fetch(`${baseUrl}/api/artworks?${params.toString()}`, {
        headers: authToken ? { Authorization: `Bearer ${authToken}` } : {},
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Failed to load artworks");
      setArtworks(data.artworks || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [user, token]);

  useEffect(() => {
    fetchDashboardArtworks();
  }, [fetchDashboardArtworks]);

  const handleStatusChange = async (id, status) => {
    const baseUrl = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
    ).replace(/\/+$/, "");
    const authToken = resolveToken(token);

    const res = await fetch(`${baseUrl}/api/artworks/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      credentials: "include",
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data?.message || "Failed to update status");
      return;
    }
    setArtworks((prev) =>
      prev.map((item) => (item._id === id ? data.artwork : item))
    );
  };

  const handleDelete = async (id) => {
    const baseUrl = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
    ).replace(/\/+$/, "");
    const authToken = resolveToken(token);

    const res = await fetch(`${baseUrl}/api/artworks/${id}`, {
      method: "DELETE",
      headers: {
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      credentials: "include",
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data?.message || "Failed to delete artwork");
      return;
    }
    setArtworks((prev) => prev.filter((item) => item._id !== id));
  };

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#1F2421]">
            {user?.role === "admin" ? "All Artworks (Admin)" : "My Artworks"}
          </h1>
          <p className="text-sm text-[#54626f]">
            Manage listings, visibility status, and edits.
          </p>
        </div>
        <Link
          href="/artworks/new"
          className="rounded-lg bg-[#484A36] px-4 py-2 text-sm font-medium text-[#FAF8F5]"
        >
          + Add Artwork
        </Link>
      </div>

      {error && (
        <p className="rounded-lg bg-red-100 px-4 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="text-sm text-[#54626f]">Loading artworks...</p>
      ) : artworks.length === 0 ? (
        <div className="rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5] p-8 text-center text-sm text-[#54626f]">
          No artworks found yet. Add your first piece to get started.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#484A36]/15 bg-[#F4F1EC] text-[#484A36]">
              <tr>
                <th className="px-4 py-3">Artwork</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#484A36]/10">
              {artworks.map((art) => (
                <tr key={art._id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={art.imageUrl}
                        alt={art.title}
                        className="h-12 w-12 rounded-lg object-cover"
                      />
                      <div>
                        <p className="font-medium text-[#1F2421]">{art.title}</p>
                        {user?.role === "admin" && (
                          <p className="text-xs text-[#54626f]">
                            {art.artist?.name || "Artist"}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">{art.category}</td>
                  <td className="px-4 py-3">${Number(art.price).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <select
                      value={art.status}
                      onChange={(e) => handleStatusChange(art._id, e.target.value)}
                      className="rounded-md border border-[#484A36]/25 bg-white px-2 py-1 text-xs"
                    >
                      {STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      <Link
                        href={`/artworks/${art._id}/edit`}
                        className="rounded-md border border-[#484A36]/30 px-2.5 py-1 text-xs text-[#484A36]"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(art._id)}
                        className="rounded-md bg-red-600 px-2.5 py-1 text-xs text-white"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}

export default function DashboardArtworksPage() {
  return (
    <RoleGuard allowedRoles={["artist", "admin"]}>
      <DashboardArtworksContent />
    </RoleGuard>
  );
}
