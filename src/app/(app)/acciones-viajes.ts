"use server";

import { and, eq, sql, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { requerirSesion, type Sesion } from "@/lib/session";
import { PERMISOS } from "@/lib/permisos";
import { leerCampos, type EstadoFormulario } from "@/lib/formulario";
import { viajeVisible } from "@/lib/viajes";
import { CAMPOS_COTIZACION, CAMPOS_VIAJE, CAMPOS_GASTO } from "@/lib/campos";

const { viajes, cotizaciones, gastos, eventosViaje, clientes, unidades, remolques, operadores } = schema;

async function siguienteFolio(tabla: typeof viajes | typeof cotizaciones, prefijo: string, empresaId: string) {
  const [r] = await db
    .select({ n: sql<number>`coalesce(max(nullif(regexp_replace(${tabla.folio}, '\\D', '', 'g'), '')::int), 1000)` })
    .from(tabla).where(eq(tabla.empresaId, empresaId));
  return `${prefijo}-${Number(r.n) + 1}`;
}

/** Comprueba que los ids referenciados pertenecen a la empresa de la sesión. */
async function validarReferencias(s: Sesion, d: Record<string, unknown>) {
  const checks: [unknown, typeof clientes | typeof unidades | typeof remolques | typeof operadores, string][] = [
    [d.clienteId, clientes, "clienteId"], [d.unidadId, unidades, "unidadId"], [d.remolqueId, remolques, "remolqueId"], [d.operadorId, operadores, "operadorId"],
  ];
  const errores: Record<string, string> = {};
  for (const [v, t, campo] of checks) {
    if (!v) continue;
    const [r] = await db.select({ id: t.id }).from(t).where(and(eq(t.id, String(v)), eq(t.empresaId, s.empresaId)));
    if (!r) errores[campo] = "Selección no válida";
  }
  return Object.keys(errores).length ? errores : null;
}

export async function guardarCotizacion(id: string | null, _p: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const s = await requerirSesion(PERMISOS.cotizaciones);
  const { datos, errores } = leerCampos(CAMPOS_COTIZACION, fd);
  if (errores) return { errores };
  const ref = await validarReferencias(s, datos);
  if (ref) return { errores: ref };
  let destino = id;
  if (id) {
    await db.update(cotizaciones).set(datos).where(and(eq(cotizaciones.id, id), eq(cotizaciones.empresaId, s.empresaId)));
  } else {
    const folio = await siguienteFolio(cotizaciones, "COT", s.empresaId);
    const [n] = await db.insert(cotizaciones).values({ ...(datos as typeof cotizaciones.$inferInsert), folio, empresaId: s.empresaId }).returning({ id: cotizaciones.id });
    destino = n.id;
  }
  revalidatePath("/cotizaciones");
  redirect(`/cotizaciones/${destino}`);
}

export async function eliminarCotizacion(id: string) {
  const s = await requerirSesion(PERMISOS.cotizaciones);
  await db.delete(cotizaciones).where(and(eq(cotizaciones.id, id), eq(cotizaciones.empresaId, s.empresaId)));
  revalidatePath("/cotizaciones");
  redirect("/cotizaciones");
}

export async function convertirEnViaje(cotizacionId: string) {
  const s = await requerirSesion(PERMISOS.despacho);
  const c = await db.query.cotizaciones.findFirst({ where: and(eq(cotizaciones.id, cotizacionId), eq(cotizaciones.empresaId, s.empresaId)) });
  if (!c) redirect("/cotizaciones");
  const existente = await db.query.viajes.findFirst({ where: and(eq(viajes.cotizacionId, c.id), eq(viajes.empresaId, s.empresaId)) });
  if (existente) redirect(`/viajes/${existente.id}`);
  const folio = await siguienteFolio(viajes, "V", s.empresaId);
  const [v] = await db.insert(viajes).values({
    empresaId: s.empresaId, folio, clienteId: c.clienteId, cotizacionId: c.id, origen: c.origen, destino: c.destino,
    tipoCarga: c.tipoCarga, pesoTon: c.pesoTon, distanciaKm: c.distanciaKm, tarifa: c.tarifa, estado: "programado",
  }).returning({ id: viajes.id });
  await db.insert(eventosViaje).values({ empresaId: s.empresaId, viajeId: v.id, estado: "programado", nota: `Creado desde la cotización ${c.folio}`, usuarioId: s.usuarioId });
  await db.update(cotizaciones).set({ estado: "aceptada" }).where(eq(cotizaciones.id, c.id));
  revalidatePath("/cotizaciones");
  revalidatePath("/viajes");
  redirect(`/viajes/${v.id}/editar`);
}

export async function guardarViaje(id: string | null, _p: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const s = await requerirSesion(PERMISOS.despacho);
  const { datos, errores } = leerCampos(CAMPOS_VIAJE, fd);
  if (errores) return { errores };
  const ref = await validarReferencias(s, datos);
  if (ref) return { errores: ref };
  if (datos.llegadaEstimada && datos.salidaProgramada && (datos.llegadaEstimada as Date) < (datos.salidaProgramada as Date)) {
    return { errores: { llegadaEstimada: "La llegada debe ser después de la salida" } };
  }
  let destino = id;
  if (id) {
    await db.update(viajes).set(datos).where(and(eq(viajes.id, id), eq(viajes.empresaId, s.empresaId)));
  } else {
    const folio = await siguienteFolio(viajes, "V", s.empresaId);
    const [v] = await db.insert(viajes).values({ ...(datos as typeof viajes.$inferInsert), folio, empresaId: s.empresaId }).returning({ id: viajes.id });
    await db.insert(eventosViaje).values({ empresaId: s.empresaId, viajeId: v.id, estado: "programado", nota: "Viaje programado", usuarioId: s.usuarioId });
    destino = v.id;
  }
  revalidatePath("/viajes");
  revalidatePath("/");
  redirect(`/viajes/${destino}`);
}

const ESTADOS = ["programado", "en_transito", "entregado", "retrasado", "cancelado"] as const;

export async function cambiarEstado(id: string, _p: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const s = await requerirSesion(PERMISOS.viajes);
  const v = await viajeVisible(s, id);
  if (!v) return { error: "Viaje no encontrado." };
  const estado = String(fd.get("estado")) as (typeof ESTADOS)[number];
  const nota = String(fd.get("nota") ?? "").trim() || null;
  if (!ESTADOS.includes(estado)) return { error: "Estado no válido." };
  if (s.rol === "operador" && estado === "cancelado") return { error: "Solo Despacho puede cancelar un viaje." };
  if (estado === v.estado && !nota) return { error: "El viaje ya está en ese estado. Agrega una nota si quieres registrar algo." };
  await db.update(viajes).set({ estado }).where(eq(viajes.id, v.id));
  await db.insert(eventosViaje).values({ empresaId: s.empresaId, viajeId: v.id, estado, nota, usuarioId: s.usuarioId });
  // Estatus de recursos asignados
  const recurso = estado === "en_transito" || estado === "retrasado" ? "en_viaje" : estado === "entregado" || estado === "cancelado" ? "disponible" : null;
  if (recurso) {
    if (v.unidadId) await db.update(unidades).set({ estatus: recurso }).where(and(eq(unidades.id, v.unidadId), inArray(unidades.estatus, ["disponible", "en_viaje"])));
    if (v.remolqueId) await db.update(remolques).set({ estatus: recurso }).where(and(eq(remolques.id, v.remolqueId), inArray(remolques.estatus, ["disponible", "en_viaje"])));
    if (v.operadorId) await db.update(operadores).set({ estatus: recurso }).where(and(eq(operadores.id, v.operadorId), inArray(operadores.estatus, ["disponible", "en_viaje"])));
  }
  revalidatePath(`/viajes/${v.id}`);
  revalidatePath("/viajes");
  revalidatePath("/");
  return { ok: true };
}

export async function eliminarViaje(id: string) {
  const s = await requerirSesion(PERMISOS.despacho);
  await db.delete(viajes).where(and(eq(viajes.id, id), eq(viajes.empresaId, s.empresaId)));
  revalidatePath("/viajes");
  redirect("/viajes");
}

export async function agregarGasto(viajeId: string, _p: EstadoFormulario, fd: FormData): Promise<EstadoFormulario> {
  const s = await requerirSesion(PERMISOS.gastos);
  const v = await viajeVisible(s, viajeId);
  if (!v) return { error: "Viaje no encontrado." };
  const { datos, errores } = leerCampos(CAMPOS_GASTO, fd);
  if (errores) return { errores };
  if ((datos.monto as number) <= 0) return { errores: { monto: "Debe ser mayor a cero" } };
  if (datos.tipo !== "diesel") datos.litros = null;
  await db.insert(gastos).values({ ...(datos as typeof gastos.$inferInsert), viajeId: v.id, empresaId: s.empresaId, usuarioId: s.usuarioId });
  revalidatePath(`/viajes/${v.id}`);
  revalidatePath("/gastos");
  revalidatePath("/");
  return { ok: true };
}

export async function eliminarGasto(gastoId: string, viajeId: string) {
  const s = await requerirSesion(["admin", "despacho", "finanzas"]);
  await db.delete(gastos).where(and(eq(gastos.id, gastoId), eq(gastos.empresaId, s.empresaId)));
  revalidatePath(`/viajes/${viajeId}`);
  revalidatePath("/gastos");
}

