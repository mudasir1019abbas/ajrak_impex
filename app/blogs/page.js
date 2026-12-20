// Database-backed content is resolved per request; render blocking so metadata stays in <head>.
export const instant = false;

import BlogList from "@/components/BlogList";
import { getBlogSummaries } from "@/lib/cms";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Blogs",
  description:
    "In-depth stories, trade insights, and value-addition guides from Ajrak Impex International.",
  path: "/blogs",
});

export default async function BlogsPage() {
  const posts = (await getBlogSummaries()).map(
    ({
      slug,
      tag,
      title_en,
      description_en,
      title_ur,
      description_ur,
      date,
      readTime,
      cardImage,
      isDb,
      id,
    }) => ({
      slug,
      tag,
      title_en,
      description_en,
      title_ur,
      description_ur,
      date,
      readTime,
      cardImage,
      isDb,
      id,
    })
  );

  return (
    <>
      <BlogList posts={posts} />
    </>
  );
}
