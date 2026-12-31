"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import RoleGuard from "@/components/RoleGuard";
import { useAuth } from "@/context/AuthContext";
import ProfileSettingsPanel from "@/components/dashboard/ProfileSettingsPanel";

const API = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(
  /\/+$/,
  ""
);

const TIERS = [
  { key: "free", name: "Free (Default)", limit: "3 paintings", max: 3, price: "$0" },
  { key: "pro", name: "Pro", limit: "9 paintings", max: 9, price: "$9.99" },
  { key: "premium", name: "Premium", limit: "Unlimited", max: Infinity, price: "$19.99" },
];

function getToken(propToken) {
  if (propToken) return propToken;
  if (typeof window === "undefined") return "";
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("arthub_token") ||
    ""
  );
}

function getEntity(value) {
  return value && typeof value === "object" ? value : null;
}

function getId(value) {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object" && value._id) return String(value._id);
  return "";
}

function UserDashboardContent() {
  const { user, token } = useAuth() || {};
  const [tab, setTab] = useState("purchases");
  const [purchases, setPurchases] = useState([]);
  const [tier, setTier] = useState("free");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboardData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError("");

    const authToken = getToken(token);
    const headers = authToken ? { Authorization: `Bearer ${authToken}` } : {};

    try {
      const [purchaseRes, meRes] = await Promise.all([
        fetch(`${API}/api/payments/my-purchases`, { headers, credentials: "include" }),
        fetch(`${API}/api/auth/me`, { headers, credentials: "include" }),
      ]);

      const purchaseData = await purchaseRes.json().catch(() => ({}));
      if (!purchaseRes.ok) {
        throw new Error(purchaseData?.message || `Purchases error (${purchaseRes.status})`);
      }

      const list = Array.isArray(purchaseData)
        ? purchaseData
        : purchaseData?.purchases || purchaseData?.transactions || [];
      setPurchases(list);

      if (meRes.ok) {
        const meData = await meRes.json().catch(() => null);
        if (meData?.user?.subscriptionTier) {
          setTier(meData.user.subscriptionTier);
        }
      }
    } catch (err) {
      setError(err?.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, [user, token]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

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
    const data = await res.json().catch(() => ({}));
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

      {error && (
        <div className="flex items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-100 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={loadDashboardData}
            className="rounded-md bg-red-700 px-3 py-1 text-xs font-medium text-white"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-[#54626f]">Loading...</p>
      ) : tab === "purchases" ? (
        purchases.length === 0 ? (
          <div className="rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5] p-8 text-center text-sm text-[#54626f]">
            No purchases found yet.
          </div>
        ) : (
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
                {purchases.map((p) => {
                  const art = getEntity(p.artwork) || getEntity(p.artworkId) || {};
                  const artist = getEntity(p.artist) || getEntity(p.artistId) || {};
                  return (
                    <tr key={p._id}>
                      <td className="px-4 py-3 font-medium">
                        {art.title || p.artworkTitle || "Artwork"}
                      </td>
                      <td className="px-4 py-3">
                        {artist.name || p.artistName || "Artist"}
                      </td>
                      <td className="px-4 py-3">
                        ${Number(p.amount ?? art.price ?? 0).toFixed(2)}
                      </td>
                      <td className="px-4 py-3">
                        {p.createdAt ? new Date(p.createdAt).toLocaleDateString() : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )
      ) : tab === "gallery" ? (
        purchases.length === 0 ? (
          <div className="rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5] p-8 text-center text-sm text-[#54626f]">
            No bought artworks to display yet.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {purchases.map((p) => {
              const art = getEntity(p.artwork) || getEntity(p.artworkId) || {};
              const artworkId = getId(p.artwork) || getId(p.artworkId);
              const imageSrc =
                art.imageUrl ||
                art.image ||
                art.img ||
                (Array.isArray(art.images) ? art.images[0] : "") ||
                "";
              const title = art.title || p.artworkTitle || "Artwork";

              const cardBody = (
                <>
                  {imageSrc ? (
                    <img
                      src={imageSrc}
                      alt={title}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                        const fallback = e.currentTarget.nextElementSibling;
                        if (fallback) fallback.style.display = "flex";
                      }}
                      className="h-52 w-full object-cover transition group-hover:scale-[1.02]"
                    />
                  ) : null}
                  <div
                    style={{ display: imageSrc ? "none" : "flex" }}
                    className="h-52 w-full items-center justify-center bg-[#F4F1EC] text-xs font-medium text-[#54626f]"
                  >
                    No Preview Available
                  </div>
                  <div className="p-4">
                    <p className="font-semibold text-[#1F2421]">{title}</p>
                    <p className="text-xs text-[#54626f]">
                      {artworkId ? "View details →" : "Details unavailable"}
                    </p>
                  </div>
                </>
              );

              if (!artworkId) {
                return (
                  <div
                    key={p._id}
                    className="group overflow-hidden rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5]"
                  >
                    {cardBody}
                  </div>
                );
              }

              return (
                <Link
                  key={p._id}
                  href={`/artworks/${artworkId}`}
                  className="group overflow-hidden rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5]"
                >
                  {cardBody}
                </Link>
              );
            })}
          </div>
        )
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
                <p className="text-sm">
                  Max Purchases: <strong>{t.limit}</strong>
                </p>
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
