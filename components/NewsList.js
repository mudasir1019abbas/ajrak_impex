import Link from "next/link";
import { io } from "next/cache";
import { Arrow } from "@/components/Icons";
import ShareButton from "@/components/ShareButton";

const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

function getElapsedTime(article, now) {
  const timestamp = Date.parse(article.publishedAt || article.date);
  const elapsedMs = now - timestamp;

  if (!Number.isFinite(timestamp) || elapsedMs < THREE_DAYS_MS) {
    return null;
  }

  const days = Math.floor(elapsedMs / (24 * 60 * 60 * 1000));
  let label;
  if (days < 7) {
    label = `${days} days ago`;
  } else if (days < 30) {
    const weeks = Math.floor(days / 7);
    label = `${weeks} ${weeks === 1 ? "week" : "weeks"} ago`;
  } else if (days < 365) {
    const months = Math.floor(days / 30);
    label = `${months} ${months === 1 ? "month" : "months"} ago`;
  } else {
    const years = Math.floor(days / 365);
    label = `${years} ${years === 1 ? "year" : "years"} ago`;
  }

  return { label, dateTime: new Date(timestamp).toISOString() };
}

export default async function NewsList({ articles: newsArticles }) {
  await io();
  // eslint-disable-next-line react-hooks/purity -- This timestamp must reflect the request time.
  const now = Date.now();

  return (
    <section className="overflow-x-clip bg-white py-8 sm:py-10">
      <div className="mx-auto min-w-0 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
          <div className="min-w-0 divide-y divide-slate-200">
            {newsArticles.map((article) => {
              const elapsedTime = getElapsedTime(article, now);

              return (
                <article key={article.slug} className="min-w-0 py-6">
                  {elapsedTime && (
                    <div className="text-xs">
                      <time
                        dateTime={elapsedTime.dateTime}
                        className="rounded-full bg-maroon-50 px-3 py-1 font-semibold text-maroon-700"
                      >
                        {elapsedTime.label}
                      </time>
                    </div>
                  )}
                  <h2 className="mt-2 break-words text-xl font-bold text-navy-800 transition-colors hover:text-maroon-700">
                    <Link href={`/news/${article.slug}`}>{article.title}</Link>
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{article.text}</p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <Link
                      href={`/news/${article.slug}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-maroon-700 transition-all hover:gap-3"
                    >
                      Read the story <Arrow className="h-4 w-4" />
                    </Link>
                    <ShareButton
                      path={`/news/${article.slug}`}
                      title={article.title}
                      description={article.text}
                    />
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <div className="border-t-4 border-maroon-700 pt-4">
              <h2 className="text-xl font-extrabold text-navy-800">Latest News</h2>
              <div className="mt-3 divide-y divide-slate-200">
                {newsArticles.slice(0, 5).map((article) => {
                  const elapsedTime = getElapsedTime(article, now);

                  return (
                    <article key={article.slug} className="py-4">
                      {elapsedTime && (
                        <time
                          dateTime={elapsedTime.dateTime}
                          className="rounded-full bg-maroon-50 px-2 py-1 text-xs font-semibold text-maroon-700"
                        >
                          {elapsedTime.label}
                        </time>
                      )}
                      <h3 className="mt-1 font-semibold leading-6 text-navy-800 hover:text-maroon-700">
                        <Link href={`/news/${article.slug}`}>{article.title}</Link>
                      </h3>
                    </article>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
