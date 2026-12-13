import Link from "next/link";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

export function Encabezado({ seccion, titulo, descripcion, acciones }: { seccion?: string; titulo: string; descripcion?: string; acciones?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {seccion && <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">{seccion}</p>}
        <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{titulo}</h1>
        {descripcion && <p className="mt-1 text-sm text-slate-400">{descripcion}</p>}
      </div>
      {acciones && <div className="flex flex-wrap gap-2">{acciones}</div>}
    </div>
  );
}

export function Tarjeta({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-slate-800 bg-slate-900/60 ${className}`}>{children}</div>;
}

export function Kpi({ titulo, valor, detalle, icono: Icono, tono = "sky" }: { titulo: string; valor: string; detalle?: string; icono: LucideIcon; tono?: "sky" | "orange" | "emerald" | "rose" | "violet" | "amber" }) {
  const tonos = {
    sky: "bg-sky-500/10 text-sky-400",
    orange: "bg-orange-500/10 text-orange-400",
    emerald: "bg-emerald-500/10 text-emerald-400",
    rose: "bg-rose-500/10 text-rose-400",
    violet: "bg-violet-500/10 text-violet-400",
    amber: "bg-amber-500/10 text-amber-400",
  };
  return (
    <Tarjeta className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-xs font-medium uppercase tracking-wide text-slate-400">{titulo}</p>
          <p className="mt-2 truncate text-2xl font-bold text-white">{valor}</p>
          {detalle && <p className="mt-1 truncate text-xs text-slate-500">{detalle}</p>}
        </div>
        <span className={`rounded-lg p-2 ${tonos[tono]}`}><Icono className="h-5 w-5" /></span>
      </div>
    </Tarjeta>
  );
}

export function Etiqueta({ children, clase }: { children: ReactNode; clase?: string }) {
  return <span className={`inline-flex items-center whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${clase ?? "bg-slate-500/15 text-slate-300 ring-slate-500/30"}`}>{children}</span>;
}

const ESTATUS: Record<string, string> = {
  cliente: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
  prospecto: "bg-sky-500/15 text-sky-300 ring-sky-500/30",
  inactivo: "bg-zinc-500/15 text-zinc-300 ring-zinc-500/30",
  disponible: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
  en_viaje: "bg-orange-500/15 text-orange-300 ring-orange-500/30",
  taller: "bg-amber-500/15 text-amber-300 ring-amber-500/30",
  descanso: "bg-violet-500/15 text-violet-300 ring-violet-500/30",
  baja: "bg-zinc-500/15 text-zinc-300 ring-zinc-500/30",
};
const NOMBRES: Record<string, string> = { en_viaje: "En viaje", taller: "En taller" };

export function EtiquetaEstatus({ valor }: { valor: string }) {
  return <Etiqueta clase={ESTATUS[valor]}>{NOMBRES[valor] ?? valor.charAt(0).toUpperCase() + valor.slice(1)}</Etiqueta>;
}

export function BotonLink({ href, children, variante = "primario" }: { href: string; children: ReactNode; variante?: "primario" | "secundario" }) {
  const c = variante === "primario"
    ? "bg-[var(--accent)] text-white hover:brightness-110"
    : "border border-slate-700 bg-slate-800/60 text-slate-200 hover:bg-slate-800";
  return <Link href={href} className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${c}`}>{children}</Link>;
}

export function Vacio({ texto, accion }: { texto: string; accion?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-14 text-center">
      <p className="text-sm text-slate-400">{texto}</p>
      {accion}
    </div>
  );
}
