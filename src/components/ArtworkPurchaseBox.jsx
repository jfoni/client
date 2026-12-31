"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

function resolveToken(authToken) {
  if (authToken) return authToken;
  if (typeof window === "undefined") return "";
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("arthub_token") ||
    localStorage.getItem("accessToken") ||
    ""
  );
}

export default function ArtworkPurchaseBox({ artwork, onPurchased }) {
  const { user, token: authToken } = useAuth() || {};
  const router = useRouter();
  const searchParams = useSearchParams();

  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [error, setError] = useState("");

  const verifyingRef = useRef(false);

  const artistId = artwork.artist?._id || artwork.artist;
  const isOwner = Boolean(
    user && artistId && String(user._id) === String(artistId)
  );
  const isSold = String(artwork.status || "").toLowerCase() === "sold";

  useEffect(() => {
    const payment = searchParams.get("payment");
    const sessionId = searchParams.get("session_id");

    if (payment === "cancelled") {
      const msg = "Checkout was cancelled. You can try again anytime.";
      setError(msg);
      toast.error(msg);
      router.replace(`/artworks/${artwork._id}`, { scroll: false });
      return;
    }

    const activeToken = resolveToken(authToken);
    if (payment !== "success" || !sessionId || (!user && !activeToken)) {
      return;
    }

    const storageKey = `arthub_verified_${sessionId}`;
    if (verifyingRef.current || sessionStorage.getItem(storageKey)) {
      return;
    }

    verifyingRef.current = true;
    sessionStorage.setItem(storageKey, "pending");

    const baseUrl = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
    ).replace(/\/+$/, "");

    const endpoint = `${baseUrl}/api/payments/verify-session`;

    fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
      },
      credentials: "include",
      body: JSON.stringify({ sessionId }),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data?.message || "Verification failed");
        sessionStorage.setItem(storageKey, "done");
        const msg = "Payment verified! Your purchase history has been updated.";
        setStatusMessage(msg);
        toast.success(msg);
        onPurchased?.(data.transaction);
        router.replace(`/artworks/${artwork._id}`, { scroll: false });
        router.refresh();
      })
      .catch((err) => {
        sessionStorage.removeItem(storageKey);
        const msg = err?.message || "Verification failed";
        setError(msg);
        toast.error(msg);
      })
      .finally(() => {
        verifyingRef.current = false;
      });
  }, [searchParams, user, authToken, artwork._id, onPurchased, router]);

  const handleBuy = async () => {
    if (isOwner || isSold) return;
    setError("");
    setStatusMessage("");

    const activeToken = resolveToken(authToken);
    if (!user && !activeToken) {
      router.push(
        `/login?redirect=${encodeURIComponent(`/artworks/${artwork._id}`)}`
      );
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
          ...(activeToken ? { Authorization: `Bearer ${activeToken}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({ artworkId: artwork._id }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Unable to start checkout");
      if (data.url) window.location.href = data.url;
    } catch (err) {
      const msg = err?.message || "Unable to start checkout";
      setError(msg);
      toast.error(msg);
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
      ) : !user && !resolveToken(authToken) ? (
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
