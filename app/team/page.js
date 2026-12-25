import Link from "next/link";
import Reveal from "@/components/Reveal";
import TeamMembersCarousel from "@/components/TeamMembersCarousel";
import { Arrow } from "@/components/Icons";
import { Button, SectionTitle } from "@/components/UI";
import { coreTeamMembers, legalTeamMembers } from "@/data/team";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Our Team",
  description: "Meet the leadership and teams supporting Ajrak Impex International.",
  path: "/team",
});


export default function Team() {
  const members = [...legalTeamMembers, ...coreTeamMembers];

  return (
    <div className="min-w-0 overflow-x-clip">

    <div className="py-4 sm:py-6">
        
        <div className="mx-auto min-w-0 max-w-7xl px-4 sm:px-6 lg:px-8">
          <section
            id="our-team"
            aria-labelledby="our-team-title"
            className="scroll-mt-24"
          >
            <SectionTitle
              title="Meet Our Team"
            />

            <TeamMembersCarousel members={members} label="Our Team" />
          </section>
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
    </div>
  );
}
