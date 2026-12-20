import Image from "next/image";
import Link from "next/link";
import { Arrow } from "@/components/Icons";
import JsonLd from "@/components/JsonLd";
import BlogSocialBar from "@/components/BlogSocialBar";
import RichTextRenderer from "@/components/admin/content/RichTextRenderer";
import { SITE_NAME, buildArticleMetadata, getSiteUrl } from "@/lib/seo";

export async function getDbBlogMetadata(article, path = `/blogs/${article.slug}`) {
  const image = article.seoImage || article.thumbnail || undefined;
  const isTranslationFallback = path.startsWith("/ur/");
  const metadata = buildArticleMetadata({
    title: article.seoTitle || article.title,
    description: article.seoDescription || article.summary || article.title,
    path,
    image,
    imageAlt: article.title,
    publishedTime: article.publishedAt || article.createdAt,
  });
  return {
    ...metadata,
    alternates: {
      canonical: isTranslationFallback ? `/en/blog/${article.slug}` : path,
      languages: {
        en: `/en/blog/${article.slug}`,
        ur: `/ur/blog/${article.slug}`,
      },
    },
    ...(isTranslationFallback ? { robots: { index: false, follow: true } } : {}),
  };
}

export default function DbBlogArticle({ article, path = `/blogs/${article.slug}` }) {
  const siteUrl = getSiteUrl();
  const image = article.thumbnail || article.seoImage;
  const description = article.summary || article.title;
  const date = new Date(article.publishedAt || article.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const isTranslationFallback = path.startsWith("/ur/");
  const backHref = path.startsWith("/ur/") ? "/ur/blogs" : "/blogs";

  const blogJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description,
    datePublished: new Date(article.publishedAt || article.createdAt).toISOString(),
    ...(image ? { image: `${siteUrl}${image}` } : {}),
    author: { "@type": "Organization", name: article.author || SITE_NAME, url: siteUrl },
    publisher: { "@id": `${siteUrl}/#organization` },
    mainEntityOfPage: `${siteUrl}/en/blog/${article.slug}`,
  };

  return (
    <>
      <JsonLd data={blogJsonLd} />
      <article className="bg-white py-10 sm:py-14" lang="en">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
            <Link href={backHref} className="inline-flex items-center gap-2 font-semibold text-maroon-700 transition hover:gap-3">
              <Arrow className="h-4 w-4 rotate-180" /> Back to all blogs
            </Link>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              {article.category && <span className="rounded-full bg-maroon-50 px-3 py-1 font-semibold text-maroon-700">{article.category}</span>}
              <time className="text-slate-500">{date}</time>
              {article.author && <span className="text-slate-500">By {article.author}</span>}
            </div>
          </div>

          {isTranslationFallback && (
            <p className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              This article is currently available in English only.
            </p>
          )}

          {image && (
            <figure className="mb-8 overflow-hidden rounded-xl border border-slate-200">
              <div className="relative aspect-video w-full bg-slate-100">
                <Image src={image} alt={article.title} fill priority sizes="(min-width: 1024px) 896px, 100vw" className="object-cover" unoptimized />
              </div>
            </figure>
          )}

          <RichTextRenderer content={article.content} />

          <BlogSocialBar articleId={article.id} slug={article.slug} title={article.title} description={description} />

          <div className="mt-10 border-t border-slate-100 pt-6">
            <Link href={backHref} className="inline-flex items-center gap-2 font-semibold text-maroon-700 transition hover:gap-3">
              <Arrow className="h-4 w-4 rotate-180" /> Back to all blogs
            </Link>
          </div>
        </div>
      </article>
    </>
  );
}
