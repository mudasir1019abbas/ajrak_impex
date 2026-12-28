import { cacheLife } from "next/cache";
import { getSiteUrl } from "@/lib/seo";
import { serviceDivisions, services } from "@/data/services";
import { getBlogSummaries, getNewsSummaries } from "@/lib/cms";
import { getPublicProductGroups } from "@/lib/publicProducts";

const STATIC_LAST_MODIFIED = new Date("2026-11-29T00:00:00.000Z");

const staticRoutes = [
  { path: "/", changeFrequency: "weekly", priority: 1.0 },
  { path: "/about", changeFrequency: "monthly", priority: 0.8 },
  { path: "/services", changeFrequency: "weekly", priority: 0.9 },
  { path: "/products", changeFrequency: "weekly", priority: 0.9 },
  { path: "/how-we-work", changeFrequency: "monthly", priority: 0.8 },
  { path: "/team", changeFrequency: "monthly", priority: 0.7 },
  { path: "/blogs", changeFrequency: "weekly", priority: 0.8 },
  { path: "/news", changeFrequency: "weekly", priority: 0.8 },
  { path: "/updates", changeFrequency: "weekly", priority: 0.8 },
  { path: "/careers", changeFrequency: "monthly", priority: 0.6 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.8 },
  { path: "/business-services", changeFrequency: "monthly", priority: 0.7 },
  { path: "/education-services", changeFrequency: "monthly", priority: 0.7 },
];

export default async function sitemap() {
  "use cache";
  cacheLife("hours");

  const siteUrl = getSiteUrl();
  const [{ groups }, blogPosts, newsArticles] = await Promise.all([
    getPublicProductGroups(),
    getBlogSummaries(),
    getNewsSummaries(),
  ]);

  const staticEntries = staticRoutes.map(({ path, changeFrequency, priority }) => ({
    url: `${siteUrl}${path === "/" ? "" : path}`,
    lastModified: STATIC_LAST_MODIFIED,
    changeFrequency,
    priority,
  }));

  const productEntries = groups.map((category) => ({
    url: `${siteUrl}/products/${category.slug}`,
    lastModified: STATIC_LAST_MODIFIED,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const divisionEntries = serviceDivisions.map((division) => ({
    url: `${siteUrl}/services/${division.slug}`,
    lastModified: STATIC_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const serviceEntries = services.map((service) => ({
    url: `${siteUrl}/services/${service.slug}`,
    lastModified: STATIC_LAST_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  const newsEntries = newsArticles.map((article) => {
    const parsed = Date.parse(article.publishedAt || article.date);
    return {
      url: `${siteUrl}/news/${article.slug}`,
      lastModified: Number.isNaN(parsed) ? STATIC_LAST_MODIFIED : new Date(parsed),
      changeFrequency: "monthly",
      priority: 0.7,
    };
  });

  const blogEntries = blogPosts.flatMap((post) => {
    const parsed = Date.parse(post.publishedAt || post.date);
    const languages = post.isDb ? ["en"] : ["en", "ur"];
    return languages.map((language) => ({
      url: `${siteUrl}/${language}/blog/${post.slug}`,
      lastModified: Number.isNaN(parsed) ? STATIC_LAST_MODIFIED : new Date(parsed),
      changeFrequency: "monthly",
      priority: 0.7,
    }));
  });

  return [
    ...staticEntries,
    ...productEntries,
    ...divisionEntries,
    ...serviceEntries,
    ...newsEntries,
    ...blogEntries,
  ];
}
