"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import RoleGuard from "@/components/RoleGuard";
import { useAuth } from "@/context/AuthContext";
import ProfileSettingsPanel from "@/components/dashboard/ProfileSettingsPanel";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/+$/, "");

const TIERS = [
  { key: "free", name: "Free (Default)", limit: "3 paintings", max: 3, price: "$0" },
  { key: "pro", name: "Pro", limit: "9 paintings", max: 9, price: "$9.99" },
  { key: "premium", name: "Premium", limit: "Unlimited", max: Infinity, price: "$19.99" },
];

function getToken(propToken) {
  if (propToken) return propToken;
  if (typeof window === "undefined") return "";
  return localStorage.getItem("token") || localStorage.getItem("arthub_token") || "";
}

function UserDashboardContent() {
  const { user, token } = useAuth() || {};
  const [tab, setTab] = useState("purchases");
  const [purchases, setPurchases] = useState([]);
  const [tier, setTier] = useState("free");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const authToken = getToken(token);
    const headers = authToken ? { Authorization: `Bearer ${authToken}` } : {};

    Promise.all([
      fetch(`${API}/api/payments/my-purchases`, { headers, credentials: "include" })
        .then((r) => (r.ok ? r.json() : { purchases: [] }))
        .catch(() => ({ purchases: [] })),
      fetch(`${API}/api/auth/me`, { headers, credentials: "include" })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null),
    ]).then(([purchaseData, meData]) => {
      setPurchases(purchaseData.purchases || purchaseData || []);
      if (meData?.user?.subscriptionTier) setTier(meData.user.subscriptionTier);
      setLoading(false);
    });
  }, [user, token]);

  const handleUpgrade = async (tierKey) => {
    const authToken = getToken(token);
    const res = await fetch(`${API}/api/payments/subscription-checkout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
      credentials: "include",
      body: JSON.stringify({ tier: tierKey }),
    });
    const data = await res.json();
    if (data?.url) window.location.href = data.url;
  };

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Collector Dashboard</h1>
          <p className="text-sm text-[#54626f]">
            View purchases, gallery, subscription limits, and comments on artwork pages.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            ["purchases", "Purchase History"],
            ["gallery", "Bought Artworks"],
            ["tiers", "Subscription Tiers"],
            ["profile", "Profile"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-lg px-3.5 py-2 text-sm font-medium ${
                tab === key
                  ? "bg-[#484A36] text-[#FAF8F5]"
                  : "border border-[#484A36]/25 bg-[#FAF8F5] text-[#1F2421]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-[#54626f]">Loading...</p>
      ) : tab === "purchases" ? (
        <div className="overflow-x-auto rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#484A36]/15 bg-[#F4F1EC] text-[#484A36]">
              <tr>
                <th className="px-4 py-3">Artwork</th>
                <th className="px-4 py-3">Artist</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Purchase Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#484A36]/10">
              {purchases.map((p) => (
                <tr key={p._id}>
                  <td className="px-4 py-3 font-medium">{p.artwork?.title || p.artworkTitle}</td>
                  <td className="px-4 py-3">{p.artist?.name || p.artistName || "Artist"}</td>
                  <td className="px-4 py-3">${Number(p.amount ?? p.artwork?.price ?? 0).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : tab === "gallery" ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {purchases.map((p) => {
            const art = p.artwork || {};
            return (
              <Link
                key={p._id}
                href={`/artworks/${art._id || p.artworkId}`}
                className="group overflow-hidden rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5]"
              >
                <img
                  src={art.imageUrl || "/placeholder.png"}
                  alt={art.title || "Artwork"}
                  className="h-52 w-full object-cover transition group-hover:scale-[1.02]"
                />
                <div className="p-4">
                  <p className="font-semibold text-[#1F2421]">{art.title || p.artworkTitle}</p>
                  <p className="text-xs text-[#54626f]">View details →</p>
                </div>
              </Link>
            );
          })}
        </div>
      ) : tab === "tiers" ? (
        <div className="grid gap-5 md:grid-cols-3">
          {TIERS.map((t) => {
            const active = tier === t.key;
            return (
              <div
                key={t.key}
                className="rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5] p-6 space-y-3"
              >
                <p className="text-xs uppercase tracking-wide text-[#54626f]">{t.name}</p>
                <p className="text-3xl font-bold text-[#484A36]">{t.price}</p>
                <p className="text-sm">Max Purchases: <strong>{t.limit}</strong></p>
                <button
                  type="button"
                  disabled={active || t.key === "free"}
                  onClick={() => handleUpgrade(t.key)}
                  className="w-full rounded-lg bg-[#484A36] py-2 text-sm font-medium text-[#FAF8F5] disabled:opacity-50"
                >
                  {active ? "Current Plan" : t.key === "free" ? "Default" : `Upgrade to ${t.name}`}
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <ProfileSettingsPanel />
      )}
    </main>
  );
}

export default function UserDashboardPage() {
  return (
    <RoleGuard allowedRoles={["user", "artist", "admin"]}>
      <UserDashboardContent />
    </RoleGuard>
  );
}
