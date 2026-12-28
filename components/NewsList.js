
import Image from "next/image";
import Link from "next/link";
import { io } from "next/cache";
import { Arrow } from "@/components/Icons";
import NewsArchive from "@/components/NewsArchive";
import { SectionTitle } from "./UI";

const FALLBACK_IMAGE = "/images/og/default-og.jpg";

function getArticleImage(article) {
  const image = article.image || article.images?.[0];

  if (typeof image === "string") {
    return { src: image, alt: article.title };
  }

  return image?.src
    ? image
    : { src: FALLBACK_IMAGE, alt: article.title };
}

function getDisplayDate(article) {
  const timestamp = Date.parse(article.publishedAt || article.date);

  if (!Number.isFinite(timestamp)) {
    return article.date || "";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(timestamp);
}

function NewsThumbnail({ article, className = "" }) {
  const image = getArticleImage(article);

  return (
    <div className={`relative w-full overflow-hidden ${className}`}>
      <Image
        src={image.src}
        alt={image.alt || article.title}
        width={1200}
        height={800}
        sizes="(min-width: 1024px) 65vw, 100vw"
        className="block h-auto w-full"
        priority
      />
    </div>
  );
}

export default async function NewsList({ articles: newsArticles }) {
  await io();

  const featuredArticle = newsArticles[0];

  return (
    <section className="overflow-x-clip bg-slate-50 py-5 sm:py-6">
      <div className="mx-auto flex min-w-0 max-w-7xl flex-col px-4 sm:px-6 lg:px-8">

        <SectionTitle title="News" />

        <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.7fr)_minmax(18rem,1fr)] lg:gap-8">

          {/* Featured News */}
          <section
            aria-labelledby="featured-news-title"
            className="min-w-0"
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2
                id="featured-news-title"
                className="text-lg font-extrabold text-navy-800"
              >
                Latest News
              </h2>

              {featuredArticle && (
                <span className="text-xs font-medium text-slate-500">
                  Most recent story
                </span>
              )}
            </div>

            {featuredArticle ? (
              <Link
                href={`/news/${featuredArticle.slug}`}
                aria-label={`Read latest news: ${featuredArticle.title}`}
                className="group relative block overflow-hidden rounded-xl bg-slate-100 shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-maroon-700/40"
              >
                <NewsThumbnail article={featuredArticle} />

                {/* Image Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                {/* Article Details */}
                <div className="absolute inset-x-4 bottom-4 translate-y-2 rounded-lg bg-white p-4 opacity-0 shadow-xl transition-all duration-300 sm:inset-x-6 sm:bottom-6 sm:max-w-[78%] sm:p-5 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100">

                  <p className="text-xs font-bold uppercase tracking-wider text-maroon-700">
                    {featuredArticle.tag || "Company News"}
                  </p>

                  <h3 className="mt-2 text-lg font-extrabold leading-tight text-navy-800 sm:text-xl">
                    {featuredArticle.title}
                  </h3>

                  {featuredArticle.text && (
                    <p className="mt-2 line-clamp-3 text-sm leading-5 text-slate-600">
                      {featuredArticle.text}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-500">
                    <time
                      dateTime={
                        featuredArticle.publishedAt ||
                        featuredArticle.date
                      }
                    >
                      {getDisplayDate(featuredArticle)}
                    </time>

                    <span className="inline-flex items-center gap-1 text-maroon-700">
                      Read story
                      <Arrow className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>

                {/* Latest Badge */}
                <span className="absolute left-4 top-4 rounded-full bg-maroon-700 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow sm:left-6 sm:top-6">
                  Latest
                </span>
              </Link>
            ) : (
              <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
                No news articles have been published yet.
              </p>
            )}
          </section>

          {/* All News */}
          <aside className="flex min-w-0 flex-col">

            <div className="flex items-center justify-between border-b-2 border-maroon-700 pb-3">
              <h2 className="text-lg font-extrabold text-navy-800">
                All News
              </h2>

              <span className="text-xs font-medium text-slate-500">
                {newsArticles.length}{" "}
                {newsArticles.length === 1 ? "article" : "articles"}
              </span>
            </div>

            <NewsArchive articles={newsArticles} />

          </aside>
        </div>
      </div>
    </section>
  );
}
