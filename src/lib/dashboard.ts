import "server-only";
import { and, eq, gte, inArray, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { hoyISO } from "./fechas";

const { viajes: v, gastos: g, clientes, unidades } = schema;

export async function datosDashboard(s: { empresaId: string }, diagnostico = false) {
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

  const consultas = {
    ops: () =>
      db.select({
      programados: sql<number>`count(*) filter (where ${v.estado} = 'programado')::int`,
      transito: sql<number>`count(*) filter (where ${v.estado} = 'en_transito')::int`,
      retrasados: sql<number>`count(*) filter (where ${v.estado} = 'retrasado')::int`,
    }).from(v).where(eq(v.empresaId, s.empresaId)),
    mes: () =>
      db.select({
      entregados: sql<number>`count(*) filter (where ${v.estado} = 'entregado')::int`,
      ingresos: sql<number>`coalesce(sum(${v.tarifa}), 0)::float`,
      km: sql<number>`coalesce(sum(${v.distanciaKm}), 0)::int`,
    }).from(v).where(and(eq(v.empresaId, s.empresaId), inArray(v.estado, [...activos]), gte(v.salidaProgramada, inicioMes))),
    gm: () =>
      db.select({
      total: sql<number>`coalesce(sum(${g.monto}), 0)::float`,
      litros: sql<number>`coalesce(sum(${g.litros}), 0)::float`,
      diesel: sql<number>`coalesce(sum(${g.monto}) filter (where ${g.tipo} = 'diesel'), 0)::float`,
    }).from(g).where(and(eq(g.empresaId, s.empresaId), gte(g.fecha, fechaInicioMes))),
    porMes: () =>
      db.select({ mes: sql<string>`to_char(${v.salidaProgramada} at time zone 'America/Mexico_City', 'YYYY-MM')`, total: sql<number>`sum(${v.tarifa})::float` })
      .from(v).where(and(eq(v.empresaId, s.empresaId), inArray(v.estado, [...activos]), gte(v.salidaProgramada, inicio6))).groupBy(sql`1`),
    gastosPorMes: () =>
      db.select({ mes: sql<string>`to_char(${g.fecha}, 'YYYY-MM')`, total: sql<number>`sum(${g.monto})::float` })
      .from(g).where(and(eq(g.empresaId, s.empresaId), gte(g.fecha, `${claves[0]}-01`))).groupBy(sql`1`),
    porCliente: () =>
      db.execute<{ nombre: string; valor: number }>(sql`
      select c.razon_social as nombre, (sum(v.tarifa) - coalesce(sum(gs.total), 0))::float as valor
      from ${v} v join ${clientes} c on c.id = v.cliente_id
      left join (select viaje_id, sum(monto) total from ${g} group by viaje_id) gs on gs.viaje_id = v.id
      where v.empresa_id = ${s.empresaId} and v.estado <> 'cancelado'
      group by c.razon_social order by valor desc limit 6`).then((r) => r.rows),
    porUnidad: () =>
      db.execute<{ nombre: string; valor: number }>(sql`
      select u.numero_economico as nombre, (sum(v.tarifa) - coalesce(sum(gs.total), 0))::float as valor
      from ${v} v join ${unidades} u on u.id = v.unidad_id
      left join (select viaje_id, sum(monto) total from ${g} group by viaje_id) gs on gs.viaje_id = v.id
      where v.empresa_id = ${s.empresaId} and v.estado <> 'cancelado'
      group by u.numero_economico order by valor desc limit 6`).then((r) => r.rows),
    proximos: () =>
      db.select({ id: v.id, folio: v.folio, origen: v.origen, destino: v.destino, salida: v.salidaProgramada, estado: v.estado, cliente: clientes.razonSocial })
      .from(v).innerJoin(clientes, eq(clientes.id, v.clienteId))
      .where(and(eq(v.empresaId, s.empresaId), inArray(v.estado, ["programado", "en_transito", "retrasado"])))
      .orderBy(sql`case ${v.estado} when 'retrasado' then 0 when 'en_transito' then 1 else 2 end`, v.salidaProgramada).limit(6),
  };
  if (diagnostico) {
    const tiempos: Record<string, string> = {};
    for (const [nombre, f] of Object.entries(consultas)) {
      const t = Date.now();
      try {
        await Promise.race([f(), new Promise((_, rej) => setTimeout(() => rej(new Error("tiempo agotado")), 8000))]);
        tiempos[nombre] = `${Date.now() - t} ms`;
      } catch (e) {
        tiempos[nombre] = `ERROR: ${String(((e as { cause?: unknown }).cause ?? e) instanceof Error ? (((e as { cause?: Error }).cause ?? e) as Error).message : e).slice(0, 150)}`;
      }
    }
    return { tiempos } as never;
  }
  const [[ops], [mes], [gm], porMes, gastosPorMes, porCliente, porUnidad, proximos] = await Promise.all([
    consultas.ops(), consultas.mes(), consultas.gm(), consultas.porMes(), consultas.gastosPorMes(), consultas.porCliente(), consultas.porUnidad(), consultas.proximos(),
  ]);
  return { claves, ops, mes, gm, porMes, gastosPorMes, porCliente, porUnidad, proximos };
}
