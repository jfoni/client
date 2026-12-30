"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import GoogleAuthButton from "@/components/GoogleAuthButton";

export default function LoginPage() {
  const router = useRouter();
  const { loginWithToken } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      loginWithToken(data.token, data.user);
      toast.success(`Welcome back, ${data.user.name}!`);

      if (data.user.role === "admin") {
        router.push("/dashboard/admin");
      } else if (data.user.role === "artist") {
        router.push("/dashboard/artist");
      } else {
        router.push("/");
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Login failed";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border-soft bg-surface dark:bg-[#241B1B] dark:border-[#3D2E2E] p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-ink dark:text-almond text-center">
          Welcome back to ArtHub
        </h1>
        <p className="mt-1 text-sm text-muted dark:text-[#A8B4C0] text-center">
          Sign in to continue exploring and collecting art
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-border-soft dark:border-[#3D2E2E] bg-white/80 dark:bg-[#1A1414] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-olive"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-lg border border-border-soft dark:border-[#3D2E2E] bg-white/80 dark:bg-[#1A1414] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-olive"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-olive hover:bg-olive-hover text-almond font-medium py-2.5 text-sm transition disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Login"}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3 text-xs text-muted dark:text-[#A8B4C0]">
          <span className="h-px flex-1 bg-border-soft dark:bg-[#3D2E2E]" />
          OR
          <span className="h-px flex-1 bg-border-soft dark:bg-[#3D2E2E]" />
        </div>

        <GoogleAuthButton label="Sign in with Google" />

        <p className="mt-6 text-center text-sm text-muted dark:text-[#A8B4C0]">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-semibold text-olive dark:text-almond hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
