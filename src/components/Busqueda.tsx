import { Search } from "lucide-react";

export function Busqueda({ q, placeholder = "Buscar…", children }: { q?: string; placeholder?: string; children?: React.ReactNode }) {
  return (
    <form className="flex flex-wrap items-center gap-2 border-b border-slate-800 p-4">
      <div className="relative min-w-60 flex-1 sm:max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input name="q" defaultValue={q} placeholder={placeholder} className="w-full rounded-lg border border-slate-700 bg-slate-950/60 py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-[var(--accent)] focus:outline-none" />
      </div>
      {children}
    </form>
  );
}
