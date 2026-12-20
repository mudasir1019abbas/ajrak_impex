// Database-backed content is resolved per request; render blocking so metadata stays in <head>.
export const instant = false;

import { notFound } from "next/navigation";
import BlogPostPage from "@/app/blogs/[slug]/page";
import { blogPosts, getLocalizedBlogBySlug } from "@/data/blogs";
import { getCmsArticle } from "@/lib/cms";
import { getDbBlogMetadata } from "@/components/blog/DbBlogArticle";
import BlogSocialBar from "@/components/BlogSocialBar";
import { buildArticleMetadata } from "@/lib/seo";

const languages = ["en", "ur"];

export function generateStaticParams() {
  return languages.flatMap((language) =>
    blogPosts
      .filter((post) => post.status === "published")
      .map(({ slug }) => ({ language, slug }))
  );
}

export async function generateMetadata({ params }) {
  const { language, slug } = await params;
  if (!languages.includes(language)) return {};

  const post = getLocalizedBlogBySlug(slug, language);
  if (!post) return {};

  const canonicalLanguage = post.translationFallback ? "en" : language;
  const canonicalPath = `/${canonicalLanguage}/blog/${post.slug}`;
  const leadImage = post.ogImage || post.cardImage || post.bannerImage || post.featureImage;
  const metadata = buildArticleMetadata({
    title: post.title,
    description: post.subtitle,
    path: canonicalPath,
    image: leadImage?.src,
    imageAlt: leadImage?.alt,
    imageWidth: leadImage?.width,
    imageHeight: leadImage?.height,
    imageType: leadImage?.type,
    publishedTime: post.publishedAt,
  });

  return {
    ...metadata,
    alternates: {
      canonical: canonicalPath,
      languages: {
        en: `/en/blog/${post.slug}`,
        ur: `/ur/blog/${post.slug}`,
      },
    },
    ...(post.translationFallback ? { robots: { index: false, follow: true } } : {}),
  };
}

export default async function LocalizedBlogPostPage({ params }) {
  const { language, slug } = await params;
  if (!languages.includes(language)) notFound();

  return (
    <BlogPostPage
      params={Promise.resolve({ slug })}
      language={language}
      canonicalPath={`/${language}/blog/${slug}`}
    />
  );
}
