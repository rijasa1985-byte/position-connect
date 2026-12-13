import { and, eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db, schema } from "@/db";
import { requerirSesion } from "@/lib/session";
import { PERMISOS } from "@/lib/permisos";
import { FormCotizacion } from "../../FormCotizacion";

export const metadata = { title: "Editar cotización" };

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requerirSesion(PERMISOS.cotizaciones);
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const c = await db.query.cotizaciones.findFirst({ where: and(eq(schema.cotizaciones.id, id), eq(schema.cotizaciones.empresaId, s.empresaId)) });
  if (!c) notFound();
  return <FormCotizacion id={c.id} folio={c.folio} valores={c} />;
}
