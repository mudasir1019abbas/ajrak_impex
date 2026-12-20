import Link from "next/link";
import Image from "next/image";
import { Arrow } from "@/components/Icons";
import ShareButton from "@/components/ShareButton";

// `articles` are summaries (slug, title, date, tag, text) passed from the server page.
export default function NewsList({ articles: newsArticles }) {
  return (
    <>
      <section className="overflow-x-clip bg-white py-8 sm:py-10">
        <div className="mx-auto min-w-0 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(16rem,1fr)]">
              <div className="min-w-0">
                {newsArticles.length > 0 && (
                  <article className="min-w-0 border-b-2 border-navy-800 pb-8">
                    {/* {newsArticles[0].image && (
                      <Link
                        href={`/news/${newsArticles[0].slug}`}
                        className="relative mb-6 block aspect-video overflow-hidden rounded-xl bg-slate-100"
                      >
                        <Image
                          src={newsArticles[0].image.src}
                          alt={newsArticles[0].image.alt}
                          fill
                          sizes="(min-width: 1024px) 65vw, 100vw"
                          className="object-cover"
                        />
                      </Link>
                    )} */}
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="rounded-full bg-maroon-50 px-3 py-1 font-semibold text-maroon-700">{newsArticles[0].tag}</span>
                      <time className="text-slate-500">{newsArticles[0].date}</time>
                    </div>
                    <h2 className="mt-4 break-words text-3xl font-extrabold leading-tight text-navy-800 sm:text-4xl">
                      <Link href={`/news/${newsArticles[0].slug}`} className="transition-colors hover:text-maroon-700">
                        {newsArticles[0].title}
                      </Link>
                    </h2>
                    <p className="mt-4 max-w-3xl text-lg leading-7 text-slate-600">{newsArticles[0].text}</p>
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                      <Link href={`/news/${newsArticles[0].slug}`}
                        className="inline-flex items-center gap-1 text-sm font-semibold text-maroon-700 transition-all hover:gap-3"
                      >
                        Read the story <Arrow className="h-4 w-4" />
                      </Link>
                      <ShareButton
                        path={`/news/${newsArticles[0].slug}`}
                        title={newsArticles[0].title}
                        description={newsArticles[0].text}
                      />
                    </div>
                  </article>
                )}

                <div className="divide-y divide-slate-200">
                  {newsArticles.slice(1).map((p) => (
                    <article key={p.slug} className="py-6">
                      <div className="flex flex-wrap items-center gap-3 text-xs">
                        <span className="font-semibold uppercase tracking-wide text-maroon-700">{p.tag}</span>
                        <time className="text-slate-500">{p.date}</time>
                      </div>
                      <h3 className="mt-2 break-words text-xl font-bold text-navy-800 transition-colors hover:text-maroon-700">
                        <Link href={`/news/${p.slug}`}>{p.title}</Link>
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{p.text}</p>
                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <Link
                          href={`/news/${p.slug}`}
                          className="inline-flex items-center gap-1 text-sm font-semibold text-maroon-700 transition-all hover:gap-3"
                        >
                          Read the story <Arrow className="h-4 w-4" />
                        </Link>
                        <ShareButton
                          path={`/news/${p.slug}`}
                          title={p.title}
                          description={p.text}
                        />
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
                <div className="border-t-4 border-maroon-700 pt-4">
                  <h2 className="text-xl font-extrabold text-navy-800">Latest News</h2>
                  <div className="mt-3 divide-y divide-slate-200">
                    {newsArticles.slice(0, 5).map((p) => (
                      <article key={p.slug} className="py-4">
                        <time className="text-xs text-slate-500">{p.date}</time>
                        <h3 className="mt-1 font-semibold leading-6 text-navy-800 hover:text-maroon-700">
                          <Link href={`/news/${p.slug}`}>{p.title}</Link>
                        </h3>
                      </article>
                    ))}
                  </div>
                </div>
              </aside>
            </div>
        </div>
      </section>
    </>
  );
}
