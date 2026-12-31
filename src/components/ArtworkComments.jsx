"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function ArtworkComments({ artworkId }) {
  const { user, token } = useAuth() || {};

  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const baseUrl = (
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
  ).replace(/\/+$/, "");

  useEffect(() => {
    if (!artworkId) return;
    setLoading(true);
    fetch(`${baseUrl}/api/comments/${artworkId}`, { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => setComments(Array.isArray(data.comments) ? data.comments : []))
      .catch(() => setError("Failed to load comments."))
      .finally(() => setLoading(false));
  }, [artworkId, baseUrl]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;
    if (!text.trim()) return;

    setSubmitting(true);
    setError("");
    try {
      const res = await fetch(`${baseUrl}/api/comments/${artworkId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({ text: text.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Failed to post comment");

      setComments((prev) => [data.comment, ...prev]);
      setText("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    try {
      const res = await fetch(`${baseUrl}/api/comments/${commentId}`, {
        method: "DELETE",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
      });
      if (!res.ok) return;
      setComments((prev) => prev.filter((c) => c._id !== commentId));
    } catch {
      // ignore
    }
  };

  return (
    <section className="space-y-5 rounded-2xl border border-border-soft bg-surface p-6 dark:border-[#3D2E2E] dark:bg-[#241B1B]">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-ink dark:text-almond">
          Comments ({comments.length})
        </h2>
      </div>

      {user ? (
        <form onSubmit={handleSubmit} className="space-y-3">
          <textarea
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Share your thoughts on this artwork..."
            className="w-full rounded-xl border border-border-soft bg-almond/60 p-3 text-sm text-ink placeholder:text-muted focus:border-olive focus:outline-none dark:border-[#3D2E2E] dark:bg-[#1A1414] dark:text-almond"
          />
          <button
            type="submit"
            disabled={submitting || !text.trim()}
            className="rounded-lg bg-olive px-4 py-2 text-sm font-medium text-almond transition hover:bg-olive-hover disabled:opacity-60"
          >
            {submitting ? "Posting..." : "Post Comment"}
          </button>
        </form>
      ) : (
        <div className="rounded-xl border border-border-soft bg-almond/50 p-4 text-sm text-muted dark:border-[#3D2E2E] dark:bg-[#1A1414] dark:text-[#A8B4C0]">
          <Link
            href={`/login?redirect=${encodeURIComponent(`/artworks/${artworkId}`)}`}
            className="font-medium text-olive underline dark:text-almond"
          >
            Sign in
          </Link>{" "}
          to leave a comment.
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="h-20 animate-pulse rounded-xl bg-almond/70 dark:bg-[#1A1414]"
            />
          ))}
        </div>
      ) : comments.length === 0 ? (
        <p className="text-sm text-muted dark:text-[#A8B4C0]">
          No comments yet. Be the first to start the conversation.
        </p>
      ) : (
        <ul className="space-y-3">
          {comments.map((comment) => {
            const authorId = comment.user?._id || comment.user;
            const canDelete =
              user &&
              (user.role === "admin" || String(user._id) === String(authorId));

            return (
              <li
                key={comment._id}
                className="rounded-xl border border-border-soft/80 bg-almond/40 p-4 dark:border-[#3D2E2E] dark:bg-[#1A1414]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-ink dark:text-almond">
                      {comment.user?.name || "User"}
                    </span>
                    {comment.createdAt && (
                      <span className="text-xs text-muted dark:text-[#A8B4C0]">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDelete(comment._id)}
                      className="text-xs text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  )}
                </div>
                <p className="mt-1.5 whitespace-pre-line text-sm text-ink/90 dark:text-almond/90">
                  {comment.text}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
