import BlogList from "@/components/BlogList";
import { PageHero } from "@/components/UI";
import { blogPosts } from "@/data/blogs";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Blogs",
  description:
    "In-depth stories, trade insights, and value-addition guides from Ajrak Impex International.",
  path: "/blogs",
});

export default function BlogsPage() {
  const posts = blogPosts.filter((post) => post.status === "published").map(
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
    })
  );

  return (
    <>
      <PageHero
        title="Blogs"
        text="In-depth stories, trade insights, and value-addition guides from Ajrak Impex International."
      />
      <BlogList posts={posts} />
    </>
  );
}
