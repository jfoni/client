"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import GoogleAuthButton from "@/components/GoogleAuthButton";

export default function LoginPage() {
  const router = useRouter();
  const { loginWithToken } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
        <h1 className="text-3xl font-bold text-ink dark:text-almond text-center">
          Welcome back to ArtHub
        </h1>
        <p className="mt-2 text-base text-muted dark:text-[#A8B4C0] text-center">
          Sign in to continue exploring and collecting art
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label className="block text-base font-medium mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-border-soft dark:border-[#3D2E2E] bg-white/80 dark:bg-[#1A1414] px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-olive"
            />
          </div>

          <div>
            <label className="block text-base font-medium mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-border-soft dark:border-[#3D2E2E] bg-white/80 dark:bg-[#1A1414] pl-4 pr-12 py-3 text-base focus:outline-none focus:ring-2 focus:ring-olive"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted dark:text-[#A8B4C0] hover:text-ink dark:hover:text-almond transition"
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-olive hover:bg-olive-hover text-almond font-medium py-3 text-base transition disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Login"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-sm text-muted dark:text-[#A8B4C0]">
          <span className="h-px flex-1 bg-border-soft dark:bg-[#3D2E2E]" />
          OR
          <span className="h-px flex-1 bg-border-soft dark:bg-[#3D2E2E]" />
        </div>

        <GoogleAuthButton label="Sign in with Google" />

        <p className="mt-6 text-center text-base text-muted dark:text-[#A8B4C0]">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-semibold text-olive dark:text-almond hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}
