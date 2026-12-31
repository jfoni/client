"use client";

import { useState } from "react";
import { uploadToImgBB } from "@/lib/uploadToImgBB";

const CATEGORIES = [
  "Painting",
  "Digital Art",
  "Sculpture",
  "Photography",
  "Illustration",
  "Other",
];

function resolveToken(propToken) {
  if (propToken) return propToken;
  if (typeof window === "undefined") return "";
  return (
    localStorage.getItem("token") ||
    localStorage.getItem("arthub_token") ||
    ""
  );
}

export default function ArtworkForm({
  initialData = null,
  token,
  onSuccess,
}) {
  const isEdit = Boolean(initialData?._id);

  const [form, setForm] = useState({
    title: initialData?.title || "",
    description: initialData?.description || "",
    category: initialData?.category || "Painting",
    price: initialData?.price ?? "",
    status: initialData?.status || "available",
    imageUrl: initialData?.imageUrl || "",
    imageDeleteUrl: initialData?.imageDeleteUrl || "",
  });

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    setUploading(true);
    try {
      const uploaded = await uploadToImgBB(file);
      setForm((prev) => ({
        ...prev,
        imageUrl: uploaded.imageUrl,
        imageDeleteUrl: uploaded.imageDeleteUrl,
      }));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.imageUrl) {
      setError("Please upload an artwork image first.");
      return;
    }

    setSubmitting(true);
    try {
      const baseUrl = (
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
      ).replace(/\/+$/, "");
      const endpoint = isEdit
        ? `${baseUrl}/api/artworks/${initialData._id}`
        : `${baseUrl}/api/artworks`;

      const authToken = resolveToken(token);

      const res = await fetch(endpoint, {
        method: isEdit ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.message || "Failed to save artwork");
      }

      onSuccess?.(data.artwork);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-[#484A36]/20 bg-[#FAF8F5] p-6 text-[#1F2421]"
    >
      <h2 className="text-xl font-semibold text-[#484A36]">
        {isEdit ? "Edit Artwork" : "Add New Artwork"}
      </h2>

      {error && (
        <p className="rounded-lg bg-red-100 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div>
        <label className="mb-1 block text-sm font-medium">Title</label>
        <input
          type="text"
          required
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full rounded-lg border border-[#484A36]/25 bg-white px-3 py-2"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-sm font-medium">Category</label>
          <select
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full rounded-lg border border-[#484A36]/25 bg-white px-3 py-2"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Price</label>
          <input
            type="number"
            min="0"
            step="0.01"
            required
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="w-full rounded-lg border border-[#484A36]/25 bg-white px-3 py-2"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Status</label>
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="w-full rounded-lg border border-[#484A36]/25 bg-white px-3 py-2"
          >
            <option value="available">Available</option>
            <option value="sold">Sold</option>
            <option value="hidden">Hidden</option>
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Description</label>
        <textarea
          rows={4}
          required
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full rounded-lg border border-[#484A36]/25 bg-white px-3 py-2"
        />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Artwork Image</label>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="block w-full text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-[#484A36] file:px-4 file:py-2 file:text-[#FAF8F5]"
        />
        {uploading && (
          <p className="mt-1 text-xs text-[#484A36]">Uploading to imgBB...</p>
        )}
        {form.imageUrl && (
          <img
            src={form.imageUrl}
            alt="Artwork preview"
            className="mt-3 h-48 w-full rounded-xl object-cover"
          />
        )}
      </div>

      <button
        type="submit"
        disabled={uploading || submitting}
        className="rounded-lg bg-[#484A36] px-5 py-2.5 text-sm font-medium text-[#FAF8F5] disabled:opacity-60"
      >
        {submitting
          ? "Saving..."
          : isEdit
          ? "Update Artwork"
          : "Publish Artwork"}
      </button>
    </form>
  );
}
