"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function ArtworkOwnerActions({ artworkId, artistId }) {
  const { user, token } = useAuth() || {};
  const router = useRouter();

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const ownerId = artistId?._id || artistId;
  const isOwner = Boolean(user && ownerId && String(user._id) === String(ownerId));

  if (!isOwner) return null;

  const handleDelete = async () => {
    setDeleting(true);
    setError("");
    try {
      const baseUrl = (
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
      ).replace(/\/+$/, "");

      const res = await fetch(`${baseUrl}/api/artworks/${artworkId}`, {
        method: "DELETE",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Failed to delete artwork");

      router.push("/artworks");
      router.refresh();
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-3 border-t border-border-soft pt-4 dark:border-[#3D2E2E]">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          href={`/artworks/${artworkId}/edit`}
          className="rounded-lg border border-border-soft bg-almond/60 px-4 py-2 text-sm font-medium text-ink transition hover:border-olive dark:border-[#3D2E2E] dark:bg-[#1A1414] dark:text-almond"
        >
          Edit Artwork
        </Link>

        {!confirmOpen ? (
          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
          >
            Delete Artwork
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
            <span>Are you sure?</span>
            <button
              type="button"
              disabled={deleting}
              onClick={handleDelete}
              className="rounded bg-red-600 px-2.5 py-1 font-medium text-white hover:bg-red-700 disabled:opacity-60"
            >
              {deleting ? "Deleting..." : "Yes, Delete"}
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={() => setConfirmOpen(false)}
              className="rounded border border-red-300 px-2.5 py-1 font-medium"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
