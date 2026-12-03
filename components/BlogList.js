import Link from "next/link";
import Image from "next/image";
import { Arrow } from "@/components/Icons";
import ShareButton from "@/components/ShareButton";

export default function BlogList({ posts }) {
  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <article
              key={post.slug}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
            >
              {post.cardImage && (
                <Link
                  href={`/blogs/${post.slug}`}
                  className="relative block aspect-video overflow-hidden bg-slate-100"
                >
                  <Image
                    src={post.cardImage.src}
                    alt={post.cardImage.alt}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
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
                    href={`/blogs/${post.slug}`}
                    className="transition-colors hover:text-maroon-700"
                  >
                    {post.title}
                  </Link>
                </h2>

                <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">
                  {post.subtitle}
                </p>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <Link
                    href={`/blogs/${post.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-maroon-700 transition-all hover:gap-3"
                  >
                    Read more <Arrow className="h-4 w-4" />
                  </Link>
                  <ShareButton
                    path={`/blogs/${post.slug}`}
                    title={post.title}
                    description={post.subtitle}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
