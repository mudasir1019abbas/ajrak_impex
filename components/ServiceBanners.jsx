"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function ServiceBanners({ banners }) {
  const [trackIndex, setTrackIndex] = useState(banners.length > 1 ? 1 : 0);
  const [transitionEnabled, setTransitionEnabled] = useState(true);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const hasMultiple = banners.length > 1;
  const slides = hasMultiple ? [banners[banners.length - 1], ...banners, banners[0]] : banners;

  useEffect(() => {
    if (banners.length < 2 || paused || hovered) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setInterval(() => {
      setTrackIndex((index) => index + 1);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [banners.length, hovered, paused]);

  useEffect(() => {
    if (transitionEnabled) return undefined;
    const frame = window.requestAnimationFrame(() => setTransitionEnabled(true));
    return () => window.cancelAnimationFrame(frame);
  }, [transitionEnabled]);

  if (!banners.length) return null;

  const activeIndex = hasMultiple
    ? trackIndex === 0
      ? banners.length - 1
      : trackIndex === banners.length + 1
        ? 0
        : trackIndex - 1
    : 0;

  function finishTransition() {
    if (!hasMultiple) return;
    if (trackIndex === 0) {
      setTransitionEnabled(false);
      setTrackIndex(banners.length);
    } else if (trackIndex === banners.length + 1) {
      setTransitionEnabled(false);
      setTrackIndex(1);
    }
  }

  return (
    <section id="our-services" className="bg-[#FBF3F4] py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className="overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-slate-200"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onFocusCapture={() => setHovered(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setHovered(false);
          }}
        >
          <div className="relative aspect-[16/7] min-h-56 w-full bg-slate-100 sm:min-h-80">
            <div
              className="flex h-full w-full"
              onTransitionEnd={finishTransition}
              style={{
                transform: `translateX(-${trackIndex * 100}%)`,
                transition: transitionEnabled ? "transform 700ms cubic-bezier(0.22, 1, 0.36, 1)" : "none",
              }}
            >
              {slides.map((banner, index) => (
                <div key={`${banner.id}-${index}`} className="relative h-full w-full shrink-0">
                  <Image
                    src={banner.image}
                    alt={banner.title === "Service banner" ? "" : banner.title}
                    fill
                    sizes="(max-width: 1280px) 100vw, 1280px"
                    className="object-fit"
                    unoptimized
                    priority={index === 1}
                  />
                </div>
              ))}
            </div>
          </div>
          {hasMultiple && (
            <div className="flex items-center justify-center gap-3 border-t border-slate-100 px-4 py-3">
              <button
                type="button"
                onClick={() => setTrackIndex((index) => index - 1)}
                aria-label="Previous service banner"
                className="rounded px-2 py-1 text-sm text-navy-800 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
              >
                ←
              </button>
              <div className="flex gap-2" role="group" aria-label="Choose a service banner">
                {banners.map((banner, index) => (
                  <button
                    key={banner.id}
                    type="button"
                    onClick={() => setTrackIndex(index + 1)}
                    aria-label={`Show banner ${index + 1}`}
                    aria-current={index === activeIndex ? "true" : undefined}
                    className={`h-2.5 w-2.5 rounded-full transition ${index === activeIndex ? "bg-maroon-700" : "bg-slate-300 hover:bg-slate-500"}`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setTrackIndex((index) => index + 1)}
                aria-label="Next service banner"
                className="rounded px-2 py-1 text-sm text-navy-800 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
              >
                →
              </button>
              <button
                type="button"
                onClick={() => setPaused((value) => !value)}
                aria-label={paused ? "Play automatic slides" : "Pause automatic slides"}
                className="ml-2 rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold text-navy-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
              >
                {paused ? "Play" : "Pause"}
              </button>
            </div>
          )}
        </div>
        <div className="mt-4 text-center">
          <Link
            href="/contact"
            className="inline-flex min-h-11 items-center justify-center rounded-md bg-maroon-700 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-maroon-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon-700 focus-visible:ring-offset-2"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </section>
  );
}
