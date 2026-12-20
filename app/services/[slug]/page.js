import { notFound } from "next/navigation";
import Reveal from "@/components/Reveal";
import { Button, SectionTitle } from "@/components/UI";
import { Arrow } from "@/components/Icons";
import { serviceDivisions, services, getServiceBySlug, getServicesByDivision } from "@/data/services";
import { globalTradeAreas } from "@/data/pages";
import JsonLd from "@/components/JsonLd";
import { buildPageMetadata, getSiteUrl } from "@/lib/seo";

export function generateStaticParams() {
  return [
    ...serviceDivisions.map((division) => ({ slug: division.slug })),
    ...services.map((service) => ({ slug: service.slug })),
  ];
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const division = serviceDivisions.find((item) => item.slug === slug);
  const service = getServiceBySlug(slug);
  if (!division && !service) return {};

  return buildPageMetadata({
    title: division?.title || service.title,
    description: division?.description || service.overview,
    path: `/services/${slug}`,
  });
}

export default async function ServicePage({ params }) {
  const { slug } = await params;
  const division = serviceDivisions.find((item) => item.slug === slug);
  const service = getServiceBySlug(slug);
  if (!division && !service) notFound();

  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/services/${slug}`;
  const itemTitle = division?.title || service.title;
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: "Services", item: `${siteUrl}/services` },
      { "@type": "ListItem", position: 3, name: itemTitle, item: pageUrl },
    ],
  };

  if (division) {
    const collectionJsonLd = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: division.title,
      description: division.description,
      url: pageUrl,
    };

    if (division.slug === "global-trade") {
      return (
        <>
          <JsonLd data={collectionJsonLd} />
          <JsonLd data={breadcrumbJsonLd} />
          <section className="overflow-x-clip bg-white py-8 sm:py-10">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <SectionTitle title={division.title} />
              <div className="grid min-w-0 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {globalTradeAreas.map(({ icon: Icon, title, text }, index) => (
                  <Reveal key={title} delay={index * 80}>
                    <article className="h-full rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
                      <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-maroon-50 text-maroon-700">
                        <Icon className="h-7 w-7" />
                      </span>
                      <h2 className="mt-5 text-lg font-bold text-navy-800">{title}</h2>
                      <p className="mt-3 text-sm leading-6 text-slate-600">{text}</p>
                    </article>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
          <section className="ajrak-pattern py-14">
            <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 md:grid-cols-2 lg:px-8">
              <Reveal direction="left">
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-maroon-700">A coordinated process</p>
                <h2 className="mt-3 text-3xl font-extrabold text-navy-800">From Trade Question to Clear Next Step</h2>
                <p className="mt-4 leading-7 text-slate-600">
                  Share the product, destination, quantity or service needed. We help organise the initial review and coordinate relevant providers.
                </p>
              </Reveal>
              <Reveal direction="right" className="rounded-xl bg-navy-800 p-7 text-white shadow-lg">
                <ol className="space-y-5">
                  {["Describe your trade requirement", "Review requirements and documents", "Coordinate relevant professionals", "Receive an update and next-step plan"].map((step, index) => (
                    <li key={step} className="flex items-center gap-4">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-maroon-700 font-bold">{index + 1}</span>
                      <span className="font-semibold">{step}</span>
                    </li>
                  ))}
                </ol>
                <Button href="/contact" variant="light" className="mt-6 w-full">Contact Our Trade Team <Arrow className="h-4 w-4" /></Button>
              </Reveal>
            </div>
          </section>
        </>
      );
    }

    const divisionServices = getServicesByDivision(division.slug);

    return (
      <>
        <JsonLd data={collectionJsonLd} />
        <JsonLd data={breadcrumbJsonLd} />
        <section className="overflow-x-clip bg-white py-8 sm:py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionTitle title={division.title} />
            <div className="grid min-w-0 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {divisionServices.map((item, index) => (
                <Reveal key={item.slug} delay={index * 70}>
                  <article className="flex h-full min-w-0 flex-col rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
                    <h2 className="text-lg font-bold text-navy-800">{item.title}</h2>
                    <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">{item.overview}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
        <section className="ajrak-pattern py-8 text-center sm:py-10">
          <div className="mx-auto max-w-2xl px-4">
            <h2 className="text-2xl font-extrabold text-navy-800">Need guidance on this division?</h2>
            <p className="mt-3 text-slate-600">Share your requirement and the relevant team will explain the next steps.</p>
            <Button href="/contact" className="mt-5">Request a Consultation <Arrow className="h-4 w-4" /></Button>
          </div>
        </section>
      </>
    );
  }

  const divisionForService = serviceDivisions.find((item) => item.slug === service.division);
  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.title,
    description: service.description || service.overview,
    serviceType: divisionForService?.title || "Business & Trade Consultancy",
    provider: { "@id": `${siteUrl}/#organization` },
    url: pageUrl,
  };

  return (
    <>
      <JsonLd data={serviceJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <section className="overflow-x-clip bg-white py-8 sm:py-10">
        <div className="mx-auto grid min-w-0 max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:px-8">
          <div className="min-w-0 space-y-8">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-maroon-700">{divisionForService?.title}</p>
              <h2 className="mt-3 text-2xl font-extrabold text-navy-800">Overview</h2>
              <p className="mt-4 leading-7 text-slate-600">{service.description}</p>
            </Reveal>
            <Reveal>
              <h2 className="text-2xl font-extrabold text-navy-800">Benefits</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {service.benefits.map((benefit) => (
                  <li key={benefit} className="rounded-lg bg-maroon-50 px-4 py-3 text-sm font-semibold text-navy-800">{benefit}</li>
                ))}
              </ul>
            </Reveal>
            <Reveal>
              <h2 className="text-2xl font-extrabold text-navy-800">Service Process</h2>
              <ol className="mt-5 grid gap-4 sm:grid-cols-2">
                {service.process.map((step, index) => (
                  <li key={step} className="rounded-xl border border-slate-100 p-5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-maroon-700 text-sm font-bold text-white">{index + 1}</span>
                    <p className="mt-3 font-semibold text-navy-800">{step}</p>
                  </li>
                ))}
              </ol>
            </Reveal>
          </div>
          <aside className="h-fit rounded-xl bg-navy-800 p-6 text-white shadow-lg">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/65">Consultation</p>
            <h2 className="mt-2 text-xl font-extrabold">Discuss this service</h2>
            <p className="mt-3 text-sm leading-6 text-white/75">Tell us what you need and we will help identify the appropriate next step.</p>
            <Button href="/contact" variant="light" className="mt-5 w-full">Contact Our Team <Arrow className="h-4 w-4" /></Button>
            <a href="https://wa.me/923005310821" target="_blank" rel="noreferrer" className="mt-3 block text-center text-sm font-semibold text-white underline">
              Chat on WhatsApp
            </a>
          </aside>
        </div>
      </section>
    </>
  );
}
