"use client";

import { useActionState, useEffect, useRef } from "react";
import type { Campo } from "@/lib/recursos";
import type { EstadoFormulario } from "@/lib/formulario";
import { CampoFormulario, claseInput } from "./Formulario";

type Accion = (prev: EstadoFormulario, fd: FormData) => Promise<EstadoFormulario>;

export function FormEstado({ accion, actual, opciones }: { accion: Accion; actual: string; opciones: { value: string; label: string }[] }) {
  const [estado, enviar, pendiente] = useActionState(accion, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { const i = ref.current?.querySelector<HTMLInputElement>("input[name=nota]"); if (estado?.ok && i) i.value = ""; }, [estado]);
  return (
    <form ref={ref} action={enviar} className="space-y-3">
      <select name="estado" defaultValue={actual} key={actual} className={claseInput}>
        {opciones.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <input name="nota" placeholder="Nota opcional (ubicación, incidencia…)" className={claseInput} />
      {estado?.error && <p className="text-xs text-rose-400">{estado.error}</p>}
      {estado?.ok && <p className="text-xs text-emerald-400">Estado actualizado.</p>}
      <button disabled={pendiente} className="w-full rounded-lg bg-[var(--accent)] py-2 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60">
        {pendiente ? "Guardando…" : "Actualizar estado"}
      </button>
    </form>
  );
}

export function FormGasto({ accion, campos, hoy }: { accion: Accion; campos: Campo[]; hoy: string }) {
  const [estado, enviar, pendiente] = useActionState(accion, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (estado?.ok) ref.current?.reset(); }, [estado]);
  return (
    <form ref={ref} action={enviar} className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {campos.map((c) => <CampoFormulario key={c.name} c={c} valor={c.name === "fecha" ? hoy : c.name === "tipo" ? "diesel" : undefined} error={estado?.errores?.[c.name]} />)}
      </div>
      {estado?.error && <p className="text-xs text-rose-400">{estado.error}</p>}
      {estado?.ok && <p className="text-xs text-emerald-400">Gasto registrado.</p>}
      <div className="flex justify-end">
        <button disabled={pendiente} className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60">
          {pendiente ? "Guardando…" : "Agregar gasto"}
        </button>
      </div>
    </form>
  );
}
