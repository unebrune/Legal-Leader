"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { RotateCcw } from "lucide-react";
import { saveContent, type ActionResult } from "@/app/admin/actions";
import SubmitButton from "./SubmitButton";

type Field = {
  key: string;
  label: string;
  section: string;
  multiline?: boolean;
  defaultValue: string;
  value: string;
  modified: boolean;
};

export default function ContentForm({ fields }: { fields: Field[] }) {
  const [state, action] = useFormState<ActionResult | null, FormData>(saveContent, null);
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(fields.map((f) => [f.key, f.value]))
  );

  const sections = Array.from(new Set(fields.map((f) => f.section)));

  return (
    <form action={action} className="mt-6 space-y-5">
      {sections.map((section) => (
        <fieldset key={section} className="admin-card space-y-5 p-6">
          <legend className="sr-only">{section}</legend>
          <h2 className="font-heading text-base font-medium text-beige-50">{section}</h2>
          {fields
            .filter((f) => f.section === section)
            .map((f) => {
              const value = values[f.key] ?? "";
              const isDefault = value.trim() === f.defaultValue.trim();
              const rows = Math.min(14, Math.max(3, Math.ceil(value.length / 90) + (value.match(/\n/g)?.length ?? 0)));
              return (
                <div key={f.key}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label htmlFor={f.key} className="admin-label mb-0">{f.label}</label>
                    {!isDefault && (
                      <button
                        type="button"
                        onClick={() => setValues((v) => ({ ...v, [f.key]: f.defaultValue }))}
                        className="inline-flex items-center gap-1 text-[11px] text-beige-100/45 hover:text-gold-400"
                        title="Revenir au texte d'origine"
                      >
                        <RotateCcw size={12} /> Texte d'origine
                      </button>
                    )}
                  </div>
                  {f.multiline ? (
                    <textarea
                      id={f.key}
                      name={f.key}
                      rows={rows}
                      value={value}
                      onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                      className="input-field leading-relaxed"
                    />
                  ) : (
                    <input
                      id={f.key}
                      name={f.key}
                      value={value}
                      onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                      className="input-field"
                    />
                  )}
                </div>
              );
            })}
        </fieldset>
      ))}

      <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-beige-100/10 bg-brown-900/90 px-5 py-4 backdrop-blur">
        <p className="text-xs text-beige-100/50">Astuce : laissez une ligne vide pour créer un nouveau paragraphe.</p>
        <div className="flex items-center gap-3">
          {state && <span className={state.ok ? "text-xs text-emerald-300" : "text-xs text-red-200"}>{state.message}</span>}
          <SubmitButton>Enregistrer</SubmitButton>
        </div>
      </div>
    </form>
  );
}
