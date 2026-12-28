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
    if (banners.length < 2 || paused) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % banners.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [banners.length, paused]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (serviceDialogOpen && dialog && !dialog.open) dialog.showModal();
  }, [serviceDialogOpen]);

  if (!banners.length) return null;

  const controls = (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-start justify-between gap-3 bg-gradient-to-t from-navy-900/60 to-transparent px-3 pb-3 pt-8 sm:px-5 sm:pb-4">
      {hasMultiple ? (
        <div className="pointer-events-auto flex items-center gap-2 rounded-full bg-transparent px-3 py-2">
          <div className="flex items-center gap-2" role="group" aria-label="Choose a banner">
            {banners.map((banner, index) => (
              <button
                key={banner.id}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Show banner ${index + 1}`}
                aria-current={index === activeIndex ? "true" : undefined}
                className={`h-2.5 w-2.5 rounded-full shadow-[0_1px_3px_rgba(0,0,0,0.8)] transition ${index === activeIndex ? "bg-white" : "bg-white/65 hover:bg-white"}`}
              />
            ))}
          </div>
        </div>
      ) : (
        <span />
      )}
      <button
        type="button"
        onClick={() => setServiceDialogOpen(true)}
        className="pointer-events-auto inline-flex min-h-10 items-center justify-center rounded-md border border-white/80 bg-transparent px-4 py-2 text-sm font-bold text-white shadow-md transition hover:bg-maroon-700 hover:border-maroon-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900"
      >
        Request a Service
      </button>
    </div>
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
              Choose a service to open its request form.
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
        className="order-1 flex h-full w-full min-w-0 animate-fade-up flex-col justify-center bg-slate-50 min-[769px]:order-2"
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
          {controls}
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
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  className="object-contain"
                  unoptimized
                  priority={index === 0}
                />
              </div>
            ))}
            {controls}
          </div>
        </div>
      </div>
      {serviceDialog}
    </section>
  );
}