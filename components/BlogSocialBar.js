import BlogSocialControls from "./blog/BlogSocialControls";

// Blog-only social features. This component is never imported by product or news pages.
export default function BlogSocialBar({ articleId, slug, title, description }) {
  if (!articleId) return null;
  return (
    <BlogSocialControls
      articleId={articleId}
      slug={slug}
      title={title}
      description={description}
    />
  );
}
