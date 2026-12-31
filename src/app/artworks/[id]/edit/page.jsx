"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import RoleGuard from "@/components/RoleGuard";
import ArtworkForm from "@/components/ArtworkForm";
import { useAuth } from "@/context/AuthContext";

function EditArtworkContent() {
  const { id } = useParams();
  const router = useRouter();
  const { user, token } = useAuth() || {};

  const [artwork, setArtwork] = useState(null);
  const [loading, setLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);

  useEffect(() => {
    if (!id || !user) return;
    const baseUrl = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
    ).replace(/\/+$/, "");

    fetch(`${baseUrl}/api/artworks/${id}`, { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const art = data?.artwork;
        if (!art) {
          setLoading(false);
          return;
        }
        const ownerId = art.artist?._id || art.artist;
        const isAllowed =
          user.role === "admin" || String(user._id) === String(ownerId);

        if (!isAllowed) {
          setForbidden(true);
        } else {
          setArtwork(art);
        }
      })
      .finally(() => setLoading(false));
  }, [id, user]);

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 text-sm text-muted dark:text-[#A8B4C0]">
        Loading artwork...
      </main>
    );
  }

  if (forbidden) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 text-sm text-red-700 dark:text-red-400">
        You do not have permission to edit this artwork.
      </main>
    );
  }

  if (!artwork) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 text-sm text-muted dark:text-[#A8B4C0]">
        Artwork not found.
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <ArtworkForm
        initialData={artwork}
        token={token}
        onSuccess={(updated) => router.push(`/artworks/${updated._id}`)}
      />
    </main>
  );
}

export default function EditArtworkPage() {
  return (
    <RoleGuard allowedRoles={["artist", "admin"]}>
      <EditArtworkContent />
    </RoleGuard>
  );
}
