"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { user, loading } = useAuth() || {};

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (user.role === "admin") router.replace("/dashboard/admin");
    else if (user.role === "artist") router.replace("/dashboard/artist");
    else router.replace("/dashboard/user");
  }, [user, loading, router]);

  return (
    <main className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-[#54626f]">
      Redirecting to your dashboard...
    </main>
  );
}
