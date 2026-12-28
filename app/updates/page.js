import Link from "next/link";
import Reveal from "@/components/Reveal";
import { Arrow, FileCheck, Globe } from "@/components/Icons";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Updates",
  description: "Explore Ajrak Impex blogs and news for trade insights, practical guides, company announcements, and event updates.",
  path: "/updates",
});

const updateTypes = [
  {
    title: "Blogs",
    label: "Insights & guides",
    description:
      "Explore practical explainers, product and trade insights, and stories about businesses and opportunities in our region.",
    detail:
      "Our team prepares these articles to make useful topics easier to understand, with context and guidance for readers.",
    href: "/blogs",
    action: "Explore blogs",
    Icon: Globe,
    style: "border border-slate-200 bg-white text-navy-800",
    iconStyle: "bg-navy-50 text-navy-800",
  },
  {
    title: "News",
    label: "Company & industry updates",
    description:
      "Read about Ajrak Impex announcements, events, activities, and noteworthy developments related to our work.",
    detail:
      "We share updates as they happen, giving readers a quick way to follow what is new at Ajrak Impex.",
    href: "/news",
    action: "Read the news",
    Icon: FileCheck,
    style: "border border-slate-200 bg-white text-navy-800",
    iconStyle: "bg-maroon-50 text-maroon-700",
  },
];

export default function UpdatesPage() {
  return (
    <section className="flex min-h-[calc(100svh-4rem)] items-center bg-slate-50 py-10 sm:min-h-[calc(100svh-5rem)] sm:py-12">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
          {/* <p className="text-xs font-bold uppercase tracking-[0.25em] text-maroon-700">
            From Ajrak Impex
          </p> */}
          <h1 className="mt-2 text-3xl font-extrabold text-navy-800 sm:text-4xl">
            Our Updates
          </h1>
          {/* <p className="mt-3 leading-7 text-slate-600">
            Choose a collection to explore. Find helpful perspectives in our blogs or keep up with the latest news.
          </p> */}
        </div>

        <div className="grid gap-5 md:grid-cols-2 md:gap-6">
          {updateTypes.map(({ title, label, description, detail, href, action, Icon, style, iconStyle }, index) => (
            <Reveal key={title} delay={index * 100}>
              <Link
                href={href}
                aria-label={`${action}: ${title}`}
                className={`group flex h-full min-h-64 flex-col rounded-2xl p-6 shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-maroon-700/30 sm:p-8 ${style}`}
              >
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${iconStyle}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-slate-500">
                  {label}
                </p>
                <h2 className="mt-1 text-2xl font-extrabold">{title}</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {description}
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-500">
                  {detail}
                </p>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-maroon-700">
                  {action}
                  <Arrow className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
