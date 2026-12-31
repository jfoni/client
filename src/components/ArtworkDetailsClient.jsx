"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import ArtworkPurchaseBox from "@/components/ArtworkPurchaseBox";
import ArtworkOwnerActions from "@/components/ArtworkOwnerActions";
import ArtworkComments from "@/components/ArtworkComments";

export default function ArtworkDetailsClient({
  artworkId,
  initialArtwork = null,
}) {
  const [artwork, setArtwork] = useState(initialArtwork);
  const [loading, setLoading] = useState(!initialArtwork);
  const [notFoundState, setNotFoundState] = useState(false);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!artworkId) return;
    const controller = new AbortController();

    async function loadArtwork() {
      if (!initialArtwork) setLoading(true);
      setNotFoundState(false);

      try {
        const baseUrl = (
          process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
        ).replace(/\/+$/, "");

        const res = await fetch(`${baseUrl}/api/artworks/${artworkId}`, {
          signal: controller.signal,
          cache: "no-store",
        });

        if (res.status === 400 || res.status === 404) {
          setArtwork(null);
          setNotFoundState(true);
          return;
        }
        if (!res.ok) throw new Error("Failed to fetch artwork");

        const data = await res.json();
        if (!data?.artwork) {
          setArtwork(null);
          setNotFoundState(true);
          return;
        }
        setArtwork(data.artwork);
      } catch (err) {
        if (err.name !== "AbortError" && !initialArtwork) {
          setNotFoundState(true);
        }
      } finally {
        setLoading(false);
      }
    }

    loadArtwork();
    return () => controller.abort();
  }, [artworkId, initialArtwork]);

  if (loading) {
    return (
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-10">
        <div className="h-5 w-32 animate-pulse rounded bg-surface dark:bg-[#241B1B]" />
        <div className="grid gap-8 rounded-2xl border border-border-soft bg-surface p-6 dark:border-[#3D2E2E] dark:bg-[#241B1B] md:grid-cols-2">
          <div className="aspect-[4/3] w-full animate-pulse rounded-xl bg-almond dark:bg-[#1A1414]" />
          <div className="space-y-4">
            <div className="h-6 w-28 animate-pulse rounded-full bg-almond dark:bg-[#1A1414]" />
            <div className="h-9 w-3/4 animate-pulse rounded bg-almond dark:bg-[#1A1414]" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-almond dark:bg-[#1A1414]" />
            <div className="h-28 w-full animate-pulse rounded bg-almond dark:bg-[#1A1414]" />
          </div>
        </div>
      </main>
    );
  }

  if (notFoundState || !artwork) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-border-soft bg-surface p-10 dark:border-[#3D2E2E] dark:bg-[#241B1B]">
          <h1 className="text-2xl font-semibold text-ink dark:text-almond">
            Artwork not found
          </h1>
          <p className="mt-2 text-sm text-muted dark:text-[#A8B4C0]">
            The artwork ID may be invalid or the listing has been removed.
          </p>
          <Link
            href="/artworks"
            className="mt-6 inline-block rounded-lg bg-olive px-5 py-2.5 text-sm font-medium text-almond hover:bg-olive-hover"
          >
            Back to Gallery
          </Link>
        </div>
      </main>
    );
  }

  const artistName = artwork.artist?.name || "Artist";
  const artistId = artwork.artist?._id || artwork.artist;
  const artistHref = artistId
    ? `/artworks?search=${encodeURIComponent(artistName)}`
    : "/artworks";

  const uploadedDate = artwork.createdAt
    ? new Date(artwork.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "N/A";

  return (
    <main className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <Link
        href="/artworks"
        className="inline-block text-sm font-medium text-olive hover:underline dark:text-almond"
      >
        ← Back to Gallery
      </Link>

      <div className="grid gap-8 rounded-2xl border border-border-soft bg-surface p-6 dark:border-[#3D2E2E] dark:bg-[#241B1B] md:grid-cols-2">
        <div className="overflow-hidden rounded-xl bg-almond dark:bg-[#1A1414]">
          {imgError ? (
            <div className="flex h-80 items-center justify-center text-sm text-muted">
              Image unavailable
            </div>
          ) : (
            <img
              src={artwork.imageUrl}
              alt={artwork.title}
              onError={() => setImgError(true)}
              className="h-full max-h-[540px] w-full object-cover"
            />
          )}
        </div>

        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-almond px-3 py-1 text-xs font-medium text-ink dark:bg-[#3D2E2E] dark:text-almond">
                {artwork.category}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium uppercase ${
                  artwork.status === "sold"
                    ? "bg-red-600 text-white"
                    : "bg-olive/10 text-olive dark:bg-[#3D2E2E] dark:text-almond"
                }`}
              >
                {artwork.status}
              </span>
            </div>

            <h1 className="text-3xl font-semibold text-ink dark:text-almond">
              {artwork.title}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted dark:text-[#A8B4C0]">
              <span>
                Artist:{" "}
                <Link
                  href={artistHref}
                  className="font-medium text-olive underline-offset-2 hover:underline dark:text-almond"
                >
                  {artistName}
                </Link>
              </span>
              <span>•</span>
              <span>Uploaded: {uploadedDate}</span>
            </div>

            <p className="whitespace-pre-line text-sm leading-relaxed text-ink/90 dark:text-almond/90">
              {artwork.description}
            </p>
          </div>

          <div className="space-y-4">
            <Suspense fallback={null}>
              <ArtworkPurchaseBox
                artwork={artwork}
                onPurchased={() =>
                  setArtwork((prev) =>
                    prev ? { ...prev, status: "sold" } : prev
                  )
                }
              />
            </Suspense>

            <ArtworkOwnerActions artworkId={artwork._id} artistId={artistId} />
          </div>
        </div>
      </div>

      <ArtworkComments artworkId={artwork._id} />
    </main>
  );
}
