"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import GoogleAuthButton from "@/components/GoogleAuthButton";

export default function RegisterPage() {
  const router = useRouter();
  const { loginWithToken } = useAuth();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "user" as "user" | "artist",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify(form),
      });
      loginWithToken(data.token, data.user);
      toast.success("Account created successfully!");
      router.push("/");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Registration failed";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border-soft bg-surface dark:bg-[#241B1B] dark:border-[#3D2E2E] p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-ink dark:text-almond text-center">
          Create your ArtHub account
        </h1>
        <p className="mt-1 text-sm text-muted dark:text-[#A8B4C0] text-center">
          Join as a buyer or showcase your art as an artist
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your full name"
              className="w-full rounded-lg border border-border-soft dark:border-[#3D2E2E] bg-white/80 dark:bg-[#1A1414] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-olive"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-border-soft dark:border-[#3D2E2E] bg-white/80 dark:bg-[#1A1414] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-olive"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="At least 6 characters"
              className="w-full rounded-lg border border-border-soft dark:border-[#3D2E2E] bg-white/80 dark:bg-[#1A1414] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-olive"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Confirm Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              placeholder="Repeat password"
              className="w-full rounded-lg border border-border-soft dark:border-[#3D2E2E] bg-white/80 dark:bg-[#1A1414] px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-olive"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Account Role</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setForm({ ...form, role: "user" })}
                className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition ${
                  form.role === "user"
                    ? "bg-olive text-almond border-olive"
                    : "border-border-soft dark:border-[#3D2E2E] hover:bg-black/5 dark:hover:bg-white/5"
                }`}
              >
                Buyer (User)
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, role: "artist" })}
                className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition ${
                  form.role === "artist"
                    ? "bg-olive text-almond border-olive"
                    : "border-border-soft dark:border-[#3D2E2E] hover:bg-black/5 dark:hover:bg-white/5"
                }`}
              >
                Artist
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-olive hover:bg-olive-hover text-almond font-medium py-2.5 text-sm transition disabled:opacity-60"
          >
            {submitting ? "Creating account..." : "Register"}
          </button>
        </form>

        <div className="my-4 flex items-center gap-3 text-xs text-muted dark:text-[#A8B4C0]">
          <span className="h-px flex-1 bg-border-soft dark:bg-[#3D2E2E]" />
          OR
          <span className="h-px flex-1 bg-border-soft dark:bg-[#3D2E2E]" />
        </div>

        <GoogleAuthButton role={form.role} label="Sign up with Google" />

        <p className="mt-6 text-center text-sm text-muted dark:text-[#A8B4C0]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-olive dark:text-almond hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
