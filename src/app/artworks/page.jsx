"use client";

import Link from "next/link";
import ArtworkGallery from "@/components/ArtworkGallery";
import { useAuth } from "@/context/AuthContext";

export default function ArtworksPage() {
  const { user, token } = useAuth() || {};
  const canCreate = user && ["artist", "admin"].includes(user.role);

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-[#1F2421]">Artwork Gallery</h1>
          <p className="text-sm text-[#54626f]">
            Explore pieces by category, search titles, or manage your listings.
          </p>
        </div>

        {canCreate && (
          <Link
            href="/artworks/new"
            className="rounded-lg bg-[#484A36] px-4 py-2 text-sm font-medium text-[#FAF8F5]"
          >
            + Add Artwork
          </Link>
        )}
      </div>

      <ArtworkGallery currentUser={user} token={token} />
    </main>
  );
}
