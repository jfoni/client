"use client";

import { useRouter } from "next/navigation";
import RoleGuard from "@/components/RoleGuard";
import ArtworkForm from "@/components/ArtworkForm";
import { useAuth } from "@/context/AuthContext";

function NewArtworkContent() {
  const { token } = useAuth() || {};
  const router = useRouter();

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <ArtworkForm
        token={token}
        onSuccess={(artwork) => router.push(`/artworks/${artwork._id}`)}
      />
    </main>
  );
}

export default function NewArtworkPage() {
  return (
    <RoleGuard allowedRoles={["artist", "admin"]}>
      <NewArtworkContent />
    </RoleGuard>
  );
}
