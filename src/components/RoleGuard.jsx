"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function RoleGuard({ allowedRoles = ["artist", "admin"], children }) {
  const { user, loading } = useAuth() || {};
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (!allowedRoles.includes(user.role)) {
      router.replace("/artworks");
    }
  }, [user, loading, allowedRoles, router]);

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 text-sm text-[#54626f]">
        Checking permissions...
      </div>
    );
  }

  if (!user || !allowedRoles.includes(user.role)) return null;

  return children;
}
