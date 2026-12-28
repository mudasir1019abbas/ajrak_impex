"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ImageBox from "@/components/ImageBox";
import Reveal from "@/components/Reveal";
import { Arrow } from "@/components/Icons";

export default function ProductCatalog({ categories }) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const dialogRef = useRef(null);
  const categoryNames = ["All", ...categories.map((category) => category.title)];
  const products = categories
    .filter((category) => activeCategory === "All" || category.title === activeCategory)
    .flatMap((category) =>
      category.products.map((product) => ({
        ...product,
        category: category.title,
        categoryDescription: category.description,
        categorySlug: category.slug,
        corridor: category.corridor,
      }))
    );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (selectedProduct && dialog && !dialog.open) dialog.showModal();
  }, [selectedProduct]);

  return (
    <>
      <div
        className="mb-8 min-w-0 max-w-full touch-pan-x overflow-x-auto overscroll-x-contain scrollbar-hide py-2"
        role="group"
        aria-label="Filter products by category"
      >
        {/* <div className="flex w-max min-w-full flex-nowrap justify-start gap-2 px-1">
          {categoryNames.map((category) => {
            const selected = category === activeCategory;
            return (
              <button
                key={category}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveCategory(category)}
                className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-center text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon-700 focus-visible:ring-offset-2 ${
                  selected
                    ? "border-maroon-700 bg-maroon-700 text-white shadow-sm"
                    : "border-slate-200 bg-white text-navy-800 hover:border-maroon-700 hover:text-maroon-700"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div> */}
      </div>

      {/* <p className="mb-5 text-center text-sm text-slate-500" aria-live="polite">
        Showing {products.length} {products.length === 1 ? "product" : "products"}
        {activeCategory !== "All" ? ` in ${activeCategory}` : ""}
      </p> */}

      <div className="grid min-w-0 grid-cols-1 gap-4 min-[480px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" aria-live="polite">
        {products.map((product, index) => (
          <Reveal key={`${product.category}-${product.title}`} delay={(index % 5) * 50} direction="zoom" className="min-w-0">
            <button
              type="button"
              onClick={() => setSelectedProduct(product)}
              aria-label={`View ${product.title} in ${product.category}`}
              className="group flex h-full min-w-0 w-full flex-col overflow-hidden rounded-xl bg-white text-left shadow-sm ring-1 ring-slate-200 transition duration-300 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon-700 focus-visible:ring-offset-2"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                <ImageBox
                  src={product.image}
                  alt={product.alt}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  fill
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-maroon-700 shadow-sm">
                  {product.category}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-3.5">
                <h3 className="line-clamp-2 min-h-10 text-sm font-bold leading-5 text-navy-800">{product.title}</h3>
                <p className="mt-1 line-clamp-2 min-h-10 text-xs leading-5 text-slate-600">
                  {product.categoryDescription}
                </p>
                <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-maroon-700 transition group-hover:text-maroon-800">
                  View product details <Arrow className="h-3 w-3" />
                </span>
              </div>
            </button>
          </Reveal>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        aria-labelledby="product-dialog-title"
        aria-describedby="product-dialog-description"
        onClose={() => setSelectedProduct(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-4xl rounded-2xl bg-white p-0 text-left shadow-2xl backdrop:bg-navy-900/60"
      >
        {selectedProduct && (
          <div className="max-h-[calc(100vh-2rem)] overflow-y-auto">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-7">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-maroon-700">
                  {selectedProduct.category}
                </p>
                <h2 id="product-dialog-title" className="mt-1 text-xl font-extrabold text-navy-800 sm:text-2xl">
                  {selectedProduct.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Close product details"
                className="rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-maroon-700"
              >
                <span aria-hidden="true" className="text-xl leading-none">×</span>
              </button>
            </div>
            <div className="grid gap-6 p-5 sm:p-7 md:grid-cols-2">
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                <ImageBox
                  src={selectedProduct.image}
                  alt={selectedProduct.alt}
                  sizes="(min-width: 768px) 40vw, calc(100vw - 3rem)"
                  fill
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <p id="product-dialog-description" className="leading-7 text-slate-600">
                  {selectedProduct.detail || selectedProduct.description || selectedProduct.categoryDescription}
                </p>
                <p className="mt-4 text-sm leading-6 text-slate-500">
                  Specifications, minimum order quantities, pricing, and delivery timelines are confirmed for each order before proceeding.
                </p>
                <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm font-bold text-navy-800">Sourcing &amp; Logistics</p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {selectedProduct.corridor}
                  </p>
                </div>
                <div className="mt-6">
                  <Link
                    href="/contact"
                    onClick={() => dialogRef.current?.close()}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-maroon-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-maroon-800 hover:shadow-lg"
                  >
                    Request a Quotation <Arrow className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
