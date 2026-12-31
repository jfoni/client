import { Suspense } from "react";
import ArtworkDetailsClient from "@/components/ArtworkDetailsClient";

function DetailsFallback() {
  return (
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-10">
      <div className="h-5 w-32 animate-pulse rounded bg-surface dark:bg-[#241B1B]" />
      <div className="grid gap-8 rounded-2xl border border-border-soft bg-surface p-6 dark:border-[#3D2E2E] dark:bg-[#241B1B] md:grid-cols-2">
        <div className="aspect-[4/3] w-full animate-pulse rounded-xl bg-almond dark:bg-[#1A1414]" />
        <div className="space-y-4">
          <div className="h-6 w-28 animate-pulse rounded-full bg-almond dark:bg-[#1A1414]" />
          <div className="h-9 w-3/4 animate-pulse rounded bg-almond dark:bg-[#1A1414]" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-almond dark:bg-[#1A1414]" />
          <div className="h-28 w-full animate-pulse rounded bg-almond dark:bg-[#1A1414]" />
        </div>
      </div>
    </main>
  );
}

async function ArtworkDetailsLoader({ params }) {
  const { id } = await params;
  return <ArtworkDetailsClient artworkId={id} initialArtwork={null} />;
}

export default function ArtworkDetailsPage({ params }) {
  return (
    <Suspense fallback={<DetailsFallback />}>
      <ArtworkDetailsLoader params={params} />
    </Suspense>
  );
}
