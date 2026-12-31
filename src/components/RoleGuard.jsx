"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function RoleGuard({
  allowedRoles = ["artist", "admin"],
  fallbackHref = "/dashboard/user",
  children,
}) {
  const { user, loading } = useAuth() || {};
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      if (pathname !== "/login") router.replace("/login");
      return;
    }
    if (!allowedRoles.includes(user.role)) {
      const target = user.role === "user" ? "/dashboard/user" : fallbackHref;
      if (pathname !== target) router.replace(target);
    }
  }, [user, loading, allowedRoles, fallbackHref, pathname, router]);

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
