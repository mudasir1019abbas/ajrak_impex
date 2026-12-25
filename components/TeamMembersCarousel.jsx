"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

function TeamMemberCard({ member, index }) {
  const isLegal = member.team === "Legal";
  const [expertiseOpen, setExpertiseOpen] = useState(false);
  const expertiseTriggerRef = useRef(null);
  const expertiseCloseRef = useRef(null);
  const hasOpenedExpertiseRef = useRef(false);
  const hasMoreExpertise =
    member.details?.length > 1 ||
    member.details?.some((detail) => detail.length > 75);

  useEffect(() => {
    if (expertiseOpen) {
      hasOpenedExpertiseRef.current = true;
      expertiseCloseRef.current?.focus();
    } else if (hasOpenedExpertiseRef.current) {
      expertiseTriggerRef.current?.focus();
    }
  }, [expertiseOpen]);

  return (
    <div
      className="h-full w-full min-w-0 motion-safe:animate-fade-up"
      style={{ animationDelay: `${(index % 4) * 60}ms` }}
    >
      <article
        id={member.id}
        aria-labelledby={`${member.id}-name`}
        className="relative flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:border-maroon-700/30 hover:shadow-lg motion-safe:hover:-translate-y-1 motion-reduce:transition-none"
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

          {member.details?.length > 0 && (
            <div className="mt-2 w-full border-t border-slate-100 pt-2 text-xs leading-5 text-slate-600">
              {member.details.map((detail) => (
                <p key={detail} className={hasMoreExpertise ? "line-clamp-2" : undefined}>
                  {detail}
                </p>
              ))}
              {hasMoreExpertise && (
                <button
                  type="button"
                  ref={expertiseTriggerRef}
                  onClick={() => setExpertiseOpen(true)}
                  aria-label={`View all expertise for ${member.name}`}
                  className="mt-2 rounded font-semibold text-maroon-700 underline decoration-maroon-700/40 underline-offset-2 hover:text-maroon-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon-700 focus-visible:ring-offset-2"
                >
                  More
                </button>
              )}
            </div>
          )}
        </div>

        {expertiseOpen && (
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby={`${member.id}-expertise-title`}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              event.preventDefault();
              setExpertiseOpen(false);
            }
          }}
          className="absolute inset-0 z-20 overflow-y-auto rounded-xl border border-maroon-700/20 bg-white p-4 text-left shadow-inner sm:p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-maroon-700">
                {member.name}
              </p>
              <h2
                id={`${member.id}-expertise-title`}
                className="mt-1 text-xl font-extrabold text-navy-800"
              >
                Expertise
              </h2>
            </div>
            <button
              type="button"
              ref={expertiseCloseRef}
              onClick={() => setExpertiseOpen(false)}
              aria-label={`Close expertise for ${member.name}`}
              className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon-700"
            >
              <span aria-hidden="true" className="text-xl leading-none">×</span>
            </button>
          </div>
          <div className="mt-4 space-y-3 text-sm leading-6 text-slate-600">
            {member.details?.map((detail) => (
              <p key={detail}>{detail}</p>
            ))}
          </div>
        </div>
        )}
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
