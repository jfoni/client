"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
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

function TableSkeletonRows({ cols = 5, rows = 5 }) {
  return Array.from({ length: rows }).map((_, rowIdx) => (
    <tr key={rowIdx} className="animate-pulse">
      {Array.from({ length: cols }).map((__, colIdx) => (
        <td key={colIdx} className="px-4 py-3">
          <div className="h-4 w-full max-w-[140px] rounded bg-[#484A36]/15" />
        </td>
      ))}
    </tr>
  ));
}

function DashboardArtworksContent() {
  const { user, token } = useAuth() || {};
  const [artworks, setArtworks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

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
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Failed to load artworks");
      setArtworks(data.artworks || []);
    } catch (err) {
      const msg = err?.message || "Failed to load artworks";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }, [user, token]);

  useEffect(() => {
    fetchDashboardArtworks();
  }, [fetchDashboardArtworks]);

  const handleStatusChange = async (id, status) => {
    setError("");
    setBusyId(id);
    try {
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
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || "Failed to update status");
      }

      setArtworks((prev) =>
        prev.map((item) =>
          item._id === id ? data.artwork || { ...item, status } : item
        )
      );
      toast.success(`Status updated to ${status}`);
    } catch (err) {
      const msg = err?.message || "Failed to update status";
      setError(msg);
      toast.error(msg);
    } finally {
      setBusyId("");
    }
  };

  const handleDelete = async (id) => {
    setError("");
    setBusyId(id);
    try {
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
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data?.message || "Failed to delete artwork");
      }

      setArtworks((prev) => prev.filter((item) => item._id !== id));
      toast.success("Artwork deleted");
    } catch (err) {
      const msg = err?.message || "Failed to delete artwork";
      setError(msg);
      toast.error(msg);
    } finally {
      setBusyId("");
    }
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
        <div className="flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-100 px-4 py-2.5 text-sm text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchDashboardArtworks}
            className="rounded-md bg-red-700 px-3 py-1 text-xs font-medium text-white"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && artworks.length === 0 ? (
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
              {loading ? (
                <TableSkeletonRows cols={5} rows={5} />
              ) : (
                artworks.map((art) => {
                  const thumb = art.imageUrl || art.image || "";
                  const isBusy = busyId === art._id;

                  return (
                    <tr key={art._id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {thumb ? (
                            <img
                              src={thumb}
                              alt={art.title}
                              className="h-12 w-12 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#e2eaeb] text-xs text-[#54626f]">
                              No img
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-[#1F2421]">
                              {art.title}
                            </p>
                            {user?.role === "admin" && (
                              <p className="text-xs text-[#54626f]">
                                {art.artist?.name || "Artist"}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">{art.category}</td>
                      <td className="px-4 py-3">
                        ${Number(art.price).toFixed(2)}
                      </td>
                      <td className="px-4 py-3">
                        <select
                          value={art.status}
                          disabled={isBusy}
                          onChange={(e) =>
                            handleStatusChange(art._id, e.target.value)
                          }
                          className="rounded-md border border-[#484A36]/25 bg-white px-2 py-1 text-xs disabled:opacity-50"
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
                            disabled={isBusy}
                            onClick={() => handleDelete(art._id)}
                            className="rounded-md bg-red-600 px-2.5 py-1 text-xs text-white disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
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
