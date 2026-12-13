import { requerirSesion } from "@/lib/session";
import { PERMISOS } from "@/lib/permisos";
import { CAMPOS_COTIZACION } from "@/lib/campos";
import { conOpciones } from "@/lib/opciones";
import { hoyISO } from "@/lib/fechas";
import { Encabezado, Tarjeta } from "@/components/ui";
import { Formulario } from "@/components/Formulario";
import { guardarCotizacion } from "../acciones-viajes";

export async function FormCotizacion({ valores, id, folio }: { valores?: Record<string, unknown>; id?: string; folio?: string }) {
  const s = await requerirSesion(PERMISOS.cotizaciones);
  const campos = await conOpciones(CAMPOS_COTIZACION, s.empresaId);
  const vigencia = new Date(Date.parse(hoyISO()) + 15 * 864e5).toISOString().slice(0, 10);
  return (
    <>
      <Encabezado seccion="Cotizaciones" titulo={folio ? `Editar ${folio}` : "Nueva cotización"} />
      <Tarjeta className="max-w-3xl p-6">
        <Formulario campos={campos} valores={valores ?? { esquema: "por_viaje", estado: "borrador", vigencia }}
          accion={guardarCotizacion.bind(null, id ?? null)} cancelar={id ? `/cotizaciones/${id}` : "/cotizaciones"} />
      </Tarjeta>
    </>
  );
}
