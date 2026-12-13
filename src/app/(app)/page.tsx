import Link from "next/link";
import { and, eq, gte, inArray, sql } from "drizzle-orm";
import { redirect } from "next/navigation";
import { CalendarClock, Truck, PackageCheck, Timer, TrendingUp, Wallet, Receipt, Gauge, Fuel, Route, ArrowRight } from "lucide-react";
import { db, schema } from "@/db";
import { requerirSesion } from "@/lib/session";
import { puede } from "@/lib/permisos";
import { hoyISO } from "@/lib/fechas";
import { ESTADO_VIAJE, fechaHora, mxn, num } from "@/lib/formato";
import { Encabezado, Tarjeta, Kpi, Etiqueta } from "@/components/ui";
import { IngresosGastos, Ranking } from "@/components/Graficas";

export const metadata = { title: "Dashboard" };
const { viajes: v, gastos: g, clientes, unidades } = schema;
const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

export default async function Dashboard() {
  const s = await requerirSesion();
  if (!puede(s.rol, "dashboard")) redirect("/viajes");
  const hoy = hoyISO();
  const [a, m] = [Number(hoy.slice(0, 4)), Number(hoy.slice(5, 7))];
  const inicioMes = new Date(`${hoy.slice(0, 8)}01T00:00:00-06:00`);
  const claves = Array.from({ length: 6 }, (_, i) => {
    const t = a * 12 + (m - 1) - 5 + i;
    return `${Math.floor(t / 12)}-${String((t % 12) + 1).padStart(2, "0")}`;
  });
  const inicio6 = new Date(`${claves[0]}-01T00:00:00-06:00`);
  const fechaInicioMes = hoy.slice(0, 8) + "01";
  const activos = ["en_transito", "entregado", "retrasado"] as const;

  const [[ops], [mes], [gm], porMes, gastosPorMes, porCliente, porUnidad, proximos] = await Promise.all([
    db.select({
      programados: sql<number>`count(*) filter (where ${v.estado} = 'programado')::int`,
      transito: sql<number>`count(*) filter (where ${v.estado} = 'en_transito')::int`,
      retrasados: sql<number>`count(*) filter (where ${v.estado} = 'retrasado')::int`,
    }).from(v).where(eq(v.empresaId, s.empresaId)),
    db.select({
      entregados: sql<number>`count(*) filter (where ${v.estado} = 'entregado')::int`,
      ingresos: sql<number>`coalesce(sum(${v.tarifa}), 0)::float`,
      km: sql<number>`coalesce(sum(${v.distanciaKm}), 0)::int`,
    }).from(v).where(and(eq(v.empresaId, s.empresaId), inArray(v.estado, [...activos]), gte(v.salidaProgramada, inicioMes))),
    db.select({
      total: sql<number>`coalesce(sum(${g.monto}), 0)::float`,
      litros: sql<number>`coalesce(sum(${g.litros}), 0)::float`,
      diesel: sql<number>`coalesce(sum(${g.monto}) filter (where ${g.tipo} = 'diesel'), 0)::float`,
    }).from(g).where(and(eq(g.empresaId, s.empresaId), gte(g.fecha, fechaInicioMes))),
    db.select({ mes: sql<string>`to_char(${v.salidaProgramada} at time zone 'America/Mexico_City', 'YYYY-MM')`, total: sql<number>`sum(${v.tarifa})::float` })
      .from(v).where(and(eq(v.empresaId, s.empresaId), inArray(v.estado, [...activos]), gte(v.salidaProgramada, inicio6))).groupBy(sql`1`),
    db.select({ mes: sql<string>`to_char(${g.fecha}, 'YYYY-MM')`, total: sql<number>`sum(${g.monto})::float` })
      .from(g).where(and(eq(g.empresaId, s.empresaId), gte(g.fecha, `${claves[0]}-01`))).groupBy(sql`1`),
    db.execute<{ nombre: string; valor: number }>(sql`
      select c.razon_social as nombre, (sum(v.tarifa) - coalesce(sum(gs.total), 0))::float as valor
      from ${v} v join ${clientes} c on c.id = v.cliente_id
      left join (select viaje_id, sum(monto) total from ${g} group by viaje_id) gs on gs.viaje_id = v.id
      where v.empresa_id = ${s.empresaId} and v.estado <> 'cancelado'
      group by c.razon_social order by valor desc limit 6`),
    db.execute<{ nombre: string; valor: number }>(sql`
      select u.numero_economico as nombre, (sum(v.tarifa) - coalesce(sum(gs.total), 0))::float as valor
      from ${v} v join ${unidades} u on u.id = v.unidad_id
      left join (select viaje_id, sum(monto) total from ${g} group by viaje_id) gs on gs.viaje_id = v.id
      where v.empresa_id = ${s.empresaId} and v.estado <> 'cancelado'
      group by u.numero_economico order by valor desc limit 6`),
    db.select({ id: v.id, folio: v.folio, origen: v.origen, destino: v.destino, salida: v.salidaProgramada, estado: v.estado, cliente: clientes.razonSocial })
      .from(v).innerJoin(clientes, eq(clientes.id, v.clienteId))
      .where(and(eq(v.empresaId, s.empresaId), inArray(v.estado, ["programado", "en_transito", "retrasado"])))
      .orderBy(sql`case ${v.estado} when 'retrasado' then 0 when 'en_transito' then 1 else 2 end`, v.salidaProgramada).limit(6),
  ]);

  const serie = claves.map((clave) => ({
    mes: MESES[Number(clave.slice(5, 7)) - 1],
    ingresos: porMes.find((r) => r.mes === clave)?.total ?? 0,
    gastos: gastosPorMes.find((r) => r.mes === clave)?.total ?? 0,
  }));
  const utilidad = mes.ingresos - gm.total;
  const fechaLarga = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "America/Mexico_City" }).format(new Date());

  return (
    <>
      <Encabezado seccion="En tiempo real" titulo="Dashboard ejecutivo" descripcion={fechaLarga.charAt(0).toUpperCase() + fechaLarga.slice(1)} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5">
        <Kpi titulo="Viajes programados" valor={String(ops.programados)} icono={CalendarClock} tono="sky" />
        <Kpi titulo="En tránsito" valor={String(ops.transito)} icono={Truck} tono="orange" />
        <Kpi titulo="Entregados (mes)" valor={String(mes.entregados)} icono={PackageCheck} tono="emerald" />
        <Kpi titulo="Retrasados" valor={String(ops.retrasados)} icono={Timer} tono="rose" />
        <Kpi titulo="Ingresos del mes" valor={mxn(mes.ingresos)} detalle="viajes en curso y entregados" icono={Wallet} tono="sky" />
        <Kpi titulo="Gastos del mes" valor={mxn(gm.total)} icono={Receipt} tono="amber" />
        <Kpi titulo="Utilidad del mes" valor={mxn(utilidad)} detalle={mes.ingresos ? `${Math.round((utilidad / mes.ingresos) * 100)}% de margen` : undefined} icono={TrendingUp} tono="emerald" />
        <Kpi titulo="Km recorridos (mes)" valor={`${num(mes.km)} km`} icono={Gauge} tono="violet" />
        <Kpi titulo="Diésel (mes)" valor={`${num(gm.litros)} L`} detalle={gm.litros ? `${mxn(gm.diesel / gm.litros)} por litro` : undefined} icono={Fuel} tono="orange" />
        <Kpi titulo="Rendimiento" valor={gm.litros ? `${num(mes.km / gm.litros, 2)} km/L` : "—"} detalle="km del mes entre litros" icono={Route} tono="sky" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Tarjeta className="p-5 lg:col-span-3">
          <h2 className="font-semibold text-white">Ingresos y gastos</h2>
          <p className="mb-4 text-xs text-slate-400">Últimos 6 meses, MXN sin IVA</p>
          <IngresosGastos datos={serie} />
        </Tarjeta>
        <Tarjeta className="lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
            <h2 className="font-semibold text-white">Viajes que requieren atención</h2>
            <Link href="/viajes" className="flex items-center gap-1 text-xs text-slate-400 hover:text-white">Ver todos <ArrowRight className="h-3 w-3" /></Link>
          </div>
          <ul className="divide-y divide-slate-800/70">
            {proximos.length === 0 && <li className="px-5 py-10 text-center text-sm text-slate-500">No hay viajes activos.</li>}
            {proximos.map((p) => (
              <li key={p.id}>
                <Link href={`/viajes/${p.id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-800/40">
                  <div className="min-w-0">
                    <p className="truncate text-sm text-white">{p.folio} · {p.origen} → {p.destino}</p>
                    <p className="truncate text-xs text-slate-500">{p.cliente} · {fechaHora(p.salida)}</p>
                  </div>
                  <Etiqueta clase={ESTADO_VIAJE[p.estado].clase}>{ESTADO_VIAJE[p.estado].label}</Etiqueta>
                </Link>
              </li>
            ))}
          </ul>
        </Tarjeta>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Tarjeta className="p-5">
          <h2 className="font-semibold text-white">Clientes más rentables</h2>
          <p className="mb-4 text-xs text-slate-400">Top 6 por utilidad acumulada (tarifa menos gastos)</p>
          <Ranking datos={[...porCliente]} />
        </Tarjeta>
        <Tarjeta className="p-5">
          <h2 className="font-semibold text-white">Unidades más rentables</h2>
          <p className="mb-4 text-xs text-slate-400">Top 6 por utilidad acumulada (tarifa menos gastos)</p>
          <Ranking datos={[...porUnidad]} />
        </Tarjeta>
      </div>
    </>
  );
}
