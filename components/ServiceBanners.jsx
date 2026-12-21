"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export default function ServiceBanners({ banners, variant = "section" }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [serviceDialogOpen, setServiceDialogOpen] = useState(false);
  const dialogRef = useRef(null);
  const hasMultiple = banners.length > 1;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (serviceDialogOpen && dialog && !dialog.open) dialog.showModal();
  }, [serviceDialogOpen]);

  useEffect(() => {
    if (banners.length < 2 || paused) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % banners.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [banners.length, paused]);

  if (!banners.length) return null;

  function showPrevious() {
    setActiveIndex((index) => (index - 1 + banners.length) % banners.length);
  }

  function showNext() {
    setActiveIndex((index) => (index + 1) % banners.length);
  }

  const requestServiceButton = (
    <button
      type="button"
      onClick={() => setServiceDialogOpen(true)}
      className="inline-flex min-h-11 items-center justify-center rounded-md bg-maroon-700 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-maroon-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon-700 focus-visible:ring-offset-2"
    >
      Request a Service
    </button>
  );

  const serviceDialog = (
    <dialog
      ref={dialogRef}
      aria-labelledby="service-dialog-title"
      aria-describedby="service-dialog-description"
      onClose={() => setServiceDialogOpen(false)}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white p-0 text-left shadow-2xl backdrop:bg-navy-900/60"
    >
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="service-dialog-title" className="text-2xl font-extrabold text-navy-800">
              Which service do you need?
            </h2>
            <p id="service-dialog-description" className="mt-2 text-sm leading-6 text-slate-600">
              Choose a service to open its dedicated request form.
            </p>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close service selection"
            className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon-700"
          >
            <span aria-hidden="true" className="text-xl leading-none">×</span>
          </button>
        </div>
        <div className="mt-6 grid gap-3">
          <Link
            href="/business-services"
            onClick={() => dialogRef.current?.close()}
            className="rounded-xl border border-slate-200 p-4 transition hover:border-maroon-700 hover:bg-maroon-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon-700"
          >
            <span className="block font-bold text-navy-800">Business Services</span>
            <span className="mt-1 block text-sm text-slate-600">
              Business support, startup guidance, sourcing, and registration.
            </span>
          </Link>
          <Link
            href="/education-services"
            onClick={() => dialogRef.current?.close()}
            className="rounded-xl border border-slate-200 p-4 transition hover:border-maroon-700 hover:bg-maroon-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon-700"
          >
            <span className="block font-bold text-navy-800">Education Services</span>
            <span className="mt-1 block text-sm text-slate-600">
              Student advisory, application support, and document preparation.
            </span>
          </Link>
        </div>
      </div>
    </dialog>
  );

  if (variant === "hero") {
    return (
      <div
        className="order-1 flex w-full min-w-0 animate-fade-up flex-col justify-center bg-slate-50 min-[769px]:order-2"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {/* Full width of the parent column, always 16:9, never cropped */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
          {banners.map((banner, index) => (
            <div
              key={banner.id}
              className={`absolute inset-0 transition-opacity duration-700 ${index === activeIndex ? "opacity-100" : "opacity-0"}`}
              aria-hidden={index !== activeIndex}
            >
              <Image
                src={banner.image}
                alt={banner.title === "Service banner" ? "" : banner.title}
                fill
                sizes="(min-width: 769px) 50vw, 100vw"
                className="object-contain"
                unoptimized
                priority={index === 0}
              />
            </div>
          ))}
        </div>

        {/* Controls under the banner */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          {hasMultiple ? (
            <div className="flex items-center gap-3 rounded-full bg-white px-3 py-2 shadow-sm ring-1 ring-slate-200">
              <button
                type="button"
                onClick={showPrevious}
                aria-label="Previous banner"
                className="rounded px-1 text-sm text-navy-800 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
              >
                ←
              </button>
              <div className="flex items-center gap-2" role="group" aria-label="Choose a banner">
                {banners.map((banner, index) => (
                  <button
                    key={banner.id}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Show banner ${index + 1}`}
                    aria-current={index === activeIndex ? "true" : undefined}
                    className={`h-2.5 w-2.5 rounded-full transition ${index === activeIndex ? "bg-maroon-700" : "bg-slate-300 hover:bg-slate-500"}`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={showNext}
                aria-label="Next banner"
                className="rounded px-1 text-sm text-navy-800 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy-700"
              >
                →
              </button>
            </div>
          ) : (
            <span />
          )}
          {requestServiceButton}
        </div>

        {serviceDialog}
      </div>
    );
  }

  return (
    <section id="our-services" className="bg-[#FBF3F4] py-8 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div
          className="overflow-hidden rounded-2xl bg-white shadow-lg ring-1 ring-slate-200 scale-[0.8]"
        >
          <div className="relative aspect-[16/9] w-full bg-slate-100">
            {banners.map((banner, index) => (
              <div
                key={banner.id}
                className={`absolute inset-0 transition-opacity duration-700 ${index === activeIndex ? "opacity-100" : "opacity-0"}`}
                aria-hidden={index !== activeIndex}
              >
                <Image
                  src={banner.image}
                  alt={banner.title === "Service banner" ? "" : banner.title}
                  fill
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  className="object-contain"
                  unoptimized
                  priority={index === 0}
                />
              </div>
            ))}
          </div>
          {hasMultiple && (
            <div className="flex items-center justify-center gap-3 border-t border-slate-100 px-4 py-3">
              <button
                type="button"
                onClick={showPrevious}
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
                    onClick={() => setActiveIndex(index)}
                    aria-label={`Show banner ${index + 1}`}
                    aria-current={index === activeIndex ? "true" : undefined}
                    className={`h-2.5 w-2.5 rounded-full transition ${index === activeIndex ? "bg-maroon-700" : "bg-slate-300 hover:bg-slate-500"}`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={showNext}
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
        <div className="text-center">
          {requestServiceButton}
        </div>
      </div>
      {serviceDialog}
    </section>
  );
}