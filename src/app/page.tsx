import { Suspense } from "react";
import Link from "next/link";
import {
  Palette,
  Sparkles,
  Box,
  Camera,
  PenTool,
  Layers,
  Award,
} from "lucide-react";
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

type TopArtist = {
  _id: string;
  name: string;
  avatar?: string;
  salesCount: number;
};

const CATEGORIES = [
  { name: "Painting", desc: "Oil, acrylic & canvas originals", icon: Palette },
  { name: "Digital Art", desc: "Limited-edition digital pieces", icon: Sparkles },
  { name: "Sculpture", desc: "Handcrafted 3D & ceramic works", icon: Box },
  { name: "Photography", desc: "Fine art & conceptual prints", icon: Camera },
  { name: "Illustration", desc: "Editorial & character art", icon: PenTool },
  { name: "Other", desc: "Mixed media & experimental", icon: Layers },
];

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

async function getFeaturedArtworks(): Promise<Artwork[]> {
  try {
    const res = await fetch(`${API_BASE}/api/artworks`, {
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

async function getTopArtists(fallbackArtworks: Artwork[]): Promise<TopArtist[]> {
  try {
    const res = await fetch(`${API_BASE}/api/artworks/top-artists`, {
      cache: "no-store",
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.artists) && data.artists.length > 0) {
        return data.artists.slice(0, 3);
      }
    }
  } catch {
    // Fallback below if endpoint isn't seeded yet
  }

  const map = new Map<string, TopArtist>();
  for (const art of fallbackArtworks) {
    const id = art.artist?._id || art.artist?.name;
    if (!id) continue;
    const prev = map.get(id);
    if (prev) {
      prev.salesCount += 1;
    } else {
      map.set(id, {
        _id: id,
        name: art.artist?.name || "Artist",
        avatar: art.artist?.avatar || "",
        salesCount: 0,
      });
    }
  }
  return Array.from(map.values()).slice(0, 3);
}

async function getCategoryCounts(): Promise<Record<string, number>> {
  try {
    const res = await fetch(`${API_BASE}/api/artworks/category-counts`, {
      cache: "no-store",
    });
    if (!res.ok) return {};
    const data = await res.json();
    return data.counts || {};
  } catch {
    return {};
  }
}

async function DynamicSections() {
  const [featured, categoryCounts] = await Promise.all([
    getFeaturedArtworks(),
    getCategoryCounts(),
  ]);
  const topArtists = await getTopArtists(featured);

  return (
    <>
      {/* Featured Artworks */}
      <section className="animate-fade-up space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-semibold text-ink dark:text-almond">
              Featured Artworks
            </h2>
            <p className="text-sm text-muted dark:text-[#A8B4C0]">
              Latest original pieces curated from our artist community.
            </p>
          </div>
          <Link
            href="/artworks"
            className="text-sm font-medium text-olive hover:underline dark:text-almond"
          >
            View All →
          </Link>
        </div>

        {featured.length === 0 ? (
          <div className="rounded-2xl border border-border-soft bg-surface p-10 text-center text-sm text-muted dark:border-[#3D2E2E] dark:bg-[#241B1B] dark:text-[#A8B4C0]">
            No artworks published yet. Check back soon or add the first piece!
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((art, index) => (
              <Link
                key={art._id}
                href={`/artworks/${art._id}`}
                style={{ animationDelay: `${index * 70}ms` }}
                className="animate-fade-up group overflow-hidden rounded-2xl border border-border-soft bg-surface transition duration-300 hover:-translate-y-1.5 hover:shadow-lg dark:border-[#3D2E2E] dark:bg-[#241B1B]"
              >
                <div className="relative h-56 overflow-hidden bg-almond dark:bg-[#1A1414]">
                  <img
                    src={art.imageUrl}
                    alt={art.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  {art.status === "sold" && (
                    <span className="absolute right-3 top-3 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-medium text-white">
                      Sold
                    </span>
                  )}
                </div>
                <div className="space-y-1 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-almond px-2.5 py-0.5 text-xs text-ink dark:bg-[#3D2E2E] dark:text-almond">
                      {art.category}
                    </span>
                    <span className="text-sm font-semibold text-olive dark:text-almond">
                      ${Number(art.price).toFixed(2)}
                    </span>
                  </div>
                  <h3 className="truncate text-lg font-semibold text-ink dark:text-almond">
                    {art.title}
                  </h3>
                  <p className="text-xs text-muted dark:text-[#A8B4C0]">
                    By {art.artist?.name || "Artist"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Top Artists */}
      <section className="animate-fade-up space-y-6">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-olive dark:text-almond" />
          <div>
            <h2 className="text-2xl font-semibold text-ink dark:text-almond">
              Top Artists
            </h2>
            <p className="text-sm text-muted dark:text-[#A8B4C0]">
              Creators leading ArtHub by completed sales.
            </p>
          </div>
        </div>

        {topArtists.length === 0 ? (
          <div className="rounded-2xl border border-border-soft bg-surface p-8 text-center text-sm text-muted dark:border-[#3D2E2E] dark:bg-[#241B1B] dark:text-[#A8B4C0]">
            Top artists will appear here once sales are recorded.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-3">
            {topArtists.map((artist, idx) => (
              <div
                key={artist._id}
                style={{ animationDelay: `${idx * 90}ms` }}
                className="animate-fade-up flex items-center gap-4 rounded-2xl border border-border-soft bg-surface p-5 transition duration-300 hover:-translate-y-1 hover:shadow-md dark:border-[#3D2E2E] dark:bg-[#241B1B]"
              >
                {artist.avatar ? (
                  <img
                    src={artist.avatar}
                    alt={artist.name}
                    className="h-14 w-14 rounded-full object-cover ring-2 ring-border-soft dark:ring-[#3D2E2E]"
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-olive text-lg font-semibold text-almond">
                    {artist.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-muted dark:text-[#A8B4C0]">
                    #{idx + 1} Top Seller
                  </span>
                  <h3 className="font-semibold text-ink dark:text-almond">
                    {artist.name}
                  </h3>
                  <p className="text-xs text-muted dark:text-[#A8B4C0]">
                    {artist.salesCount} {artist.salesCount === 1 ? "sale" : "sales"}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Art Categories */}
      <section className="animate-fade-up space-y-6">
        <div>
          <h2 className="text-2xl font-semibold text-ink dark:text-almond">
            Art Categories
          </h2>
          <p className="text-sm text-muted dark:text-[#A8B4C0]">
            Browse by medium and find the style that speaks to you.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((cat, idx) => {
            const Icon = cat.icon;
            const count = categoryCounts[cat.name] ?? 0;
            return (
              <Link
                key={cat.name}
                href={`/artworks?category=${encodeURIComponent(cat.name)}`}
                style={{ animationDelay: `${idx * 60}ms` }}
                className="animate-fade-up group flex items-start gap-4 rounded-2xl border border-border-soft bg-surface p-5 transition duration-300 hover:-translate-y-0.5 hover:border-olive dark:border-[#3D2E2E] dark:bg-[#241B1B] dark:hover:border-almond"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-almond text-olive transition group-hover:bg-olive group-hover:text-almond dark:bg-[#3D2E2E] dark:text-almond">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-ink dark:text-almond">
                      {cat.name}
                    </h3>
                    <span className="rounded-full bg-almond px-2.5 py-0.5 text-xs font-medium text-muted dark:bg-[#3D2E2E] dark:text-[#A8B4C0]">
                      {count} {count === 1 ? "work" : "works"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted dark:text-[#A8B4C0]">
                    {cat.desc}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}

export default function HomePage() {
  return (
    <main className="mx-auto max-w-6xl space-y-16 px-4 py-8">
      <div className="animate-fade-up">
        <HeroBanner />
      </div>

      <Suspense
        fallback={
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-2xl border border-border-soft bg-surface dark:border-[#3D2E2E] dark:bg-[#241B1B]"
              />
            ))}
          </div>
        }
      >
        <DynamicSections />
      </Suspense>
    </main>
  );
}
