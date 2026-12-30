import Link from "next/link";
import { notFound } from "next/navigation";

async function getArtwork(id) {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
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
    <main className="mx-auto max-w-5xl px-4 py-10">
      <Link
        href="/artworks"
        className="mb-6 inline-block text-sm font-medium text-[#484A36] hover:underline"
      >
        ← Back to Gallery
      </Link>

      <div className="grid gap-8 rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5] p-6 md:grid-cols-2">
        <div className="overflow-hidden rounded-xl bg-[#F4F1EC]">
          <img
            src={artwork.imageUrl}
            alt={artwork.title}
            className="h-full max-h-[520px] w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#e2eaeb] px-3 py-1 text-xs text-[#484A36]">
                {artwork.category}
              </span>
              <span className="rounded-full bg-[#F4F1EC] px-3 py-1 text-xs uppercase text-[#54626f]">
                {artwork.status}
              </span>
            </div>

            <h1 className="text-3xl font-semibold text-[#1F2421]">
              {artwork.title}
            </h1>

            <p className="text-sm text-[#54626f]">
              Artist:{" "}
              <span className="font-medium text-[#1F2421]">
                {artwork.artist?.name || "Artist"}
              </span>
            </p>

            <p className="text-2xl font-semibold text-[#484A36]">
              ${Number(artwork.price).toFixed(2)}
            </p>

            <p className="whitespace-pre-line text-sm leading-relaxed text-[#1F2421]/90">
              {artwork.description}
            </p>
          </div>

          <div className="flex flex-wrap gap-3 pt-4">
            <Link
              href={`/artworks/${artwork._id}/edit`}
              className="rounded-lg border border-[#484A36] px-4 py-2 text-sm font-medium text-[#484A36]"
            >
              Edit Artwork
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
