import { requerirSesion } from "@/lib/session";
import { PERMISOS } from "@/lib/permisos";
import { CAMPOS_VIAJE } from "@/lib/campos";
import { conOpciones } from "@/lib/opciones";
import { Encabezado, Tarjeta } from "@/components/ui";
import { Formulario } from "@/components/Formulario";
import { guardarViaje } from "../acciones-viajes";

export async function FormViaje({ id, folio, valores }: { id?: string; folio?: string; valores?: Record<string, unknown> }) {
  const s = await requerirSesion(PERMISOS.despacho);
  const campos = await conOpciones(CAMPOS_VIAJE, s.empresaId);
  return (
    <>
      <Encabezado seccion="Despacho de viajes" titulo={folio ? `Editar viaje ${folio}` : "Programar viaje"}
        descripcion="Asigna cliente, ruta, unidad, remolque y operador. Los recursos en viaje o en taller aparecen marcados." />
      <Tarjeta className="max-w-3xl p-6">
        <Formulario campos={campos} valores={valores} accion={guardarViaje.bind(null, id ?? null)} cancelar={id ? `/viajes/${id}` : "/viajes"} textoBoton={id ? "Guardar cambios" : "Programar viaje"} />
      </Tarjeta>
    </>
  );
}
