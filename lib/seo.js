export const SITE_NAME = "Ajrak Impex International";
export const DEFAULT_TITLE = "Ajrak Impex International | Import, Invest & Grow with Global Trade";
export const DEFAULT_DESCRIPTION =
  "A Karachi-based import-export company helping young professionals start, invest, and grow in global trade. No experience needed.";

export const DEFAULT_OG_IMAGE = {
  url: "/images/shipping-containers.jpg",
  alt: "Shipping containers at port for Ajrak Impex International",
};

/**
 * Resolve the canonical site URL with a guaranteed protocol so `new URL()` never throws.
 */
export function getSiteUrl() {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000");
  const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
  return normalized.replace(/\/+$/, "");
}

/**
 * Build consistent Next.js page metadata with canonical URL, Open Graph, and Twitter tags.
 */
export function buildPageMetadata({
  title,
  description = DEFAULT_DESCRIPTION,
  path = "/",
  image = DEFAULT_OG_IMAGE.url,
  imageAlt = DEFAULT_OG_IMAGE.alt,
  type = "website",
  robots,
} = {}) {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : DEFAULT_TITLE;

  return {
    ...(title ? { title } : {}),
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type,
      siteName: SITE_NAME,
      title: fullTitle,
      description,
      url: path,
      images: [{ url: image, alt: imageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image],
    },
    ...(robots ? { robots } : {}),
  };
}

/**
 * Safely serialize JSON-LD for inline <script type="application/ld+json">.
 */
export function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
