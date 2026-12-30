"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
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
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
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
        <h1 className="text-3xl font-bold text-ink dark:text-almond text-center">
          Create your ArtHub account
        </h1>
        <p className="mt-2 text-base text-muted dark:text-[#A8B4C0] text-center">
          Join as a buyer or showcase your art as an artist
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-5">
          <div>
            <label className="block text-base font-medium mb-1.5">Full Name</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your full name"
              className="w-full rounded-lg border border-border-soft dark:border-[#3D2E2E] bg-white/80 dark:bg-[#1A1414] px-4 py-3 text-base focus:outline-none focus:ring-2 focus:ring-olive"
            />
          </div>

          <div>
            <label className="block text-base font-medium mb-1.5">Email</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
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
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="At least 6 characters"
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

          <div>
            <label className="block text-base font-medium mb-1.5">Confirm Password</label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                required
                minLength={6}
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                placeholder="Repeat password"
                className="w-full rounded-lg border border-border-soft dark:border-[#3D2E2E] bg-white/80 dark:bg-[#1A1414] pl-4 pr-12 py-3 text-base focus:outline-none focus:ring-2 focus:ring-olive"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted dark:text-[#A8B4C0] hover:text-ink dark:hover:text-almond transition"
              >
                {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-base font-medium mb-2">Account Role</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setForm({ ...form, role: "user" })}
                className={`rounded-lg border px-3 py-3 text-base font-medium transition ${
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
                className={`rounded-lg border px-3 py-3 text-base font-medium transition ${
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
            className="w-full rounded-lg bg-olive hover:bg-olive-hover text-almond font-medium py-3 text-base transition disabled:opacity-60"
          >
            {submitting ? "Creating account..." : "Register"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-sm text-muted dark:text-[#A8B4C0]">
          <span className="h-px flex-1 bg-border-soft dark:bg-[#3D2E2E]" />
          OR
          <span className="h-px flex-1 bg-border-soft dark:bg-[#3D2E2E]" />
        </div>

        <GoogleAuthButton role={form.role} label="Sign up with Google" />

        <p className="mt-6 text-center text-base text-muted dark:text-[#A8B4C0]">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-olive dark:text-almond hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
