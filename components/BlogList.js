"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Arrow } from "@/components/Icons";
import ShareButton from "@/components/ShareButton";
import { notoNastaliqUrdu } from "@/lib/fonts";

export default function BlogList({ posts }) {
  // Language toggle state at parent level - controls which language text is shown
  const [lang, setLang] = useState("en"); // "en" or "ur"

  // Social stats state - collected from API on mount
  const [socialStats, setSocialStats] = useState({});

  // Memoized fetch function so it doesn't change on every render
  const fetchSocialStats = useCallback(async (articleId) => {
    if (!articleId) return;
    try {
      const response = await fetch(
        `/api/blog/social?articleId=${articleId}`,
        { cache: "no-store" }
      );
      if (!response.ok) return;
      const data = await response.json();
      setSocialStats((prev) => ({ ...prev, [articleId]: data }));
    } catch (err) {
      // silently ignore fetch errors on the list page
      console.error("Failed to fetch blog social stats:", err);
    }
  }, []);

  // Fetch stats for all posts when component mounts or lang changes
  useEffect(() => {
    const promises = posts.map((post) => fetchSocialStats(post.id));
    Promise.allSettled(promises);
  }, [posts, fetchSocialStats]);

  // Helper to get the display text based on language
  const getTitle = (post) => (lang === "ur" ? (post.title_ur || post.title_en) : post.title_en);
  const getDescription = (post) =>
    lang === "ur"
      ? post.description_ur || post.description_en
      : post.description_en;

  // Initialize social stats fetch on mount
  useEffect(() => {
    const promises = posts.map((post) => fetchSocialStats(post.id));
    Promise.allSettled(promises);
  }, [posts, fetchSocialStats]);

  return (
    <section className="bg-white py-5">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="py-1 flex flex-wrap justify-end items-center gap-3">
          <button
            type="button"
            onClick={() => setLang("en")}
            className={
              lang === "en"
                ? "rounded-full border border-maroon-700 bg-maroon-700 text-white px-4 py-2 text-sm font-semibold"
                : "rounded-full border border-maroon-700 px-4 py-2 text-sm font-semibold text-maroon-700 hover:bg-maroon-50"
            }
            aria-label="Read in English"
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLang("ur")}
            className={
              lang === "ur"
                ? "rounded-full border border-maroon-700 bg-maroon-700 text-white px-4 py-2 text-sm font-semibold"
                : "rounded-full border border-maroon-700 px-4 py-2 text-sm font-semibold text-maroon-700 hover:bg-maroon-50"
            }
            aria-label="Read in Urdu"
          >
            UR
          </button>
        </div>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {/* Language toggle at parent level - outside individual cards */}

          {posts.map((post) => {
            // Ensure stats exist for this post - safe access
            const postStats = socialStats[post.id] || { likes: 0, shares: 0, comments: [] };
            const likesCount = postStats.likes || 0;
            const sharesCount = postStats.shares || 0;
            const commentsCount = Array.isArray(postStats.comments) ? postStats.comments.length : 0;

            return (
              <article
                key={post.slug}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                {post.cardImage && (
                  <Link
                    href={`/en/blog/${post.slug}`}
                    className="relative block aspect-video overflow-hidden bg-slate-100"
                  >
                    <Image
                      src={post.cardImage.src}
                      alt={post.cardImage.alt}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                      className="object-cover"
                    />
                  </Link>
                )}

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="rounded-full bg-maroon-50 px-3 py-1 font-semibold text-maroon-700">
                      {post.tag}
                    </span>
                    <div className="flex items-center gap-2 text-slate-500">
                      <time>{post.date}</time>
                      {post.readTime && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{post.readTime}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <h2 className="mt-4 text-xl font-extrabold leading-snug text-navy-800">
                    <Link
                      href={`/en/blog/${post.slug}`}
                      className="transition-colors hover:text-maroon-700"
                    >
                      {getTitle(post)}
                    </Link>
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-slate-600">
                    {getDescription(post)}
                    <Link
                      href={`/en/blog/${post.slug}`}
                      className="ml-2 text-sm font-medium text-maroon-700"
                    >
                      Read More…
                    </Link>
                  </p>

                  {/* Social action buttons - like on specific blog page */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    {/* Like button */}
                    <button
                      type="button"
                      onClick={() => window.open(`/api/blog/social?articleId=${post.id}&action=like`, "_blank")}
                      className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition"
                      style={{ borderColor: likesCount > 0 ? "maroon" : "navy", color: likesCount > 0 ? "maroon" : "navy" }}
                    >
                      <span>
                        ♥ {likesCount > 0 ? "Liked" : "Like"}
                      </span>
                      <span aria-label="like count">{likesCount}</span>
                    </button>

                    {/* Share button */}
                    <ShareButton
                      path={`/en/blog/${post.slug}`}
                      title={post.title_en}
                      description={post.description_en}
                    />

                    {/* Comment count display */}
                    <span className="ml-4 text-sm text-slate-600">
                      💬 {commentsCount} comments
                    </span>
                  </div>

                  {/* Comment section moved to last position */}
                  {commentsCount > 0 && (
                    <div className="mt-3 p-3 bg-slate-50 rounded border border-slate-200">
                      <h4 className="font-bold text-sm text-navy-800 mb-2">
                        {commentsCount} Comments
                      </h4>
                      <p className="text-xs text-slate-600">
                        Fetching comments requires detailed view...
                      </p>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}