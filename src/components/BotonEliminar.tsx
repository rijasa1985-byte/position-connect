"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";

export function BotonEliminar({ accion, texto = "Eliminar" }: { accion: () => Promise<void>; texto?: string }) {
  const [confirmar, setConfirmar] = useState(false);
  if (!confirmar)
    return (
      <button type="button" onClick={() => setConfirmar(true)} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose-400 hover:bg-rose-500/10">
        <Trash2 className="h-4 w-4" /> {texto}
      </button>
    );
  return (
    <form action={accion} className="flex items-center gap-2 text-sm">
      <span className="text-slate-400">¿Seguro?</span>
      <button className="rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white hover:bg-rose-500">Sí, {texto.toLowerCase()}</button>
      <button type="button" onClick={() => setConfirmar(false)} className="rounded-lg px-3 py-1.5 text-slate-300 hover:bg-slate-800">No</button>
    </form>
  );
}
