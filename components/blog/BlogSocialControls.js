"use client";

import { useEffect, useState } from "react";
import AdminIcon from "@/components/admin/icons";
import { cmsRequest } from "@/components/admin/hooks/useCmsApi";

export default function BlogSocialControls({ articleId, slug, title, description }) {
  const [stats, setStats] = useState({ likes: 0, shares: 0, comments: [] });
  const [liked, setLiked] = useState(false);
  const [author, setAuthor] = useState("");
  const [body, setBody] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const result = await fetch(`/api/blog/social?articleId=${articleId}`, { cache: "no-store" }).then((response) => {
          if (!response.ok) throw new Error("Network response was not ok");
          return response.json();
        });
        if (active && result) {
          // Ensure stats have default shape
          setStats({
            likes: Number(result.likes) || 0,
            shares: Number(result.shares) || 0,
            comments: Array.isArray(result.comments) ? result.comments : [],
          });
        }
      } catch (err) {
        // stats are optional; silently ignore fetch errors
        console.error("Failed to load blog social stats:", err);
      }
    }
    load();
    return () => { active = false; };
  }, [articleId]);

  async function like() {
    setBusy(true);
    try {
      const result = await cmsRequest(`/api/blog/social?articleId=${articleId}`, { method: "POST", body: JSON.stringify({ action: "like" }) });
      // Ensure result has liked property defaulting to false
      const likedValue = result?.liked ?? false;
      setLiked(likedValue);
      // Ensure stats have default shape
      setStats((current) => ({
        ...current,
        likes: Number(result?.likes) || 0,
      }));
      setMessage(result?.liked ? "Thanks for liking this article." : "Like removed.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to like article.");
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({ title, text: description, url });
      } else {
        await navigator.clipboard.writeText(url);
      }
      setMessage("Article link copied to clipboard.");
      const result = await cmsRequest(`/api/blog/social?articleId=${articleId}`, { method: "POST", body: JSON.stringify({ action: "share" }) });
      // Ensure result has shares property defaulting to 0
      const sharesValue = Number(result?.shares) || 0;
      setStats((current) => ({
        ...current,
        shares: sharesValue,
      }));
    } catch (err) {
      if (err.name !== "AbortError") {
        setMessage(err instanceof Error ? err.message : "Sharing is unavailable in this browser.");
      }
    }
  }

  async function comment(event) {
    event.preventDefault();
    if (!author.trim() || !body.trim()) return;
    setBusy(true);
    try {
      const result = await cmsRequest(`/api/blog/social?articleId=${articleId}`, {
        method: "POST",
        body: JSON.stringify({ action: "comment", author: author.trim(), body: body.trim() }),
      });
      // Ensure comments is an array
      const commentsValue = Array.isArray(result?.comments) ? result.comments : [];
      setStats((current) => ({
        ...current,
        comments: commentsValue,
      }));
      setAuthor("");
      setBody("");
      setMessage("Your comment was submitted for moderation.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to submit comment.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7" aria-label="Blog social features">
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 pb-5">
        <button type="button" disabled={busy} onClick={like} className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${liked ? "border-maroon-700 bg-maroon-700 text-white" : "border-slate-300 text-navy-800 hover:bg-slate-50"}`}>
          <AdminIcon name="heart" className="h-4 w-4" /> {liked ? "Liked" : "Like"} <span aria-label="like count">{stats.likes}</span>
        </button>
        <button type="button" onClick={share} className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-navy-800 transition hover:bg-slate-50">
          <AdminIcon name="website" className="h-4 w-4" /> Share <span aria-label="share count">{stats.shares}</span>
        </button>
        <span className="inline-flex items-center gap-2 text-sm text-slate-600"><AdminIcon name="comment" className="h-4 w-4" /> {stats.comments.length} comments</span>
      </div>

      <form onSubmit={comment} className="mt-5 space-y-3">
        <h3 className="text-base font-bold text-navy-800">Leave a comment</h3>
        <input required maxLength={100} value={author} onChange={(event) => setAuthor(event.target.value)} placeholder="Your name" aria-label="Your name" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <textarea required maxLength={2000} rows={4} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Your comment" aria-label="Your comment" className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm" />
        <button type="submit" disabled={busy} className="rounded-md bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">Submit Comment</button>
      </form>
      {message && <p className="mt-3 text-xs text-emerald-700" role="status">{message}</p>}

      {stats.comments.length > 0 && (
        <div className="mt-6 space-y-4">
          <h3 className="text-base font-bold text-navy-800">Comments</h3>
          {stats.comments.map((item) => (
            <article key={item.id} className="rounded-lg bg-slate-50 p-4">
              <p className="text-sm font-semibold text-navy-800">{item.author}</p>
              <p className="mt-1 text-xs text-slate-500">{new Date(item.createdAt).toLocaleString()}</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{item.body}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}