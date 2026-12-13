import Link from "next/link";
import type { ReactNode } from "react";

export type ColumnaTabla<T> = { label: string; celda: (fila: T) => ReactNode; alinear?: "derecha"; className?: string };

export function Tabla<T extends { id: string }>({ filas, columnas, href, vacio }: { filas: T[]; columnas: ColumnaTabla<T>[]; href?: (f: T) => string; vacio?: ReactNode }) {
  if (!filas.length) return <>{vacio}</>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-800 text-xs uppercase tracking-wide text-slate-400">
            {columnas.map((c) => (
              <th key={c.label} className={`whitespace-nowrap px-4 py-3 font-medium ${c.alinear === "derecha" ? "text-right" : ""}`}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/70">
          {filas.map((f) => (
            <tr key={f.id} className="group hover:bg-slate-800/40">
              {columnas.map((c, i) => (
                <td key={c.label} className={`px-4 py-3 text-slate-200 ${c.className ? "" : "whitespace-nowrap"} ${c.alinear === "derecha" ? "text-right tabular-nums" : ""} ${c.className ?? ""}`}>
                  {href && i === 0 ? <Link href={href(f)} className="font-medium text-white hover:text-[var(--accent)]">{c.celda(f)}</Link> : c.celda(f)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
