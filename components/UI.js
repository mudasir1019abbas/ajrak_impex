import Link from "next/link";
import Reveal from "@/components/Reveal";

export function SectionTitle({ title, align = "center" }) {
  return (
    <Reveal className={`mb-6 ${align === "center" ? "text-center" : ""}`}>
      <h2 className="text-2xl font-extrabold text-navy-800 sm:text-3xl">{title}</h2>
      <span className={`mt-3 block h-1 w-14 rounded bg-maroon-700 ${align === "center" ? "mx-auto" : ""}`} />
    </Reveal>
  );
}
const variants = {
  primary: "bg-maroon-700 text-white hover:bg-maroon-800",
  navy: "bg-navy-800 text-white hover:bg-navy-900",
  outline: "border border-maroon-700 text-maroon-700 hover:bg-maroon-700 hover:border-maroon-700 hover:text-white",
  light: "bg-white text-navy-800 hover:bg-slate-100",
};
const btn =
  "inline-flex items-center justify-center gap-2 rounded-md px-5 py-2.5 text-sm font-semibold shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60";

export function Button({ href, variant = "primary", className = "", children, ...rest }) {
  const cls = `${btn} ${variants[variant]} ${className}`;
  if (href) return <Link href={href} className={cls}>{children}</Link>;
  return <button className={cls} {...rest}>{children}</button>;
}

export function Field({ label, id, error, className = "", children, ...props }) {
  const input =
    "w-full rounded-md border bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition duration-200 placeholder:text-slate-400 focus:border-maroon-700 focus:ring-2 focus:ring-maroon-700/20 " +
    (error ? "border-red-500" : "border-slate-300");
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-700">{label}</label>
      {children ? (
        children(input)
      ) : (
        <input id={id} className={input} aria-invalid={!!error} {...props} />
      )}
      {error && <p className="mt-1 animate-fade-in text-xs text-red-600">{error}</p>}
    </div>
  );
}
