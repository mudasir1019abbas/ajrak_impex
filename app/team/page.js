import Link from "next/link";
import Reveal from "@/components/Reveal";
import TeamMembersCarousel from "@/components/TeamMembersCarousel";
import { Arrow } from "@/components/Icons";
import { Button, PageHero } from "@/components/UI";
import { coreTeamMembers, legalTeamMembers } from "@/data/team";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Our Team",
  description: "Meet the leadership and teams supporting Ajrak Impex International.",
  path: "/team",
});


export default function Team() {
  return (
    <>
      <PageHero
        title="Meet Our Team"
        text="Working together across business, technology, finance, and law to support your growth."
      />

      <div className="py-5 sm:py-9">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-12">
            {[
              { id: "legal-team", title: "Legal Team", members: legalTeamMembers },
              { id: "core-team", title: "Core Team", members: coreTeamMembers },
            ].map(({ id, title, members }) => (
              <section
                key={id}
                id={id}
                aria-labelledby={`${id}-title`}
                className="scroll-mt-24"
              >
                {id === "legal-team" && (
                  <span
                    id="leadership"
                    className="block h-0 scroll-mt-24"
                    aria-hidden="true"
                  />
                )}

                <div className="mb-6 flex items-center gap-4">
                  <h2
                    id={`${id}-title`}
                    className="text-xl font-extrabold text-navy-800 sm:text-2xl"
                  >
                    {title}
                  </h2>

                  <span
                    aria-hidden="true"
                    className="h-px flex-1 bg-maroon-700/20"
                  />
                </div>

                <TeamMembersCarousel members={members} label={title} />
              </section>
            ))}
          </div>
        </div>
      </div>

      <section className="ajrak-pattern py-14">
        <Reveal className="mx-auto max-w-3xl px-4 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-maroon-700">
            Let’s connect
          </p>

          <h2 className="mt-2 text-2xl font-extrabold text-navy-800 sm:text-3xl">
            Have a question for our team?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl leading-7 text-slate-600">
            Get in touch and we’ll help direct your enquiry to the right place.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button href="/contact">
              Contact Us <Arrow className="h-4 w-4" />
            </Button>

            <Link
              href="/careers"
              className="inline-flex items-center justify-center gap-2 rounded-md border border-maroon-700 px-5 py-2.5 text-sm font-semibold text-maroon-700 transition hover:bg-maroon-700 hover:text-white"
            >
              Explore Careers
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
