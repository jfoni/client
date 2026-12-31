"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function ArtworkPurchaseBox({ artwork, onPurchased }) {
  const { user, token } = useAuth() || {};
  const router = useRouter();
  const searchParams = useSearchParams();

  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState("");

  const artistId = artwork.artist?._id || artwork.artist;
  const isOwner = Boolean(user && artistId && String(user._id) === String(artistId));
  const isSold = artwork.status === "sold";

  useEffect(() => {
    const payment = searchParams.get("payment");
    const sessionId = searchParams.get("session_id");

    if (payment === "cancelled") {
      setError("Checkout was cancelled. You can try again anytime.");
      return;
    }

    if (payment === "success" && sessionId && user) {
      const baseUrl = (
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
      ).replace(/\/+$/, "");

      fetch(`${baseUrl}/api/payments/verify-session`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({ sessionId }),
      })
        .then(async (res) => {
          const data = await res.json();
          if (!res.ok) throw new Error(data?.message || "Verification failed");
          setStatusMessage(
            "Payment verified! Your purchase history has been updated."
          );
          onPurchased?.(data.transaction);
          router.replace(`/artworks/${artwork._id}`, { scroll: false });
          router.refresh();
        })
        .catch((err) => setError(err.message));
    }
  }, [searchParams, user, token, artwork._id, onPurchased, router]);

  const handleBuy = async () => {
    if (isOwner || isSold) return;
    setError("");
    setStatusMessage("");

    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/artworks/${artwork._id}`)}`);
      return;
    }

    setSubmitting(true);
    try {
      const baseUrl = (
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
      ).replace(/\/+$/, "");

      const res = await fetch(`${baseUrl}/api/payments/checkout-artwork`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({ artworkId: artwork._id }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Unable to start checkout");
      if (data.url) window.location.href = data.url;
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-border-soft bg-almond/50 p-4 dark:border-[#3D2E2E] dark:bg-[#1A1414]">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-muted dark:text-[#A8B4C0]">
          Price
        </span>
        <span className="text-2xl font-bold text-olive dark:text-almond">
          ${Number(artwork.price).toFixed(2)}
        </span>
      </div>

      {statusMessage && (
        <p className="rounded-lg bg-emerald-100 px-3 py-2 text-xs font-medium text-emerald-800">
          {statusMessage}
        </p>
      )}
      {error && (
        <p className="rounded-lg bg-red-100 px-3 py-2 text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      {isSold ? (
        <button
          type="button"
          disabled
          className="w-full cursor-not-allowed rounded-lg bg-muted/60 px-4 py-2.5 text-sm font-medium text-white"
        >
          Sold Out
        </button>
      ) : !user ? (
        <Link
          href={`/login?redirect=${encodeURIComponent(`/artworks/${artwork._id}`)}`}
          className="block w-full rounded-lg bg-olive px-4 py-2.5 text-center text-sm font-medium text-almond transition hover:bg-olive-hover"
        >
          Sign in to Purchase
        </Link>
      ) : (
        <button
          type="button"
          disabled={isOwner || submitting}
          onClick={handleBuy}
          className="w-full rounded-lg bg-olive px-4 py-2.5 text-sm font-medium text-almond transition hover:bg-olive-hover disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isOwner
            ? "You Own This Artwork"
            : submitting
            ? "Redirecting to Stripe..."
            : "Purchase with Stripe"}
        </button>
      )}
    </div>
  );
}
