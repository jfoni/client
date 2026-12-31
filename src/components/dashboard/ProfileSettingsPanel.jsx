"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

const API = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

function getToken(propToken) {
  if (propToken) return propToken;
  if (typeof window === "undefined") return "";
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("arthub_token") ||
    ""
  );
}

export default function ProfileSettingsPanel() {
  const { user, token, setUser } = useAuth() || {};
  const [name, setName] = useState("");
  const [avatar, setAvatar] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [savingPass, setSavingPass] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setAvatar(user.avatar || "");
    }
  }, [user]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const authToken = getToken(token);
      const res = await fetch(`${API}/api/auth/profile`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({ name, avatar }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Failed to update profile");
      setUser?.(data.user);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setSavingPass(true);
    try {
      const authToken = getToken(token);
      const res = await fetch(`${API}/api/auth/password`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Failed to change password");
      setCurrentPassword("");
      setNewPassword("");
      toast.success("Password changed");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSavingPass(false);
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form
        onSubmit={handleProfileSave}
        className="space-y-4 rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5] p-6 dark:border-[#3D2E2E] dark:bg-[#241B1B]"
      >
        <h3 className="text-lg font-semibold text-[#484A36] dark:text-[#FAF8F5]">
          Edit Profile
        </h3>
        <div>
          <label className="mb-1 block text-xs font-medium">Full Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full rounded-lg border border-[#484A36]/25 bg-white px-3 py-2 text-sm text-[#1F2421]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">
            Avatar URL (imgBB)
          </label>
          <input
            value={avatar}
            onChange={(e) => setAvatar(e.target.value)}
            placeholder="https://i.ibb.co/..."
            className="w-full rounded-lg border border-[#484A36]/25 bg-white px-3 py-2 text-sm text-[#1F2421]"
          />
        </div>
        <button
          type="submit"
          disabled={savingProfile}
          className="rounded-lg bg-[#484A36] px-4 py-2 text-sm font-medium text-[#FAF8F5] disabled:opacity-60"
        >
          {savingProfile ? "Saving..." : "Save Profile"}
        </button>
      </form>

      <form
        onSubmit={handlePasswordChange}
        className="space-y-4 rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5] p-6 dark:border-[#3D2E2E] dark:bg-[#241B1B]"
      >
        <h3 className="text-lg font-semibold text-[#484A36] dark:text-[#FAF8F5]">
          Change Password
        </h3>
        <div>
          <label className="mb-1 block text-xs font-medium">
            Current Password
          </label>
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
            className="w-full rounded-lg border border-[#484A36]/25 bg-white px-3 py-2 text-sm text-[#1F2421]"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">
            New Password (6+ chars)
          </label>
          <input
            type="password"
            minLength={6}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
            className="w-full rounded-lg border border-[#484A36]/25 bg-white px-3 py-2 text-sm text-[#1F2421]"
          />
        </div>
        <button
          type="submit"
          disabled={savingPass}
          className="rounded-lg bg-[#484A36] px-4 py-2 text-sm font-medium text-[#FAF8F5] disabled:opacity-60"
        >
          {savingPass ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}
