"use client";

import { useRef } from "react";
import Image from "next/image";

function TeamMemberCard({ member, index }) {
  const isLegal = member.team === "Legal";

  return (
    <div
      className="h-full w-full min-w-0 motion-safe:animate-fade-up"
      style={{ animationDelay: `${(index % 4) * 60}ms` }}
    >
      <article
        id={member.id}
        aria-labelledby={`${member.id}-name`}
        className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:border-maroon-700/30 hover:shadow-lg motion-safe:hover:-translate-y-1 motion-reduce:transition-none"
      >
        <div className="relative shrink-0 px-4 pb-5 pt-14">
          <span
            className={`absolute right-4 top-4 z-10 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
              isLegal
                ? "bg-navy-800 text-white"
                : "bg-maroon-700 text-white"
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
          <h3
            id={`${member.id}-name`}
            className="break-words text-lg font-extrabold leading-6 text-navy-800"
          >
            {member.name}
          </h3>

          <p className="mt-2 text-sm font-semibold leading-6 text-maroon-700">
            {member.role}
          </p>

          {member.qualification && (
            <p className="mt-1 text-sm leading-6 text-slate-600">
              {member.qualification}
            </p>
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

const scrollButtonClass =
  "inline-flex h-10 w-10 items-center justify-center rounded-full border border-maroon-700 bg-white text-maroon-700 shadow-sm transition hover:bg-maroon-700 hover:text-white";

export default function TeamMembersCarousel({ members, label = "team members" }) {
  const scrollerRef = useRef(null);

  const scrollByDirection = (distance) => {
    scrollerRef.current?.scrollBy({ left: distance, behavior: "smooth" });
  };

  return (
    <div className="pb-4">
      <div className="mb-3 hidden items-center justify-between gap-2 sm:flex">
        <button
          type="button"
          aria-label={`Scroll ${label} backward`}
          onClick={() => scrollByDirection(-312)}
          className={scrollButtonClass}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <button
          type="button"
          aria-label={`Scroll ${label} forward`}
          onClick={() => scrollByDirection(312)}
          className={scrollButtonClass}
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      <div
        ref={scrollerRef}
        className="flex flex-row flex-wrap gap-3 sm:flex-nowrap sm:snap-x sm:snap-mandatory sm:overflow-x-auto sm:scrollbar-none"
      >
        {members.map((member, index) => (
          <div
            key={member.id}
            className="box-border flex-[1_1_calc(50%-6px)] snap-start sm:flex-[1_0_300px]"
          >
            <TeamMemberCard member={member} index={index} />
          </div>
        ))}
      </div>
    </div>
  );
}
