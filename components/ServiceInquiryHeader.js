import Link from "next/link";

export default function ServiceInquiryHeader({ title, description }) {
  return (
    <>
      <Link href="/" className="text-sm font-semibold text-maroon-700 hover:text-maroon-800">
        ← Back to Ajrak Impex
      </Link>
      <header className="mt-5 rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-7">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-maroon-700">
          Ajrak Impex International
        </p>
        <h1 className="mt-2 text-2xl font-extrabold text-navy-800 sm:text-3xl">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
      </header>
    </>
  );
}
