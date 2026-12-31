import ArtworkDetailsClient from "@/components/ArtworkDetailsClient";

async function getInitialArtwork(id) {
  const baseUrl = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
  ).replace(/\/+$/, "");

  try {
    const res = await fetch(`${baseUrl}/api/artworks/${id}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.artwork || null;
  } catch {
    return null;
  }
}

export default async function ArtworkDetailsPage({ params }) {
  const { id } = await params;
  const initialArtwork = await getInitialArtwork(id);

  return (
    <ArtworkDetailsClient artworkId={id} initialArtwork={initialArtwork} />
  );
}
