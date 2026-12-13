"use client";

import { useActionState } from "react";
import { iniciarSesion } from "./acciones";

const input = "w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500";

export function FormLogin() {
  const [estado, accion, pendiente] = useActionState(iniciarSesion, undefined);
  return (
    <form action={accion} className="space-y-4">
      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-slate-300">Correo</span>
        <input name="correo" type="email" autoComplete="email" required className={input} placeholder="tu@empresa.com" />
      </label>
      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-slate-300">Contraseña</span>
        <input name="password" type="password" autoComplete="current-password" required className={input} />
      </label>
      {estado?.error && <p className="text-sm text-rose-400">{estado.error}</p>}
      <button disabled={pendiente} className="w-full rounded-lg bg-orange-500 py-2.5 text-sm font-semibold text-white hover:bg-orange-400 disabled:opacity-60">
        {pendiente ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}
