"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const CATEGORIES = [
  "All",
  "Painting",
  "Digital Art",
  "Sculpture",
  "Photography",
  "Illustration",
  "Other",
];

export default function ArtworkGallery({ currentUser = null, token = "", onDelete }) {
  const [artworks, setArtworks] = useState([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadArtworks() {
      setLoading(true);
      setError("");
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        const params = new URLSearchParams();
        if (category !== "All") params.set("category", category);
        if (search.trim()) params.set("search", search.trim());

        const res = await fetch(`${baseUrl}/api/artworks?${params.toString()}`, {
          signal: controller.signal,
          credentials: "include",
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.message || "Failed to load artworks");
        setArtworks(data.artworks || []);
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadArtworks();
    return () => controller.abort();
  }, [category, search]);

  const handleDelete = async (id) => {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const res = await fetch(`${baseUrl}/api/artworks/${id}`, {
      method: "DELETE",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      credentials: "include",
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data?.message || "Failed to delete artwork");
      return;
    }
    setArtworks((prev) => prev.filter((item) => item._id !== id));
    onDelete?.(id);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-sm transition ${
                category === cat
                  ? "bg-[#484A36] text-[#FAF8F5]"
                  : "border border-[#484A36]/25 bg-[#FAF8F5] text-[#1F2421]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search artworks..."
          className="w-full rounded-lg border border-[#484A36]/25 bg-white px-3.5 py-2 text-sm sm:w-64"
        />
      </div>

      {error && (
        <p className="rounded-lg bg-red-100 px-4 py-2 text-sm text-red-700">{error}</p>
      )}

      {loading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, idx) => (
            <div
              key={idx}
              className="h-80 animate-pulse rounded-2xl border border-[#484A36]/15 bg-[#F4F1EC]"
            />
          ))}
        </div>
      ) : artworks.length === 0 ? (
        <div className="rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5] p-10 text-center text-sm text-[#54626f]">
          No artworks match your current filter.
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {artworks.map((art) => {
            const artistId = art.artist?._id || art.artist;
            const canManage =
              currentUser &&
              (currentUser.role === "admin" ||
                String(currentUser._id) === String(artistId));

            return (
              <article
                key={art._id}
                className="overflow-hidden rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5] shadow-sm"
              >
                <Link href={`/artworks/${art._id}`} className="block overflow-hidden">
                  <img
                    src={art.imageUrl}
                    alt={art.title}
                    className="h-56 w-full object-cover transition duration-300 hover:scale-105"
                  />
                </Link>

                <div className="space-y-2 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#e2eaeb] px-2.5 py-0.5 text-xs text-[#484A36]">
                      {art.category}
                    </span>
                    <span className="text-xs font-medium uppercase text-[#54626f]">
                      {art.status}
                    </span>
                  </div>

                  <Link href={`/artworks/${art._id}`}>
                    <h3 className="text-lg font-semibold text-[#1F2421] hover:underline">
                      {art.title}
                    </h3>
                  </Link>

                  <p className="text-xs text-[#54626f]">
                    By {art.artist?.name || "Artist"}
                  </p>

                  <div className="flex items-center justify-between pt-2">
                    <span className="text-base font-semibold text-[#484A36]">
                      ${Number(art.price).toFixed(2)}
                    </span>

                    {canManage && (
                      <div className="flex items-center gap-2 text-xs">
                        <Link
                          href={`/artworks/${art._id}/edit`}
                          className="rounded-md border border-[#484A36]/30 px-2.5 py-1 text-[#484A36]"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(art._id)}
                          className="rounded-md bg-red-600 px-2.5 py-1 text-white"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
