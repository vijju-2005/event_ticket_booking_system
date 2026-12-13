import type { InputHTMLAttributes, ReactNode } from "react";

const inputClass = "form-input mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400";

export function FormField({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-slate-700">{label}</label>
      {children}
      {error && <p id={`${id}-error`} className="mt-1.5 text-sm text-rose-600" role="alert">{error}</p>}
    </div>
  );
}

export function TextInput({ id, label, error, className = "", ...props }: InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; error?: string }) {
  return (
    <FormField id={id} label={label} error={error}>
      <input id={id} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} className={`${inputClass} ${error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200" : ""} ${className}`} {...props} />
    </FormField>
  );
}

export { inputClass };

export function FieldError({ id, error }: { id: string; error?: string }) {
  return error ? <p id={`${id}-error`} className="mt-1.5 text-sm text-rose-600" role="alert">{error}</p> : null;
}
