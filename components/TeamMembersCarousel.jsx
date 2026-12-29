"use client";

import Image from "next/image";

function TeamMemberCard({ member, index }) {
  const isLegal = member.team === "Legal";
  const expertise =
    member.details?.length > 0
      ? member.details
      : [member.role, member.qualification].filter(Boolean);

  return (
    <div
      className="h-full w-full min-w-0 motion-safe:animate-fade-up"
      style={{ animationDelay: `${(index % 4) * 60}ms` }}
    >
      <article
        id={member.id}
        aria-labelledby={`${member.id}-name`}
        tabIndex={0}
        className="group relative flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:border-maroon-700/30 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon-700 focus-visible:ring-offset-2 motion-safe:hover:-translate-y-1 motion-reduce:transition-none"
      >
        <div className="relative shrink-0 px-4 pb-3 pt-11">
          <span
            className={`absolute right-3 top-3 z-10 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
              isLegal
                ? "bg-navy-800 text-white"
                : "bg-maroon-700 text-white"
            }`}
          >
            {member.team}
          </span>

          <div className="relative mx-auto h-24 w-24 overflow-hidden rounded-full bg-maroon-50 shadow-md ring-4 ring-white">
            {member.image ? (
              <Image
                src={member.image}
                alt={`Portrait of ${member.name}`}
                fill
                sizes="96px"
                className="object-cover object-[50%_35%]"
              />
            ) : (
              <span
                role="img"
                aria-label={`Initials avatar for ${member.name}; photograph not provided`}
                className="flex h-full w-full items-center justify-center text-3xl font-extrabold tracking-wider text-maroon-700"
              >
                {member.initials}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col items-center px-4 pb-4 pt-2 text-center">
          <h3
            id={`${member.id}-name`}
            className="break-words text-base font-extrabold leading-5 text-navy-800"
          >
            {member.name}
          </h3>

          <p className="mt-1 text-sm font-semibold leading-5 text-maroon-700">
            {member.role}
          </p>

          {member.qualification && (
            <p className="mt-0.5 text-xs leading-5 text-slate-600">
              {member.qualification}
            </p>
          )}
        </div>

        <div
          aria-labelledby={`${member.id}-expertise-title`}
          className={`absolute inset-x-0 bottom-0 z-10 h-1/2 translate-y-full overflow-y-auto p-4 text-left text-white opacity-0 shadow-inner transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 motion-reduce:transition-none ${
            isLegal ? "bg-navy-800" : "bg-maroon-700"
          }`}
        >
          <h4
            id={`${member.id}-expertise-title`}
            className="text-sm font-bold uppercase tracking-wider text-white"
          >
            Expertise
          </h4>
          <div className="mt-2 space-y-2 text-xs leading-5 text-white/90">
            {expertise.map((detail) => (
              <p key={detail}>{detail}</p>
            ))}
          </div>
        </div>
      </article>
    </div>
  );
}

export default function TeamMembersCarousel({ members, label = "team members" }) {
  return (
    <div className="pb-4">
      <div
        role="list"
        aria-label={label}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {members.map((member, index) => (
          <div
            key={member.id}
            role="listitem"
            className="min-w-0"
          >
            <TeamMemberCard member={member} index={index} />
          </div>
        ))}
      </div>
    </div>
  );
}
