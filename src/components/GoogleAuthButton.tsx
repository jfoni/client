"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

interface GoogleAuthButtonProps {
  role?: "user" | "artist";
  label?: string;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          prompt: () => void;
        };
      };
    };
  }
}

function decodeJwtPayload(token: string) {
  const base64Url = token.split(".")[1];
  const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
  const jsonPayload = decodeURIComponent(
    atob(base64)
      .split("")
      .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
      .join("")
  );
  return JSON.parse(jsonPayload) as {
    email?: string;
    name?: string;
    picture?: string;
  };
}

export default function GoogleAuthButton({
  role = "user",
  label = "Continue with Google",
}: GoogleAuthButtonProps) {
  const router = useRouter();
  const { loginWithToken } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) {
      toast.error("Google Client ID is not configured yet");
      return;
    }

    setLoading(true);
    try {
      await new Promise<void>((resolve, reject) => {
        if (window.google?.accounts?.id) return resolve();
        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Failed to load Google script"));
        document.head.appendChild(script);
      });

      window.google!.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          try {
            const payload = decodeJwtPayload(response.credential);
            const data = await apiFetch("/api/auth/google", {
              method: "POST",
              body: JSON.stringify({
                email: payload.email,
                name: payload.name,
                avatar: payload.picture || "",
                role,
              }),
            });

            loginWithToken(data.token, data.user);
            toast.success(`Signed in as ${data.user.name}`);

            if (data.user.role === "admin") router.push("/dashboard/admin");
            else if (data.user.role === "artist") router.push("/dashboard/artist");
            else router.push("/");
          } catch (err: unknown) {
            toast.error(err instanceof Error ? err.message : "Google login failed");
          } finally {
            setLoading(false);
          }
        },
      });

      window.google!.accounts.id.prompt();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Google auth error");
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleGoogleLogin}
      disabled={loading}
      className="w-full mt-3 rounded-lg border border-border-soft dark:border-[#3D2E2E] bg-white/80 dark:bg-[#1A1414] hover:bg-white dark:hover:bg-[#2A2020] text-ink dark:text-almond font-medium py-2.5 text-sm transition disabled:opacity-60"
    >
      {loading ? "Connecting Google..." : label}
    </button>
  );
}
