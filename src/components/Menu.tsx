"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard, Users, FileText, CalendarClock, Route, IdCard, Truck, Container, Fuel, UserCog, Settings, Menu as IconoMenu, X, LogOut,
} from "lucide-react";
import type { Modulo } from "@/lib/permisos";

const SECCIONES: { titulo: string; items: { href: string; label: string; icono: typeof Users; modulo: Modulo }[] }[] = [
  { titulo: "General", items: [{ href: "/", label: "Dashboard", icono: LayoutDashboard, modulo: "dashboard" }] },
  { titulo: "Comercial", items: [
    { href: "/clientes", label: "Clientes", icono: Users, modulo: "clientes" },
    { href: "/cotizaciones", label: "Cotizaciones", icono: FileText, modulo: "cotizaciones" },
  ] },
  { titulo: "Operación", items: [
    { href: "/viajes/nuevo", label: "Despacho de viajes", icono: CalendarClock, modulo: "despacho" },
    { href: "/viajes", label: "Control de viajes", icono: Route, modulo: "viajes" },
  ] },
  { titulo: "Recursos", items: [
    { href: "/operadores", label: "Operadores", icono: IdCard, modulo: "operadores" },
    { href: "/flotilla", label: "Flotilla", icono: Truck, modulo: "flotilla" },
    { href: "/remolques", label: "Remolques y equipos", icono: Container, modulo: "remolques" },
  ] },
  { titulo: "Costos", items: [{ href: "/gastos", label: "Gastos y combustible", icono: Fuel, modulo: "gastos" }] },
  { titulo: "Administración", items: [
    { href: "/usuarios", label: "Usuarios", icono: UserCog, modulo: "usuarios" },
    { href: "/configuracion", label: "Configuración", icono: Settings, modulo: "configuracion" },
  ] },
];

function activo(path: string, href: string) {
  if (href === "/") return path === "/";
  if (href === "/viajes") return path === "/viajes" || (path.startsWith("/viajes/") && path !== "/viajes/nuevo");
  return path === href || path.startsWith(href + "/");
}

export function Menu({ permitidos, empresa, usuario, rol, salir }: { permitidos: Modulo[]; empresa: string; usuario: string; rol: string; salir: () => Promise<void> }) {
  const path = usePathname();
  const [abierto, setAbierto] = useState(false);
  const iniciales = usuario.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  const nav = (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {SECCIONES.map((s) => {
        const items = s.items.filter((i) => permitidos.includes(i.modulo));
        if (!items.length) return null;
        return (
          <div key={s.titulo}>
            <p className="mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">{s.titulo}</p>
            {items.map((i) => {
              const a = activo(path, i.href);
              return (
                <Link key={i.href} href={i.href} onClick={() => setAbierto(false)}
                  className={`relative flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${a ? "bg-slate-800 font-medium text-white" : "text-slate-300 hover:bg-slate-800/60 hover:text-white"}`}>
                  {a && <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded bg-[var(--accent)]" />}
                  <i.icono className={`h-4 w-4 ${a ? "text-[var(--accent)]" : "text-slate-400"}`} />
                  {i.label}
                </Link>
              );
            })}
          </div>
        );
      })}
    </nav>
  );

  const marca = (
    <div className="flex items-center gap-3 border-b border-slate-800 px-5 py-4">
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)] text-white"><Truck className="h-5 w-5" /></span>
      <div className="min-w-0 leading-tight">
        <p className="truncate text-sm font-bold text-white">{empresa}</p>
        <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-500">Position Connect</p>
      </div>
    </div>
  );

  const pie = (
    <div className="flex items-center gap-3 border-t border-slate-800 p-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)]/20 text-xs font-bold text-[var(--accent)]">{iniciales}</span>
      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate text-sm text-white">{usuario}</p>
        <p className="text-xs text-slate-500">{rol}</p>
      </div>
      <form action={salir}>
        <button title="Cerrar sesión" className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"><LogOut className="h-4 w-4" /></button>
      </form>
    </div>
  );

  return (
    <>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-800 bg-slate-950/90 px-4 py-3 backdrop-blur lg:hidden">
        <button onClick={() => setAbierto(true)} className="rounded-lg p-2 text-slate-300 hover:bg-slate-800" aria-label="Abrir menú"><IconoMenu className="h-5 w-5" /></button>
        <p className="text-sm font-bold text-white">{empresa}</p>
        <span className="w-9" />
      </header>
      {abierto && <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setAbierto(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800 bg-slate-950 transition-transform lg:translate-x-0 ${abierto ? "translate-x-0" : "-translate-x-full"}`}>
        <button onClick={() => setAbierto(false)} className="absolute right-3 top-4 rounded-lg p-1 text-slate-400 hover:bg-slate-800 lg:hidden" aria-label="Cerrar menú"><X className="h-5 w-5" /></button>
        {marca}
        {nav}
        {pie}
      </aside>
    </>
  );
}
