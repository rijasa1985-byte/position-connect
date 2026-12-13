import Link from "next/link";
import { and, desc, eq, gte, lt, sql } from "drizzle-orm";
import { Receipt, Fuel, Droplets, Hash } from "lucide-react";
import { db, schema } from "@/db";
import { requerirSesion } from "@/lib/session";
import { PERMISOS } from "@/lib/permisos";
import { hoyISO } from "@/lib/fechas";
import { TIPO_GASTO, fecha, mxn, num } from "@/lib/formato";
import { Encabezado, Tarjeta, Kpi, Vacio } from "@/components/ui";
import { Tabla } from "@/components/Tabla";
import { claseInput } from "@/components/Formulario";

export const metadata = { title: "Gastos y combustible" };
const { gastos: g, viajes: v, operadores } = schema;

export default async function Pagina({ searchParams }: { searchParams: Promise<{ mes?: string; tipo?: string }> }) {
  const s = await requerirSesion(PERMISOS.gastos);
  const p = await searchParams;
  const mes = p.mes && /^\d{4}-\d{2}$/.test(p.mes) ? p.mes : hoyISO().slice(0, 7);
  const tipo = p.tipo && p.tipo in TIPO_GASTO ? (p.tipo as keyof typeof TIPO_GASTO) : undefined;
  const [a, m] = mes.split("-").map(Number);
  const desde = `${mes}-01`;
  const hasta = m === 12 ? `${a + 1}-01-01` : `${a}-${String(m + 1).padStart(2, "0")}-01`;

  let soloOperador: string | undefined;
  if (s.rol === "operador") {
    const op = await db.query.operadores.findFirst({ where: and(eq(operadores.usuarioId, s.usuarioId), eq(operadores.empresaId, s.empresaId)) });
    soloOperador = op?.id ?? "00000000-0000-0000-0000-000000000000";
  }
  const filtro = and(eq(g.empresaId, s.empresaId), gte(g.fecha, desde), lt(g.fecha, hasta), soloOperador ? eq(v.operadorId, soloOperador) : undefined);

  const [filas, porTipo] = await Promise.all([
    db.select({ id: g.id, fecha: g.fecha, tipo: g.tipo, monto: g.monto, litros: g.litros, descripcion: g.descripcion, viajeId: v.id, folio: v.folio, ruta: sql<string>`${v.origen} || ' → ' || ${v.destino}` })
      .from(g).innerJoin(v, eq(v.id, g.viajeId)).where(and(filtro, tipo ? eq(g.tipo, tipo as never) : undefined)).orderBy(desc(g.fecha), desc(g.creadoEn)).limit(300),
    db.select({ tipo: g.tipo, total: sql<number>`sum(${g.monto})::float`, litros: sql<number>`coalesce(sum(${g.litros}), 0)::float`, n: sql<number>`count(*)::int` })
      .from(g).innerJoin(v, eq(v.id, g.viajeId)).where(filtro).groupBy(g.tipo),
  ]);
  const total = porTipo.reduce((x, r) => x + r.total, 0);
  const diesel = porTipo.find((r) => r.tipo === "diesel");
  const n = porTipo.reduce((x, r) => x + r.n, 0);
  const nombreMes = new Intl.DateTimeFormat("es-MX", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${mes}-15T00:00:00Z`));

  return (
    <>
      <Encabezado seccion="Costos" titulo="Gastos y combustible" descripcion="Los gastos se registran dentro de cada viaje. Aquí ves el total del mes." />
      <form className="mb-6 flex flex-wrap items-end gap-3">
        <label className="space-y-1"><span className="text-xs text-slate-400">Mes</span><input type="month" name="mes" defaultValue={mes} className={claseInput} /></label>
        <label className="space-y-1"><span className="text-xs text-slate-400">Tipo</span>
          <select name="tipo" defaultValue={tipo ?? ""} className={claseInput}>
            <option value="">Todos</option>
            {Object.entries(TIPO_GASTO).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </label>
        <button className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-200 hover:bg-slate-800">Filtrar</button>
      </form>
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi titulo={`Gastos de ${nombreMes}`} valor={mxn(total)} icono={Receipt} tono="amber" />
        <Kpi titulo="Diésel" valor={mxn(diesel?.total)} detalle={total ? `${Math.round(((diesel?.total ?? 0) / total) * 100)}% del gasto` : undefined} icono={Fuel} tono="orange" />
        <Kpi titulo="Litros cargados" valor={`${num(diesel?.litros)} L`} detalle={diesel?.litros ? `${mxn(diesel.total / diesel.litros)} por litro` : undefined} icono={Droplets} tono="sky" />
        <Kpi titulo="Registros" valor={String(n)} icono={Hash} tono="violet" />
      </div>
      <Tarjeta>
        {porTipo.length > 0 && (
          <div className="flex flex-wrap gap-x-6 gap-y-2 border-b border-slate-800 px-4 py-3 text-sm">
            {porTipo.sort((x, y) => y.total - x.total).map((r) => (
              <span key={r.tipo} className="text-slate-400">{TIPO_GASTO[r.tipo]} <span className="font-medium text-white">{mxn(r.total)}</span></span>
            ))}
          </div>
        )}
        <Tabla
          filas={filas}
          columnas={[
            { label: "Fecha", celda: (f) => fecha(f.fecha) },
            { label: "Viaje", celda: (f) => <Link href={`/viajes/${f.viajeId}`} className="font-medium text-white hover:text-[var(--accent)]">{f.folio}</Link> },
            { label: "Ruta", celda: (f) => <span className="text-slate-300">{f.ruta}</span> },
            { label: "Tipo", celda: (f) => TIPO_GASTO[f.tipo] },
            { label: "Descripción", celda: (f) => f.descripcion ?? <span className="text-slate-500">—</span> },
            { label: "Litros", celda: (f) => (f.litros ? num(f.litros) : "—"), alinear: "derecha" },
            { label: "Monto", celda: (f) => mxn(f.monto), alinear: "derecha" },
          ]}
          vacio={<Vacio texto="No hay gastos registrados en este periodo." />}
        />
      </Tarjeta>
    </>
  );
}
