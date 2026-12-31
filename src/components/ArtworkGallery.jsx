"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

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
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";

  const [artworks, setArtworks] = useState([]);
  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [hideSold, setHideSold] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryTick, setRetryTick] = useState(0);

  // Home Page-এর Category card থেকে ?category=... দিয়ে এলে sync করবে
  useEffect(() => {
    const paramCat = searchParams.get("category") || "All";
    setCategory(paramCat);
  }, [searchParams]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadArtworks() {
      setLoading(true);
      setError("");
      try {
        const baseUrl = (
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
        ).replace(/\/+$/, "");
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
  }, [category, search, retryTick]);

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    const params = new URLSearchParams(searchParams.toString());
    if (cat === "All") params.delete("category");
    else params.set("category", cat);
    const qs = params.toString();
    router.replace(qs ? `/artworks?${qs}` : "/artworks", { scroll: false });
  };

  const handleReset = () => {
    setCategory("All");
    setSearch("");
    setSortBy("newest");
    setHideSold(false);
    router.replace("/artworks", { scroll: false });
  };

  const handleDelete = async (id) => {
    const baseUrl = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
    ).replace(/\/+$/, "");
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

  const displayedArtworks = useMemo(() => {
    const list = hideSold
      ? artworks.filter((item) => item.status !== "sold")
      : [...artworks];

    list.sort((a, b) => {
      if (sortBy === "price-asc") return Number(a.price) - Number(b.price);
      if (sortBy === "price-desc") return Number(b.price) - Number(a.price);
      const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return sortBy === "oldest" ? timeA - timeB : timeB - timeA;
    });

    return list;
  }, [artworks, hideSold, sortBy]);

  return (
    <section className="space-y-6">
      {/* Filter, Search & Sort Bar */}
      <div className="space-y-4 rounded-2xl border border-border-soft bg-surface p-4 dark:border-[#3D2E2E] dark:bg-[#241B1B]">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search artworks by title or description..."
            className="w-full rounded-lg border border-border-soft bg-almond/60 px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:border-olive focus:outline-none dark:border-[#3D2E2E] dark:bg-[#1A1414] dark:text-almond md:max-w-sm"
          />

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-lg border border-border-soft bg-almond/60 px-3 py-2 text-sm text-ink focus:border-olive focus:outline-none dark:border-[#3D2E2E] dark:bg-[#1A1414] dark:text-almond"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-ink dark:text-almond">
              <input
                type="checkbox"
                checked={hideSold}
                onChange={(e) => setHideSold(e.target.checked)}
                className="h-4 w-4 accent-olive"
              />
              Available only
            </label>

            {(category !== "All" || search.trim() || hideSold) && (
              <button
                type="button"
                onClick={handleReset}
                className="rounded-lg border border-border-soft px-3 py-2 text-xs font-medium text-muted hover:text-ink dark:border-[#3D2E2E] dark:text-[#A8B4C0]"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition sm:text-sm ${
                category === cat
                  ? "bg-olive text-almond"
                  : "border border-border-soft bg-almond/50 text-ink hover:border-olive dark:border-[#3D2E2E] dark:bg-[#1A1414] dark:text-almond"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setRetryTick((t) => t + 1)}
            className="rounded-lg bg-red-600 px-3 py-1 text-xs font-medium text-white hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading Skeleton (2 mobile / 3 tablet / 4 desktop) */}
      {loading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 sm:gap-6">
          {[...Array(8)].map((_, idx) => (
            <div
              key={idx}
              className="h-72 animate-pulse rounded-2xl border border-border-soft bg-surface dark:border-[#3D2E2E] dark:bg-[#241B1B]"
            />
          ))}
        </div>
      ) : displayedArtworks.length === 0 ? (
        <div className="rounded-2xl border border-border-soft bg-surface p-10 text-center text-sm text-muted dark:border-[#3D2E2E] dark:bg-[#241B1B] dark:text-[#A8B4C0]">
          <p className="font-medium text-ink dark:text-almond">
            No artworks match your current filter.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 rounded-lg bg-olive px-4 py-2 text-xs font-medium text-almond hover:bg-olive-hover"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 sm:gap-6">
          {displayedArtworks.map((art) => {
            const artistId = art.artist?._id || art.artist;
            const canManage =
              currentUser &&
              (currentUser.role === "admin" ||
                String(currentUser._id) === String(artistId));

            return (
              <article
                key={art._id}
                className="group overflow-hidden rounded-2xl border border-border-soft bg-surface shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md dark:border-[#3D2E2E] dark:bg-[#241B1B]"
              >
                <Link href={`/artworks/${art._id}`} className="relative block overflow-hidden">
                  <img
                    src={art.imageUrl}
                    alt={art.title}
                    className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  {art.status === "sold" && (
                    <span className="absolute right-2.5 top-2.5 rounded-full bg-red-600 px-2.5 py-0.5 text-[11px] font-medium text-white">
                      Sold
                    </span>
                  )}
                </Link>

                <div className="space-y-2 p-3.5 sm:p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-almond px-2.5 py-0.5 text-[11px] text-ink dark:bg-[#3D2E2E] dark:text-almond">
                      {art.category}
                    </span>
                    <span className="text-[11px] font-medium uppercase text-muted dark:text-[#A8B4C0]">
                      {art.status}
                    </span>
                  </div>

                  <Link href={`/artworks/${art._id}`}>
                    <h3 className="truncate text-sm font-semibold text-ink hover:underline dark:text-almond sm:text-base">
                      {art.title}
                    </h3>
                  </Link>

                  <p className="truncate text-xs text-muted dark:text-[#A8B4C0]">
                    By {art.artist?.name || "Artist"}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-border-soft/60 dark:border-[#3D2E2E]">
                    <span className="text-sm font-semibold text-olive dark:text-almond sm:text-base">
                      ${Number(art.price).toFixed(2)}
                    </span>

                    {canManage && (
                      <div className="flex items-center gap-1.5 text-[11px]">
                        <Link
                          href={`/artworks/${art._id}/edit`}
                          className="rounded-md border border-border-soft px-2 py-1 text-ink dark:border-[#3D2E2E] dark:text-almond"
                        >
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(art._id)}
                          className="rounded-md bg-red-600 px-2 py-1 text-white hover:bg-red-700"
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
