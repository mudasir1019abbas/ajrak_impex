import { Field } from "@/components/UI";

const radioCard = "flex cursor-pointer items-start gap-3 rounded-lg border p-4 transition";

export function SelectField({ id, label, name, children, required = false }) {
  return (
    <Field label={label} id={id}>
      {(className) => (
        <select id={id} name={name} required={required} defaultValue="" className={className}>
          <option value="" disabled>Select an option</option>
          {children}
        </select>
      )}
    </Field>
  );
}

export function ChoiceCard({ name, value, checked, onChange, title, description, required = false }) {
  return (
    <label className={`${radioCard} ${checked ? "border-navy-700 bg-blue-50" : "border-slate-200 bg-white hover:border-slate-400"}`}>
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        required={required}
        className="mt-1 accent-navy-700"
      />
      <span>
        <span className="block font-semibold text-navy-800">{title}</span>
        {description && <span className="mt-1 block text-sm text-slate-600">{description}</span>}
      </span>
    </label>
  );
}

export function ServiceInquiryFeedback({ feedback }) {
  if (!feedback) return null;

  return (
    <p
      role={feedback.type === "error" ? "alert" : "status"}
      className={`rounded-md px-4 py-3 text-sm ${feedback.type === "error" ? "bg-red-50 text-red-700" : "bg-green-50 text-green-800"}`}
    >
      {feedback.message}
    </p>
  );
}

export function ServiceInquiryActions({ submitting, label }) {
  return (
    <div className="flex flex-wrap justify-between gap-3 border-t border-slate-200 pt-5">
      <button
        type="reset"
        className="rounded-md border border-slate-300 px-4 py-2.5 text-sm font-semibold text-navy-800 transition hover:bg-slate-50"
      >
        Clear Form
      </button>
      <button
        type="submit"
        disabled={submitting}
        className="rounded-md bg-navy-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-navy-900 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? "Submitting..." : label}
      </button>
    </div>
  );
}
