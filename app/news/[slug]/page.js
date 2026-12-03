import { Fragment } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Arrow } from "@/components/Icons";
import { PageHero } from "@/components/UI";
import JsonLd from "@/components/JsonLd";
import ShareButton from "@/components/ShareButton";
import { newsArticles } from "../page";
import { SITE_NAME, buildArticleMetadata, getSiteUrl } from "@/lib/seo";
// Every valid URL is known at build time. Unknown URLs must render fully before the
// response is sent, so they return a real 404 status (not a 200 "soft 404").
export const ensureStatic = "navigation";

export function generateStaticParams() {
  return newsArticles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = newsArticles.find((item) => item.slug === slug);
  if (!article) return {};

  const leadImage = article.image || article.images?.[0];
  return buildArticleMetadata({
    title: article.title,
    description: article.text,
    path: `/news/${article.slug}`,
    image: leadImage?.src,
    imageAlt: leadImage?.alt,
    imageWidth: leadImage?.width,
    imageHeight: leadImage?.height,
    imageType: leadImage?.type,
  });
}

export default async function NewsArticlePage({ params }) {
  const { slug } = await params;
  const article = newsArticles.find((item) => item.slug === slug);

  if (!article) notFound();

  const siteUrl = getSiteUrl();
  const parsedDate = Date.parse(article.date);
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    description: article.text,
    ...(Number.isNaN(parsedDate) ? {} : { datePublished: new Date(parsedDate).toISOString() }),
    ...(article.images?.length ? { image: article.images.map((img) => `${siteUrl}${img.src}`) } : {}),
    author: { "@type": "Organization", name: SITE_NAME, url: siteUrl },
    publisher: { "@id": `${siteUrl}/#organization` },
    mainEntityOfPage: `${siteUrl}/news/${article.slug}`,
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "News", item: `${siteUrl}/news` },
      { "@type": "ListItem", position: 3, name: article.title, item: `${siteUrl}/news/${article.slug}` },
    ],
  };

  return (
    <>
      <JsonLd data={articleJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <PageHero title={article.title} text={article.text} />
      <article className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-maroon-50 px-3 py-1 text-sm font-semibold text-maroon-700">{article.tag}</span>
              <time className="text-sm text-slate-500">{article.date}</time>
            </div>
            <ShareButton
              path={`/news/${article.slug}`}
              title={article.title}
              description={article.text}
              variant="detail"
            />
          </div>

          <div className="space-y-8">
            {article.sections.map((section, sectionIndex) => (
              <section key={section.heading}>
                <h2 className="text-xl font-bold text-navy-800">{section.heading}</h2>
                <div className="mt-3 space-y-4 leading-7 text-slate-600">
                  {section.paragraphs.map((paragraph, paragraphIndex) => (
                    <Fragment key={paragraph}>
                      <p>{paragraph}</p>
                      {sectionIndex === 0 &&
                        paragraphIndex === 0 &&
                        article.images?.length > 0 && (
                          <div className="grid gap-4 sm:grid-cols-2">
                            {article.images.map((image) => (
                              <div
                                key={image.src}
                                className="relative aspect-video overflow-hidden rounded-xl bg-slate-100"
                              >
                                <Image
                                  src={image.src}
                                  alt={image.alt}
                                  fill
                                  sizes="(min-width: 640px) 50vw, 100vw"
                                  className="object-cover"
                                />
                              </div>
                            ))}
                          </div>
                        )}
                    </Fragment>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-6">
            <Link
              href="/news"
              className="inline-flex items-center gap-2 font-semibold text-maroon-700 transition hover:gap-3"
            >
              <Arrow className="h-4 w-4 rotate-180" />
              Back to all articles
            </Link>
            <ShareButton
              path={`/news/${article.slug}`}
              title={article.title}
              description={article.text}
              variant="detail"
            />
          </div>
        </div>
      </article>
    </>
  );
}
