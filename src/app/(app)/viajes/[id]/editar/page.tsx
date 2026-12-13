import { notFound } from "next/navigation";
import { requerirSesion } from "@/lib/session";
import { PERMISOS } from "@/lib/permisos";
import { viajeVisible } from "@/lib/viajes";
import { FormViaje } from "../../FormViaje";

export const metadata = { title: "Editar viaje" };

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await requerirSesion(PERMISOS.despacho);
  const v = await viajeVisible(s, id);
  if (!v) notFound();
  return <FormViaje id={v.id} folio={v.folio} valores={v} />;
}
