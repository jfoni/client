"use client";

import { Suspense } from "react";
import Link from "next/link";
import ArtworkGallery from "@/components/ArtworkGallery";
import { useAuth } from "@/context/AuthContext";

function ArtworksContent() {
  const { user, token } = useAuth() || {};
  const canCreate = user && ["artist", "admin"].includes(user.role);

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-ink dark:text-almond">
            Browse Artworks
          </h1>
          <p className="text-sm text-muted dark:text-[#A8B4C0]">
            Explore pieces by category, search titles, or sort by price.
          </p>
        </div>

        {canCreate && (
          <Link
            href="/artworks/new"
            className="rounded-lg bg-olive px-4 py-2 text-sm font-medium text-almond transition hover:bg-olive-hover"
          >
            + Add Artwork
          </Link>
        )}
      </div>

      <ArtworkGallery currentUser={user} token={token} />
    </main>
  );
}

export default function ArtworksPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-7xl space-y-6 px-4 py-10">
          <div className="h-9 w-56 animate-pulse rounded-lg bg-surface dark:bg-[#241B1B]" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-64 animate-pulse rounded-2xl bg-surface dark:bg-[#241B1B]"
              />
            ))}
          </div>
        </main>
      }
    >
      <ArtworksContent />
    </Suspense>
  );
}
