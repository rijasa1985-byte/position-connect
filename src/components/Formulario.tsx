"use client";

import { useActionState } from "react";
import Link from "next/link";
import type { Campo } from "@/lib/recursos";
import type { EstadoFormulario } from "@/lib/formulario";

type Valores = Record<string, unknown>;

const aTexto = (c: Campo, v: unknown): string => {
  if (v === null || v === undefined) return "";
  if (c.type === "datetime") {
    const d = new Date(v as string);
    if (Number.isNaN(d.getTime())) return "";
    const off = d.getTimezoneOffset();
    return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
  }
  return String(v);
};

export const claseInput =
  "w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]";

export function CampoFormulario({ c, valor, error }: { c: Campo; valor?: unknown; error?: string }) {
  const def = aTexto(c, valor);
  return (
    <label className={`flex flex-col gap-1.5 ${c.ancho === "completo" || c.type === "textarea" ? "sm:col-span-2" : ""}`}>
      <span className="text-xs font-medium text-slate-300">
        {c.label}{c.required && <span className="text-[var(--accent)]"> *</span>}
      </span>
      {c.type === "select" ? (
        <select name={c.name} defaultValue={def} className={claseInput}>
          <option value="">{c.required ? "Selecciona…" : "Sin asignar"}</option>
          {c.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : c.type === "textarea" ? (
        <textarea name={c.name} defaultValue={def} rows={3} className={claseInput} placeholder={c.placeholder} />
      ) : (
        <input
          name={c.name}
          type={c.type === "datetime" ? "datetime-local" : c.type}
          defaultValue={c.type === "password" ? "" : def}
          step={c.step ?? (c.type === "number" ? "any" : undefined)}
          placeholder={c.placeholder}
          autoComplete={c.type === "password" ? "new-password" : undefined}
          className={claseInput}
        />
      )}
      {error && <span className="text-xs text-rose-400">{error}</span>}
    </label>
  );
}

export function Formulario({
  campos, valores = {}, accion, cancelar, textoBoton = "Guardar",
}: {
  campos: Campo[];
  valores?: Valores;
  accion: (prev: EstadoFormulario, fd: FormData) => Promise<EstadoFormulario>;
  cancelar: string;
  textoBoton?: string;
}) {
  const [estado, enviar, pendiente] = useActionState(accion, undefined);
  return (
    <form action={enviar} className="space-y-6">
      {estado?.error && <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{estado.error}</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {campos.map((c) => <CampoFormulario key={c.name} c={c} valor={valores[c.name]} error={estado?.errores?.[c.name]} />)}
      </div>
      <div className="flex justify-end gap-2 border-t border-slate-800 pt-4">
        <Link href={cancelar} className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800">Cancelar</Link>
        <button disabled={pendiente} className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60">
          {pendiente ? "Guardando…" : textoBoton}
        </button>
      </div>
    </form>
  );
}
