import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import { FileText, FilePen, Send, CheckCircle2, Plus } from "lucide-react";
import { db, schema } from "@/db";
import { requerirSesion } from "@/lib/session";
import { PERMISOS } from "@/lib/permisos";
import { ESQUEMA, ESTADO_COTIZACION, fecha, mxn } from "@/lib/formato";
import { Encabezado, Tarjeta, Kpi, BotonLink, Etiqueta, Vacio } from "@/components/ui";
import { Tabla } from "@/components/Tabla";
import { Busqueda } from "@/components/Busqueda";

export const metadata = { title: "Cotizaciones" };
const { cotizaciones: c, clientes } = schema;

export default async function Pagina({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const s = await requerirSesion(PERMISOS.cotizaciones);
  const { q } = await searchParams;
  const filas = await db.select({
    id: c.id, folio: c.folio, cliente: clientes.razonSocial, origen: c.origen, destino: c.destino, esquema: c.esquema,
    tarifa: c.tarifa, costo: c.costoEstimado, vigencia: c.vigencia, estado: c.estado,
  }).from(c).innerJoin(clientes, eq(clientes.id, c.clienteId))
    .where(and(eq(c.empresaId, s.empresaId), q ? or(ilike(c.folio, `%${q}%`), ilike(clientes.razonSocial, `%${q}%`), ilike(c.origen, `%${q}%`), ilike(c.destino, `%${q}%`)) : undefined))
    .orderBy(desc(c.creadoEn));
  const [k] = await db.select({
    total: sql<number>`count(*)::int`,
    borrador: sql<number>`count(*) filter (where ${c.estado} = 'borrador')::int`,
    enviada: sql<number>`count(*) filter (where ${c.estado} = 'enviada')::int`,
    aceptada: sql<number>`count(*) filter (where ${c.estado} = 'aceptada')::int`,
    monto: sql<number>`coalesce(sum(${c.tarifa}) filter (where ${c.estado} = 'enviada'), 0)::float`,
  }).from(c).where(eq(c.empresaId, s.empresaId));

  return (
    <>
      <Encabezado seccion="Comercial" titulo="Cotizaciones" descripcion="Cotiza por viaje, kilómetro, tonelada o unidad y conviértelas en viajes."
        acciones={<BotonLink href="/cotizaciones/nuevo"><Plus className="h-4 w-4" /> Nueva cotización</BotonLink>} />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi titulo="Cotizaciones" valor={String(k.total)} detalle="en total" icono={FileText} tono="orange" />
        <Kpi titulo="Borradores" valor={String(k.borrador)} icono={FilePen} tono="violet" />
        <Kpi titulo="Enviadas" valor={String(k.enviada)} detalle={`${mxn(k.monto)} esperando respuesta`} icono={Send} tono="sky" />
        <Kpi titulo="Aceptadas" valor={String(k.aceptada)} icono={CheckCircle2} tono="emerald" />
      </div>
      <Tarjeta>
        <Busqueda q={q} placeholder="Buscar por folio, cliente o ruta…" />
        <Tabla
          filas={filas}
          href={(f) => `/cotizaciones/${f.id}`}
          columnas={[
            { label: "Folio", celda: (f) => f.folio },
            { label: "Cliente", celda: (f) => f.cliente },
            { label: "Ruta", celda: (f) => <span className="text-slate-300">{f.origen} → {f.destino}</span> },
            { label: "Esquema", celda: (f) => <Etiqueta>{ESQUEMA[f.esquema]}</Etiqueta> },
            { label: "Tarifa", celda: (f) => mxn(f.tarifa), alinear: "derecha" },
            { label: "Margen", celda: (f) => (f.costo != null && f.tarifa ? `${Math.round(((f.tarifa - f.costo) / f.tarifa) * 100)}%` : "—"), alinear: "derecha" },
            { label: "Vigencia", celda: (f) => fecha(f.vigencia) },
            { label: "Estado", celda: (f) => <Etiqueta clase={ESTADO_COTIZACION[f.estado].clase}>{ESTADO_COTIZACION[f.estado].label}</Etiqueta> },
          ]}
          vacio={<Vacio texto={q ? "No hay resultados para esa búsqueda." : "Aún no hay cotizaciones."} />}
        />
      </Tarjeta>
    </>
  );
}
