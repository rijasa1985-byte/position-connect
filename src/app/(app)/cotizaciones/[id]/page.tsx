import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Pencil, Truck, MapPin, Package, Layers, Route, Weight, Calendar, ArrowRight } from "lucide-react";
import { db, schema } from "@/db";
import { requerirSesion } from "@/lib/session";
import { PERMISOS, puede } from "@/lib/permisos";
import { ESQUEMA, ESTADO_COTIZACION, fecha, mxn, num } from "@/lib/formato";
import { Encabezado, Tarjeta, BotonLink, Etiqueta } from "@/components/ui";
import { BotonEliminar } from "@/components/BotonEliminar";
import { convertirEnViaje, eliminarCotizacion } from "../../acciones-viajes";

export const metadata = { title: "Cotización" };

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requerirSesion(PERMISOS.cotizaciones);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const c = await db.query.cotizaciones.findFirst({ where: and(eq(schema.cotizaciones.id, id), eq(schema.cotizaciones.empresaId, s.empresaId)) });
  if (!c) notFound();
  const cliente = await db.query.clientes.findFirst({ where: eq(schema.clientes.id, c.clienteId) });
  const viaje = await db.query.viajes.findFirst({ where: and(eq(schema.viajes.cotizacionId, c.id), eq(schema.viajes.empresaId, s.empresaId)) });
  const utilidad = c.costoEstimado != null ? c.tarifa - c.costoEstimado : null;
  const margen = utilidad != null && c.tarifa ? Math.round((utilidad / c.tarifa) * 1000) / 10 : null;
  const est = ESTADO_COTIZACION[c.estado];
  const filas: [typeof Route, string, string][] = [
    [MapPin, "Ruta", `${c.origen} → ${c.destino}`],
    [Package, "Tipo de carga", c.tipoCarga ?? "—"],
    [Layers, "Esquema", ESQUEMA[c.esquema]],
    [Route, "Distancia", c.distanciaKm ? `${num(c.distanciaKm)} km` : "—"],
    [Weight, "Peso", c.pesoTon ? `${num(c.pesoTon, 2)} ton` : "—"],
    [Calendar, "Vigencia", fecha(c.vigencia)],
  ];
  return (
    <>
      <Encabezado seccion="Cotizaciones" titulo={c.folio} descripcion={cliente?.razonSocial}
        acciones={<>
          <BotonLink href={`/cotizaciones/${c.id}/editar`} variante="secundario"><Pencil className="h-4 w-4" /> Editar</BotonLink>
          {viaje ? (
            <BotonLink href={`/viajes/${viaje.id}`}><Truck className="h-4 w-4" /> Ver viaje {viaje.folio}</BotonLink>
          ) : puede(s.rol, "despacho") && c.estado !== "rechazada" ? (
            <form action={convertirEnViaje.bind(null, c.id)}>
              <button className="inline-flex items-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:brightness-110"><Truck className="h-4 w-4" /> Convertir en viaje</button>
            </form>
          ) : null}
        </>} />
      <div className="grid gap-6 lg:grid-cols-3">
        <Tarjeta className="p-6 lg:col-span-2">
          <div className="mb-5 flex items-center gap-2"><Etiqueta clase={est.clase}>{est.label}</Etiqueta><span className="text-xs text-slate-500">Creada el {fecha(c.creadoEn)}</span></div>
          <dl className="divide-y divide-slate-800">
            {filas.map(([Icono, k, v]) => (
              <div key={k} className="flex items-center justify-between gap-4 py-3 text-sm">
                <dt className="flex items-center gap-2 text-slate-400"><Icono className="h-4 w-4" /> {k}</dt>
                <dd className="text-right font-medium text-white">{v}</dd>
              </div>
            ))}
          </dl>
          {c.notas && <p className="mt-5 rounded-lg bg-slate-800/50 p-3 text-sm text-slate-300">{c.notas}</p>}
        </Tarjeta>
        <div className="space-y-4">
          <Tarjeta className="p-5"><p className="text-xs uppercase tracking-wide text-slate-400">Tarifa</p><p className="mt-1 text-2xl font-bold text-white">{mxn(c.tarifa)}</p></Tarjeta>
          <Tarjeta className="p-5"><p className="text-xs uppercase tracking-wide text-slate-400">Costo estimado</p><p className="mt-1 text-2xl font-bold text-white">{c.costoEstimado != null ? mxn(c.costoEstimado) : "—"}</p></Tarjeta>
          <Tarjeta className="p-5"><p className="text-xs uppercase tracking-wide text-slate-400">Utilidad y margen</p>
            <p className={`mt-1 text-2xl font-bold ${utilidad != null && utilidad < 0 ? "text-rose-400" : "text-emerald-400"}`}>{utilidad != null ? mxn(utilidad) : "—"}</p>
            {margen != null && <p className="text-sm text-slate-400">{margen}% de margen</p>}
          </Tarjeta>
          {!viaje && <div className="flex justify-end"><BotonEliminar accion={eliminarCotizacion.bind(null, c.id)} /></div>}
          {cliente && <Link href={`/clientes/${cliente.id}`} className="flex items-center gap-1 text-sm text-slate-400 hover:text-white">Ver cliente <ArrowRight className="h-3 w-3" /></Link>}
        </div>
      </div>
    </>
  );
}
