import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Arrow } from "@/components/Icons";
import { PageHero } from "@/components/UI";
import JsonLd from "@/components/JsonLd";
import { blogPosts, getBlogBySlug } from "@/data/blogs";
import { SITE_NAME, buildPageMetadata, getSiteUrl } from "@/lib/seo";

export const ensureStatic = "navigation";

export function generateStaticParams() {
  return blogPosts.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getBlogBySlug(slug);
  if (!post) return {};

  const leadImage = post.bannerImage || post.cardImage;
  return buildPageMetadata({
    title: post.title,
    description: post.subtitle,
    path: `/blogs/${post.slug}`,
    type: "article",
    ...(leadImage ? { image: leadImage.src, imageAlt: leadImage.alt } : {}),
  });
}

function SectionHeading({ children }) {
  return (
    <h2 className="mt-12 text-2xl font-extrabold text-navy-800 sm:text-3xl">
      {children}
      <span className="mt-2.5 block h-1 w-14 rounded bg-maroon-700" />
    </h2>
  );
}

function DonutChart({ title, percent, display, primaryLabel, secondaryLabel, footnote }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-navy-800">
        <span className="inline-block h-2.5 w-2.5 rounded-sm bg-maroon-700" aria-hidden="true" />
        {title}
      </h4>
      <div
        className="relative mx-auto my-2 grid h-40 w-40 place-items-center rounded-full"
        style={{
          background: `conic-gradient(#7a1c2a 0 ${percent}%, #14294f ${percent}% 100%)`,
        }}
        role="img"
        aria-label={`${title}: ${display} ${primaryLabel}`}
      >
        <div className="grid h-28 w-28 place-items-center rounded-full bg-white">
          <span className="text-2xl font-extrabold text-navy-800">{display}</span>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-4 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-maroon-700" aria-hidden="true" />
          {primaryLabel}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-navy-800" aria-hidden="true" />
          {secondaryLabel}
        </span>
      </div>
      {footnote && <p className="mt-2 text-center text-xs text-slate-500">{footnote}</p>}
    </div>
  );
}

function BarChartCard({ title, items, footnote, fullWidth = false }) {
  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm ${
        fullWidth ? "md:col-span-2" : ""
      }`}
    >
      <h4 className="mb-4 flex items-center gap-2 text-sm font-bold text-navy-800">
        <span className="inline-block h-2.5 w-2.5 rounded-sm bg-maroon-700" aria-hidden="true" />
        {title}
      </h4>
      <div className="space-y-3 text-sm">
        {items.map((item) => (
          <div key={item.name} className="flex items-center gap-3">
            <span className="w-28 shrink-0 text-xs font-medium text-slate-600 sm:w-36 sm:text-sm">
              {item.name}
            </span>
            <div className="flex-1 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-4 rounded-full bg-gradient-to-r from-navy-800 to-maroon-700"
                style={{ width: `${item.width}%` }}
              />
            </div>
            <span className="w-14 shrink-0 text-right text-xs font-bold text-navy-800 sm:text-sm">
              {item.value}
            </span>
          </div>
        ))}
      </div>
      {footnote && <p className="mt-3 text-center text-xs text-slate-500">{footnote}</p>}
    </div>
  );
}

function BackToBlogsLink({ className = "" }) {
  return (
    <Link
      href="/blogs"
      className={`inline-flex items-center gap-2 text-sm font-semibold text-maroon-700 transition hover:gap-3 hover:text-maroon-800 ${className}`}
    >
      <Arrow className="h-4 w-4 rotate-180" />
      Back to all blogs
    </Link>
  );
}

export default async function BlogPostPage({ params }) {
  const { slug } = await params;
  const post = getBlogBySlug(slug);

  if (!post) notFound();

  const siteUrl = getSiteUrl();
  const parsedDate = Date.parse(post.publishedAt || post.date);
  const postImages = [post.bannerImage?.src, post.featureImage?.src]
    .filter(Boolean)
    .map((src) => `${siteUrl}${src}`);

  const blogJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.subtitle,
    ...(Number.isNaN(parsedDate) ? {} : { datePublished: new Date(parsedDate).toISOString() }),
    ...(postImages.length ? { image: postImages } : {}),
    author: { "@type": "Organization", name: post.author || SITE_NAME, url: siteUrl },
    publisher: { "@id": `${siteUrl}/#organization` },
    mainEntityOfPage: `${siteUrl}/blogs/${post.slug}`,
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Blogs", item: `${siteUrl}/blogs` },
      { "@type": "ListItem", position: 3, name: post.title, item: `${siteUrl}/blogs/${post.slug}` },
    ],
  };

  return (
    <>
      <JsonLd data={blogJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />

      <PageHero title={post.title} text={post.subtitle} />

      <article className="bg-white py-10 sm:py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
            <BackToBlogsLink />
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="rounded-full bg-maroon-50 px-3 py-1 font-semibold text-maroon-700">
                {post.tag}
              </span>
              <time className="text-slate-500">{post.date}</time>
              {post.readTime && (
                <>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-slate-500">{post.readTime}</span>
                </>
              )}
            </div>
          </div>

          {post.bannerImage && (
            <figure className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="relative aspect-video w-full bg-slate-100">
                <Image
                  src={post.bannerImage.src}
                  alt={post.bannerImage.alt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 896px, 100vw"
                  className="object-cover"
                />
              </div>
              {post.bannerImage.caption && (
                <figcaption className="border-t border-slate-100 px-4 py-3 text-xs leading-5 text-slate-500 sm:px-6">
                  {post.bannerImage.caption}
                </figcaption>
              )}
            </figure>
          )}

          {post.introSections?.map((section) => (
            <section key={section.heading}>
              <SectionHeading>{section.heading}</SectionHeading>
              <div className="mt-4 space-y-4 text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}

          <section>
            <SectionHeading>Khairpur at a glance</SectionHeading>
            <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
              {post.khairpurStats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-slate-200 border-t-4 border-t-maroon-700 bg-slate-50/70 p-4 shadow-sm"
                >
                  <b className="block text-2xl font-extrabold leading-tight text-navy-800">
                    {stat.value}
                  </b>
                  <span className="mt-1.5 block text-xs leading-5 text-slate-600">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <BarChartCard
                title="Pakistan’s date production by province (million tonnes)"
                items={post.provinceProduction}
                fullWidth
              />
              {post.khairpurShareDonuts.map((donut) => (
                <DonutChart key={donut.title} {...donut} />
              ))}
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-500">{post.khairpurNote}</p>
          </section>

          <section>
            <SectionHeading>Date varieties of Khairpur</SectionHeading>
            <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-navy-800 text-white">
                    <th className="px-4 py-3 font-semibold">Variety</th>
                    <th className="px-4 py-3 font-semibold">Character</th>
                    <th className="px-4 py-3 font-semibold">Best use</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-600">
                  {post.varieties.map((row) => (
                    <tr key={row.name} className="align-top">
                      <td className="px-4 py-3 font-bold text-navy-800">{row.name}</td>
                      <td className="px-4 py-3">{row.character}</td>
                      <td className="px-4 py-3">{row.bestUse}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-500">{post.varietiesNote}</p>
          </section>

          <section>
            <SectionHeading>Pakistan’s date exports</SectionHeading>
            <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              {post.exportsIntro}
            </p>
            <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
              {post.exportStats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-slate-200 border-t-4 border-t-maroon-700 bg-slate-50/70 p-4 shadow-sm"
                >
                  <b className="block text-2xl font-extrabold leading-tight text-navy-800">
                    {stat.value}
                  </b>
                  <span className="mt-1.5 block text-xs leading-5 text-slate-600">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <DonutChart {...post.exportSplitDonut} />
              <BarChartCard
                title="Production vs exports (tonnes)"
                items={post.productionVsExports}
                footnote="Production shown at the mid-point of the 0.54–0.65 M range"
              />
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-500">{post.exportsNote}</p>

            <h3 className="mt-8 text-lg font-bold text-navy-800">Main destinations</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {post.destinations.map((dest) => (
                <span
                  key={dest}
                  className="rounded-full border border-maroon-100 bg-maroon-50 px-4 py-1.5 text-sm font-semibold text-maroon-700"
                >
                  {dest}
                </span>
              ))}
            </div>
            <p className="mt-3 text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              {post.destinationsIntro}
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 shadow-sm">
                <h3 className="text-base font-bold text-navy-800">Challenges</h3>
                <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-6 text-slate-600">
                  {post.challenges.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 shadow-sm">
                <h3 className="text-base font-bold text-navy-800">Opportunities</h3>
                <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-sm leading-6 text-slate-600">
                  {post.opportunities.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>

            <p className="mt-5 text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              {post.valueAdditionSummary}
            </p>
          </section>

          <section>
            <SectionHeading>How date syrup is made</SectionHeading>
            <ol className="mt-6 space-y-3">
              {post.processSteps.map((step, index) => (
                <li
                  key={step.title}
                  className="relative rounded-xl border border-slate-200 bg-slate-50/70 py-4 pl-16 pr-5 shadow-sm"
                >
                  <span className="absolute left-4 top-3.5 grid h-8 w-8 place-items-center rounded-full bg-maroon-700 text-sm font-bold text-white">
                    {index + 1}
                  </span>
                  <p className="text-base leading-7 text-slate-600">
                    <b className="text-navy-800">{step.title}</b> {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <SectionHeading>Where date syrup fits</SectionHeading>
            <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              {post.culinaryText}
            </p>
          </section>

          <section>
            <SectionHeading>Date syrup in the market</SectionHeading>
            <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
              {post.marketText}
            </p>

            {post.featureImage && (
              <figure className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="relative aspect-video w-full bg-slate-100">
                  <Image
                    src={post.featureImage.src}
                    alt={post.featureImage.alt}
                    fill
                    sizes="(min-width: 1024px) 896px, 100vw"
                    className="object-cover"
                  />
                </div>
                {post.featureImage.caption && (
                  <figcaption className="border-t border-slate-100 px-4 py-3 text-xs leading-5 text-slate-500 sm:px-6">
                    {post.featureImage.caption}
                  </figcaption>
                )}
              </figure>
            )}
          </section>

          <section>
            <SectionHeading>Our label concept</SectionHeading>
            <div className="mt-6 flex flex-wrap items-center gap-6 rounded-xl border border-slate-200 bg-slate-50/70 p-6 shadow-sm">
              <div className="mx-auto flex h-28 w-28 shrink-0 items-center justify-center rounded-full border-2 border-maroon-700 bg-white p-2 shadow-sm">
                <Image
                  src="/images/logo/ajrak-bull-emblem.png"
                  alt="Ajrak Impex International emblem"
                  width={96}
                  height={96}
                  className="rounded-full object-contain"
                />
              </div>
              <div className="min-w-[220px] flex-1">
                <p className="text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                  {post.labelConcept.text}
                </p>
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  {post.labelConcept.note}
                </p>
              </div>
            </div>
          </section>

          <div className="mt-10 border-t border-slate-100 pt-6">
            <BackToBlogsLink />
          </div>
        </div>
      </article>
    </>
  );
}
