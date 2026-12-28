"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Arrow } from "@/components/Icons";

const PAGE_SIZE = 5;
const FALLBACK_IMAGE = "/images/og/default-og.jpg";

function getArticleImage(article) {
  const image = article.image || article.images?.[0];
  if (typeof image === "string") return { src: image, alt: article.title };
  return image?.src ? image : { src: FALLBACK_IMAGE, alt: article.title };
}

function getDisplayDate(article) {
  const timestamp = Date.parse(article.publishedAt || article.date);
  if (!Number.isFinite(timestamp)) return article.date || "";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(timestamp);
}

export default function NewsArchive({ articles }) {
  const [currentPage, setCurrentPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(articles.length / PAGE_SIZE));
  const page = Math.min(currentPage, pageCount);
  const pageArticles = articles.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 divide-y divide-slate-200 overflow-y-auto">
        {pageArticles.map((article) => {
          const image = getArticleImage(article);
          return (
            <Link
              key={article.slug}
              href={`/news/${article.slug}`}
              className="group flex min-w-0 gap-3 py-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon-700"
            >
              <div className="relative h-[4.5rem] w-24 shrink-0 overflow-hidden rounded-md bg-slate-100 sm:h-[5.25rem] sm:w-28">
                <Image
                  src={image.src}
                  alt={image.alt || article.title}
                  fill
                  sizes="112px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <span className="min-w-0 flex-1">
                <span className="text-[10px] font-bold uppercase tracking-wide text-maroon-700">
                  {article.tag || "Company News"}
                </span>
                <span className="mt-1 line-clamp-3 block text-sm font-bold leading-5 text-navy-800 group-hover:text-maroon-700">
                  {article.title}
                </span>
                <time
                  dateTime={article.publishedAt || article.date}
                  className="mt-1 block text-xs text-slate-500"
                >
                  {getDisplayDate(article)}
                </time>
              </span>
            </Link>
          );
        })}
      </div>

      <nav
        aria-label="News pages"
        className="mt-2 flex items-center justify-between border-t border-slate-200 pt-3"
      >
        <button
          type="button"
          onClick={() => setCurrentPage((value) => Math.max(1, value - 1))}
          disabled={page === 1}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold text-navy-800 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Arrow className="h-3.5 w-3.5 rotate-180" />
          Previous
        </button>
        <span aria-live="polite" className="text-xs font-medium text-slate-600">
          Page {page} of {pageCount}
        </span>
        <button
          type="button"
          onClick={() => setCurrentPage((value) => Math.min(pageCount, value + 1))}
          disabled={page === pageCount}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold text-navy-800 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
          <Arrow className="h-3.5 w-3.5" />
        </button>
      </nav>
    </div>
  );
}
