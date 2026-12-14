import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import { Arrow } from "@/components/Icons";
import { Button, PageHero } from "@/components/UI";
import { coreTeamMembers, legalTeamMembers } from "@/data/team";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: "Our Team",
  description: "Meet the leadership and teams supporting Ajrak Impex International.",
  path: "/team",
});

function TeamMemberCard({ member, index }) {
  const isLegal = member.team === "Legal";

  return (
    <div
      className="mx-auto h-full w-full min-w-0 max-w-xs motion-safe:animate-fade-up"
      style={{ animationDelay: `${(index % 4) * 60}ms` }}
    >
      <article
        id={member.id}
        aria-labelledby={`${member.id}-name`}
        className="relative flex h-full scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:border-maroon-700/30 hover:shadow-lg motion-safe:hover:-translate-y-1 motion-reduce:transition-none"
      >
        <div className="relative shrink-0 px-4 pb-5 pt-14">
          <span
            className={`absolute right-4 top-4 z-10 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
              isLegal ? "bg-navy-800 text-white" : "bg-maroon-700 text-white"
            }`}
          >
            {member.team}
          </span>
          <div className="relative mx-auto h-36 w-36 overflow-hidden rounded-full bg-maroon-50 shadow-md ring-4 ring-white">
            {member.image ? (
              <Image
                src={member.image}
                alt={`Portrait of ${member.name}`}
                fill
                sizes="144px"
                className="object-cover object-[50%_35%]"
              />
            ) : (
              <span
                role="img"
                aria-label={`Initials avatar for ${member.name}; photograph not provided`}
                className="flex h-full w-full items-center justify-center text-4xl font-extrabold tracking-wider text-maroon-700"
              >
                {member.initials}
              </span>
            )}
          </div>
        </div>

        <div className="px-4 py-4 text-center">
          <h3 id={`${member.id}-name`} className="break-words text-lg font-extrabold leading-6 text-navy-800">
            {member.name}
          </h3>
          <p className="mt-2 text-sm font-semibold leading-6 text-maroon-700">
            {member.role}
          </p>
          {member.qualification && (
            <p className="mt-1 text-sm leading-6 text-slate-600">{member.qualification}</p>
          )}

          {member.details?.length > 0 && (
            <div className="mt-3 space-y-2 border-t border-slate-100 pt-3 text-sm leading-6 text-slate-600">
              {member.details.map((detail) => (
                <p key={detail}>{detail}</p>
              ))}
            </div>
          )}
        </div>
      </article>
    </div>
  );
}

export default function Team() {
  return (
    <>
      <PageHero
        title="Meet Our Team"
        text="Working together across business, technology, finance, and law to support your growth."
      />

      <div className=" py-5 sm:py-9">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-12">
            {[
              { id: "legal-team", title: "Legal Team", members: legalTeamMembers },
              { id: "core-team", title: "Core Team", members: coreTeamMembers },
            ].map(({ id, title, members }) => (
              <section key={id} id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
                {id === "legal-team" && (
                  <span id="leadership" className="block h-0 scroll-mt-24" aria-hidden="true" />
                )}
                <div className="mb-6 flex items-center gap-4">
                  <h2 id={`${id}-title`} className="text-xl font-extrabold text-navy-800 sm:text-2xl">
                    {title}
                  </h2>
                  <span aria-hidden="true" className="h-px flex-1 bg-maroon-700/20" />
                </div>
                <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-none">
                  {members.map((member, index) => (
                    <div key={member.id} className="w-full shrink-0 sm:w-[calc(50%-10px)] lg:w-[calc(25%-15px)]">
                      <TeamMemberCard member={member} index={index} />
                    </div>
                  ))}
                </div>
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
