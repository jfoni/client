"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function ArtworkOwnerActions({ artworkId, artistId }) {
  const { user } = useAuth() || {};

  if (!user) return null;

  const ownerId = artistId?._id || artistId;
  const canEdit =
    user.role === "admin" || String(user._id) === String(ownerId);

  if (!canEdit) return null;

  return (
    <div className="flex flex-wrap gap-3 pt-4">
      <Link
        href={`/artworks/${artworkId}/edit`}
        className="rounded-lg border border-[#484A36] px-4 py-2 text-sm font-medium text-[#484A36]"
      >
        Edit Artwork
      </Link>
    </div>
  );
}
