import Link from "next/link";
import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { Plus } from "lucide-react";
import { db, schema } from "@/db";
import { requerirSesion } from "@/lib/session";
import { PERMISOS, puede } from "@/lib/permisos";
import { ESTADO_VIAJE, fechaHora, mxn } from "@/lib/formato";
import { Encabezado, Tarjeta, BotonLink, Etiqueta, Vacio } from "@/components/ui";
import { Tabla } from "@/components/Tabla";
import { Busqueda } from "@/components/Busqueda";

export const metadata = { title: "Control de viajes" };
const { viajes: v, clientes, unidades, operadores, gastos } = schema;
const ESTADOS = Object.keys(ESTADO_VIAJE);

export default async function Pagina({ searchParams }: { searchParams: Promise<{ q?: string; estado?: string }> }) {
  const s = await requerirSesion(PERMISOS.viajes);
  const { q, estado } = await searchParams;
  const filtroEstado = estado && ESTADOS.includes(estado) ? estado : undefined;

  let soloOperador: string | null = null;
  if (s.rol === "operador") {
    const op = await db.query.operadores.findFirst({ where: and(eq(operadores.usuarioId, s.usuarioId), eq(operadores.empresaId, s.empresaId)) });
    soloOperador = op?.id ?? "00000000-0000-0000-0000-000000000000";
  }
  const base = and(eq(v.empresaId, s.empresaId), soloOperador ? eq(v.operadorId, soloOperador) : undefined);
  const op = alias(operadores, "op");
  const gastoSub = db.select({ viajeId: gastos.viajeId, total: sql<number>`sum(${gastos.monto})`.as("total") }).from(gastos).where(eq(gastos.empresaId, s.empresaId)).groupBy(gastos.viajeId).as("g");

  const filas = await db.select({
    id: v.id, folio: v.folio, cliente: clientes.razonSocial, origen: v.origen, destino: v.destino, salida: v.salidaProgramada,
    unidad: unidades.numeroEconomico, operador: op.nombre, tarifa: v.tarifa, estado: v.estado, gastos: sql<number>`coalesce(${gastoSub.total}, 0)::float`,
  }).from(v)
    .innerJoin(clientes, eq(clientes.id, v.clienteId))
    .leftJoin(unidades, eq(unidades.id, v.unidadId))
    .leftJoin(op, eq(op.id, v.operadorId))
    .leftJoin(gastoSub, eq(gastoSub.viajeId, v.id))
    .where(and(base, filtroEstado ? eq(v.estado, filtroEstado as typeof v.estado.enumValues[number]) : undefined,
      q ? or(ilike(v.folio, `%${q}%`), ilike(clientes.razonSocial, `%${q}%`), ilike(v.origen, `%${q}%`), ilike(v.destino, `%${q}%`), ilike(unidades.numeroEconomico, `%${q}%`), ilike(op.nombre, `%${q}%`)) : undefined))
    .orderBy(desc(v.salidaProgramada), desc(v.creadoEn))
    .limit(200);

  const conteos = await db.select({ estado: v.estado, n: sql<number>`count(*)::int` }).from(v).where(base).groupBy(v.estado);
  const n = (e?: string) => (e ? conteos.find((c) => c.estado === e)?.n ?? 0 : conteos.reduce((a, c) => a + c.n, 0));
  const finanzas = s.rol !== "operador";
  const pestana = (e: string | undefined, label: string) => {
    const p = new URLSearchParams(); if (e) p.set("estado", e); if (q) p.set("q", q);
    const activa = filtroEstado === e;
    return (
      <Link key={label} href={`/viajes${p.size ? "?" + p : ""}`} className={`rounded-lg px-3 py-1.5 text-sm ${activa ? "bg-slate-800 text-white" : "text-slate-400 hover:text-white"}`}>
        {label} <span className="ml-1 text-xs text-slate-500">{n(e)}</span>
      </Link>
    );
  };

  return (
    <>
      <Encabezado seccion="Operación" titulo={s.rol === "operador" ? "Mis viajes" : "Control de viajes"} descripcion="Seguimiento de cada viaje desde que se programa hasta que se entrega."
        acciones={puede(s.rol, "despacho") && <BotonLink href="/viajes/nuevo"><Plus className="h-4 w-4" /> Programar viaje</BotonLink>} />
      <Tarjeta>
        <div className="flex flex-wrap gap-1 border-b border-slate-800 p-2">
          {pestana(undefined, "Todos")}
          {ESTADOS.map((e) => pestana(e, ESTADO_VIAJE[e].label))}
        </div>
        <Busqueda q={q} placeholder="Buscar folio, cliente, ruta, unidad u operador…">
          {filtroEstado && <input type="hidden" name="estado" value={filtroEstado} />}
        </Busqueda>
        <Tabla
          filas={filas}
          href={(f) => `/viajes/${f.id}`}
          columnas={[
            { label: "Folio", celda: (f) => f.folio },
            { label: "Cliente", celda: (f) => f.cliente, className: "whitespace-normal min-w-40" },
            { label: "Ruta", celda: (f) => <span className="text-slate-300">{f.origen} → {f.destino}</span>, className: "whitespace-normal min-w-48" },
            { label: "Salida", celda: (f) => fechaHora(f.salida) },
            { label: "Unidad", celda: (f) => f.unidad ?? <span className="text-amber-400">Sin asignar</span> },
            { label: "Operador", celda: (f) => f.operador ?? <span className="text-amber-400">Sin asignar</span> },
            ...(finanzas ? [
              { label: "Tarifa", celda: (f: (typeof filas)[number]) => mxn(f.tarifa), alinear: "derecha" as const },
              { label: "Utilidad", celda: (f: (typeof filas)[number]) => <span className={f.tarifa - f.gastos < 0 ? "text-rose-400" : "text-emerald-400"}>{mxn(f.tarifa - f.gastos)}</span>, alinear: "derecha" as const },
            ] : []),
            { label: "Estado", celda: (f) => <Etiqueta clase={ESTADO_VIAJE[f.estado].clase}>{ESTADO_VIAJE[f.estado].label}</Etiqueta> },
          ]}
          vacio={<Vacio texto={q || filtroEstado ? "No hay viajes con esos filtros." : s.rol === "operador" ? "No tienes viajes asignados." : "Aún no hay viajes programados."} />}
        />
      </Tarjeta>
    </>
  );
}
