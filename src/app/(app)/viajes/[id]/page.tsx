import { and, asc, desc, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Pencil, Truck, Container, IdCard, Building2, Clock, Trash2 } from "lucide-react";
import { db, schema } from "@/db";
import { requerirSesion } from "@/lib/session";
import { PERMISOS, puede } from "@/lib/permisos";
import { viajeVisible } from "@/lib/viajes";
import { CAMPOS_GASTO } from "@/lib/campos";
import { hoyISO } from "@/lib/fechas";
import { ESTADO_VIAJE, TIPO_GASTO, fecha, fechaHora, mxn, num } from "@/lib/formato";
import { Encabezado, Tarjeta, BotonLink, Etiqueta } from "@/components/ui";
import { BotonEliminar } from "@/components/BotonEliminar";
import { FormEstado, FormGasto } from "@/components/FormsViaje";
import { agregarGasto, cambiarEstado, eliminarGasto, eliminarViaje } from "../../acciones-viajes";

export const metadata = { title: "Viaje" };
const { gastos, eventosViaje, usuarios } = schema;

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requerirSesion(PERMISOS.viajes);
  const v = await viajeVisible(s, id);
  if (!v) notFound();
  const [cliente, unidad, remolque, operador, listaGastos, eventos] = await Promise.all([
    db.query.clientes.findFirst({ where: eq(schema.clientes.id, v.clienteId) }),
    v.unidadId ? db.query.unidades.findFirst({ where: eq(schema.unidades.id, v.unidadId) }) : null,
    v.remolqueId ? db.query.remolques.findFirst({ where: eq(schema.remolques.id, v.remolqueId) }) : null,
    v.operadorId ? db.query.operadores.findFirst({ where: eq(schema.operadores.id, v.operadorId) }) : null,
    db.select().from(gastos).where(and(eq(gastos.viajeId, v.id), eq(gastos.empresaId, s.empresaId))).orderBy(desc(gastos.fecha), desc(gastos.creadoEn)),
    db.select({ id: eventosViaje.id, estado: eventosViaje.estado, nota: eventosViaje.nota, en: eventosViaje.creadoEn, quien: usuarios.nombre })
      .from(eventosViaje).leftJoin(usuarios, eq(usuarios.id, eventosViaje.usuarioId))
      .where(and(eq(eventosViaje.viajeId, v.id), eq(eventosViaje.empresaId, s.empresaId))).orderBy(asc(eventosViaje.creadoEn)),
  ]);
  const totalGastos = listaGastos.reduce((a, g) => a + g.monto, 0);
  const litros = listaGastos.reduce((a, g) => a + (g.litros ?? 0), 0);
  const utilidad = v.tarifa - totalGastos;
  const finanzas = s.rol !== "operador";
  const despacho = puede(s.rol, "despacho");
  const est = ESTADO_VIAJE[v.estado];
  const estados = Object.entries(ESTADO_VIAJE).filter(([k]) => s.rol !== "operador" || k !== "cancelado").map(([value, e]) => ({ value, label: e.label }));

  const recurso = (Icono: typeof Truck, titulo: string, valor: string | undefined, href?: string, detalle?: string | null) => (
    <div className="flex items-center gap-3 rounded-lg border border-slate-800 p-3">
      <span className="rounded-lg bg-slate-800 p-2 text-slate-300"><Icono className="h-4 w-4" /></span>
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{titulo}</p>
        {valor ? (href && despacho ? <Link href={href} className="truncate text-sm font-medium text-white hover:text-[var(--accent)]">{valor}</Link> : <p className="truncate text-sm font-medium text-white">{valor}</p>)
          : <p className="text-sm text-amber-400">Sin asignar</p>}
        {detalle && <p className="truncate text-xs text-slate-500">{detalle}</p>}
      </div>
    </div>
  );

  return (
    <>
      <Encabezado seccion="Control de viajes" titulo={`Viaje ${v.folio}`} descripcion={`${v.origen} → ${v.destino}`}
        acciones={despacho && <BotonLink href={`/viajes/${v.id}/editar`} variante="secundario"><Pencil className="h-4 w-4" /> Editar y asignar</BotonLink>} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Tarjeta className="p-6">
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <Etiqueta clase={est.clase}>{est.label}</Etiqueta>
              <span className="flex items-center gap-1 text-xs text-slate-400"><Clock className="h-3 w-3" /> Salida {fechaHora(v.salidaProgramada)} · Llegada estimada {fechaHora(v.llegadaEstimada)}</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {recurso(Building2, "Cliente", cliente?.razonSocial, `/clientes/${cliente?.id}`, cliente?.ciudad)}
              {recurso(IdCard, "Operador", operador?.nombre, `/operadores/${operador?.id}`, operador?.telefono)}
              {recurso(Truck, "Unidad", unidad ? `${unidad.numeroEconomico}${unidad.marca ? " · " + unidad.marca : ""}` : undefined, `/flotilla/${unidad?.id}`, unidad?.placas)}
              {recurso(Container, "Remolque", remolque ? `${remolque.numero}${remolque.tipo ? " · " + remolque.tipo : ""}` : undefined, `/remolques/${remolque?.id}`, remolque?.placas)}
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-800 pt-5 text-sm sm:grid-cols-4">
              <div><dt className="text-xs text-slate-500">Carga</dt><dd className="text-white">{v.tipoCarga ?? "—"}</dd></div>
              <div><dt className="text-xs text-slate-500">Peso</dt><dd className="text-white">{v.pesoTon ? `${num(v.pesoTon, 2)} ton` : "—"}</dd></div>
              <div><dt className="text-xs text-slate-500">Distancia</dt><dd className="text-white">{v.distanciaKm ? `${num(v.distanciaKm)} km` : "—"}</dd></div>
              <div><dt className="text-xs text-slate-500">Diésel cargado</dt><dd className="text-white">{litros ? `${num(litros)} L` : "—"}</dd></div>
            </dl>
            {v.notas && <p className="mt-5 rounded-lg bg-slate-800/50 p-3 text-sm text-slate-300">{v.notas}</p>}
          </Tarjeta>

          <Tarjeta>
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
              <h2 className="font-semibold text-white">Gastos del viaje</h2>
              <span className="text-sm text-slate-400">{listaGastos.length} registros · {mxn(totalGastos)}</span>
            </div>
            {listaGastos.length > 0 && (
              <ul className="divide-y divide-slate-800/70">
                {listaGastos.map((g) => (
                  <li key={g.id} className="flex items-center justify-between gap-3 px-6 py-3 text-sm">
                    <div className="min-w-0">
                      <p className="text-white">{TIPO_GASTO[g.tipo]}{g.litros ? ` · ${num(g.litros)} L` : ""}</p>
                      <p className="truncate text-xs text-slate-500">{fecha(g.fecha)}{g.descripcion ? ` · ${g.descripcion}` : ""}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="tabular-nums text-white">{mxn(g.monto)}</span>
                      {finanzas && (
                        <form action={eliminarGasto.bind(null, g.id, v.id)}>
                          <button title="Eliminar gasto" className="rounded p-1 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400"><Trash2 className="h-4 w-4" /></button>
                        </form>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <div className="border-t border-slate-800 p-6">
              <FormGasto accion={agregarGasto.bind(null, v.id)} campos={CAMPOS_GASTO} hoy={hoyISO()} />
            </div>
          </Tarjeta>
        </div>

        <div className="space-y-6">
          {finanzas && (
            <Tarjeta className="p-5">
              <p className="text-xs uppercase tracking-wide text-slate-400">Rentabilidad</p>
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between"><dt className="text-slate-400">Tarifa</dt><dd className="tabular-nums text-white">{mxn(v.tarifa)}</dd></div>
                <div className="flex justify-between"><dt className="text-slate-400">Gastos</dt><dd className="tabular-nums text-white">− {mxn(totalGastos)}</dd></div>
                <div className="flex justify-between border-t border-slate-800 pt-2 font-semibold"><dt className="text-white">Utilidad</dt>
                  <dd className={`tabular-nums ${utilidad < 0 ? "text-rose-400" : "text-emerald-400"}`}>{mxn(utilidad)}</dd></div>
                {v.tarifa > 0 && <p className="text-right text-xs text-slate-500">{Math.round((utilidad / v.tarifa) * 100)}% de margen</p>}
              </dl>
            </Tarjeta>
          )}
          <Tarjeta className="p-5">
            <p className="mb-3 text-xs uppercase tracking-wide text-slate-400">Cambiar estado</p>
            <FormEstado accion={cambiarEstado.bind(null, v.id)} actual={v.estado} opciones={estados} />
          </Tarjeta>
          <Tarjeta className="p-5">
            <p className="mb-4 text-xs uppercase tracking-wide text-slate-400">Historial</p>
            <ol className="relative space-y-4 border-l border-slate-800 pl-5">
              {eventos.map((e) => (
                <li key={e.id} className="relative">
                  <span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full bg-[var(--accent)] ring-4 ring-slate-950" />
                  <p className="text-sm text-white">{ESTADO_VIAJE[e.estado].label}</p>
                  {e.nota && <p className="text-xs text-slate-400">{e.nota}</p>}
                  <p className="text-xs text-slate-500">{fechaHora(e.en)}{e.quien ? ` · ${e.quien}` : ""}</p>
                </li>
              ))}
            </ol>
          </Tarjeta>
          {despacho && <div className="flex justify-end"><BotonEliminar accion={eliminarViaje.bind(null, v.id)} texto="Eliminar viaje" /></div>}
        </div>
      </div>
    </>
  );
}
