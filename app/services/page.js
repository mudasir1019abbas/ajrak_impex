import Reveal from "@/components/Reveal";
import { SectionTitle, Button } from "@/components/UI";
import { Arrow, ShieldCheck, Globe, Award } from "@/components/Icons";
import { serviceDivisions, services } from "@/data/services";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Our Services",
  description: "Business registration, consultancy, global trade and development services coordinated through Ajrak Impex International.",
  path: "/services",
});

const divisionIcons = [Globe, ShieldCheck, Globe, Award];

export default function ServicesPage() {
  return (
    <div className="min-w-0 overflow-x-clip">
      <section className="bg-white py-8 sm:py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionTitle
            title="Support for Your Business Journey"
          />
          <div className="grid min-w-0 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {serviceDivisions.map((division, index) => {
              const Icon = divisionIcons[index];
              const count = services.filter((service) => service.division === division.slug).length;
              const isGlobalTrade = division.slug === "global-trade";
              return (
                <Reveal key={division.slug} delay={index * 100}>
                  <article className="flex h-full min-w-0 flex-col rounded-xl border border-slate-100 bg-white p-5 shadow-sm sm:p-6">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-maroon-50 text-maroon-700">
                      <Icon className="h-7 w-7" />
                    </span>
                    <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-maroon-700">
                      {isGlobalTrade ? "Trade Services" : `${count} services`}
                    </p>
                    <h2 className="mt-2 text-xl font-extrabold text-navy-800">{division.title}</h2>
                    <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">{division.description}</p>
                    <Button href={`/services/${division.slug}`} className="mt-5 self-start">
                      {isGlobalTrade ? "Explore Global Trade" : "Explore Division"} <Arrow className="h-4 w-4" />
                    </Button>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
