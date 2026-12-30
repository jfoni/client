import { Suspense } from "react";
import Link from "next/link";
import HeroBanner from "@/components/HeroBanner";

type Artwork = {
  _id: string;
  title: string;
  imageUrl: string;
  price: number;
  category: string;
  status?: string;
  artist?: {
    _id?: string;
    name?: string;
    avatar?: string;
  };
};

const CATEGORIES = [
  { name: "Painting", desc: "Oil, acrylic & canvas originals" },
  { name: "Digital Art", desc: "Limited-edition digital pieces" },
  { name: "Sculpture", desc: "Handcrafted 3D & ceramic works" },
  { name: "Photography", desc: "Fine art & conceptual prints" },
  { name: "Illustration", desc: "Editorial & character art" },
  { name: "Other", desc: "Mixed media & experimental" },
];

async function getFeaturedArtworks(): Promise<Artwork[]> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    const res = await fetch(`${baseUrl}/api/artworks`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    const list: Artwork[] = data.artworks || [];
    return list.slice(0, 6);
  } catch {
    return [];
  }
}

async function DynamicSections() {
  const featured = await getFeaturedArtworks();

  const artistMap = new Map<string, { name: string; avatar: string; count: number }>();
  for (const art of featured) {
    const id = art.artist?._id || art.artist?.name;
    if (!id) continue;
    const prev = artistMap.get(id);
    if (prev) {
      prev.count += 1;
    } else {
      artistMap.set(id, {
        name: art.artist?.name || "Artist",
        avatar: art.artist?.avatar || "",
        count: 1,
      });
    }
  }
  const topArtists = Array.from(artistMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  return (
    <>
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-[#1F2421] dark:text-[#FAF8F5]">
              Featured Artworks
            </h2>
            <p className="text-sm text-[#54626f] dark:text-[#FAF8F5]/70">
              Latest original pieces curated from our artist community.
            </p>
          </div>
          <Link
            href="/artworks"
            className="text-sm font-medium text-[#484A36] hover:underline dark:text-[#e2eaeb]"
          >
            View All →
          </Link>
        </div>

        {featured.length === 0 ? (
          <div className="rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5] p-10 text-center text-sm text-[#54626f]">
            No artworks published yet. Check back soon or add the first piece!
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((art) => (
              <Link
                key={art._id}
                href={`/artworks/${art._id}`}
                className="group overflow-hidden rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5] transition hover:-translate-y-1 hover:shadow-md"
              >
                <div className="relative h-56 overflow-hidden bg-[#F4F1EC]">
                  <img
                    src={art.imageUrl}
                    alt={art.title}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  {art.status === "sold" && (
                    <span className="absolute right-3 top-3 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-medium text-white">
                      Sold
                    </span>
                  )}
                </div>
                <div className="space-y-1 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#e2eaeb] px-2.5 py-0.5 text-xs text-[#484A36]">
                      {art.category}
                    </span>
                    <span className="text-sm font-semibold text-[#484A36]">
                      ${Number(art.price).toFixed(2)}
                    </span>
                  </div>
                  <h3 className="truncate text-lg font-semibold text-[#1F2421]">
                    {art.title}
                  </h3>
                  <p className="text-xs text-[#54626f]">
                    By {art.artist?.name || "Artist"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-[#1F2421] dark:text-[#FAF8F5]">
            Top Artists
          </h2>
          <p className="text-sm text-[#54626f] dark:text-[#FAF8F5]/70">
            Meet the creators shaping ArtHub.
          </p>
        </div>

        {topArtists.length === 0 ? (
          <div className="rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5] p-8 text-center text-sm text-[#54626f]">
            Artists will appear here once artworks are published.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-3">
            {topArtists.map((artist) => (
              <div
                key={artist.name}
                className="flex items-center gap-4 rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5] p-5"
              >
                {artist.avatar ? (
                  <img
                    src={artist.avatar}
                    alt={artist.name}
                    className="h-14 w-14 rounded-full object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#484A36] text-lg font-semibold text-[#FAF8F5]">
                    {artist.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <h3 className="font-semibold text-[#1F2421]">{artist.name}</h3>
                  <p className="text-xs text-[#54626f]">
                    {artist.count} featured {artist.count === 1 ? "work" : "works"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl space-y-16 px-4 py-8">
      <HeroBanner />

      <Suspense
        fallback={
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-2xl border border-[#484A36]/15 bg-[#F4F1EC]"
              />
            ))}
          </div>
        }
      >
        <DynamicSections />
      </Suspense>

      <section className="space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-[#1F2421] dark:text-[#FAF8F5]">
            Art Categories
          </h2>
          <p className="text-sm text-[#54626f] dark:text-[#FAF8F5]/70">
            Browse by medium and find the style that speaks to you.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              href={`/artworks?category=${encodeURIComponent(cat.name)}`}
              className="rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5] p-5 transition hover:border-[#484A36] hover:bg-[#F4F1EC]"
            >
              <h3 className="text-base font-semibold text-[#484A36]">
                {cat.name}
              </h3>
              <p className="mt-1 text-xs text-[#54626f]">{cat.desc}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
