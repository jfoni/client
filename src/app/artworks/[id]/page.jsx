import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArtworkOwnerActions from "@/components/ArtworkOwnerActions";
import ArtworkPurchaseBox from "@/components/ArtworkPurchaseBox";
import ArtworkComments from "@/components/ArtworkComments";

async function getArtwork(id) {
  const baseUrl = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
  ).replace(/\/+$/, "");
  const res = await fetch(`${baseUrl}/api/artworks/${id}`, {
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.artwork;
}

export default async function ArtworkDetailsPage({ params }) {
  const { id } = await params;
  const artwork = await getArtwork(id);

  if (!artwork) {
    notFound();
  }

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
          <img
            src={artwork.imageUrl}
            alt={artwork.title}
            className="h-full max-h-[520px] w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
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

            <p className="text-sm text-muted dark:text-[#A8B4C0]">
              Artist:{" "}
              <span className="font-medium text-ink dark:text-almond">
                {artwork.artist?.name || "Artist"}
              </span>
            </p>

            <p className="whitespace-pre-line text-sm leading-relaxed text-ink/90 dark:text-almond/90">
              {artwork.description}
            </p>
          </div>

          <div className="space-y-4">
            <Suspense fallback={null}>
              <ArtworkPurchaseBox artwork={artwork} />
            </Suspense>

            <ArtworkOwnerActions
              artworkId={artwork._id}
              artistId={artwork.artist?._id || artwork.artist}
            />
          </div>
        </div>
      </div>

      <ArtworkComments artworkId={artwork._id} />
    </main>
  );
}
