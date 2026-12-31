"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";

function RoleGuardInner({
  allowedRoles = ["artist", "admin"],
  fallbackHref = "/dashboard/user",
  children,
}) {
  const pathname = usePathname();

  return children;
}

export default function RoleGuard(props) {
  return (
    <Suspense fallback={<div className="p-6 text-sm">Loading...</div>}>
      <RoleGuardInner {...props} />
    </Suspense>
  );
}
