import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db, schema } from "@/db";
import { requerirSesion } from "@/lib/session";
import { PERMISOS } from "@/lib/permisos";
import { Encabezado, Tarjeta } from "@/components/ui";
import { claseInput } from "@/components/Formulario";

export const metadata = { title: "Configuración" };

async function guardar(fd: FormData) {
  "use server";
  const s = await requerirSesion(PERMISOS.configuracion);
  const nombre = String(fd.get("nombre") ?? "").trim();
  const rfc = String(fd.get("rfc") ?? "").trim() || null;
  const color = String(fd.get("color") ?? "");
  if (!nombre) return;
  await db.update(schema.empresas).set({ nombre, rfc, colorPrincipal: /^#[0-9a-fA-F]{6}$/.test(color) ? color : "#f97316" }).where(eq(schema.empresas.id, s.empresaId));
  revalidatePath("/", "layout");
}

export default async function Pagina() {
  const s = await requerirSesion(PERMISOS.configuracion);
  const e = (await db.query.empresas.findFirst({ where: eq(schema.empresas.id, s.empresaId) }))!;
  return (
    <>
      <Encabezado seccion="Administración" titulo="Configuración" descripcion="Datos de la empresa y color de la marca que ve tu equipo." />
      <Tarjeta className="max-w-2xl p-6">
        <form action={guardar} className="space-y-4">
          <label className="block space-y-1.5"><span className="text-xs font-medium text-slate-300">Nombre de la empresa</span><input name="nombre" defaultValue={e.nombre} required className={claseInput} /></label>
          <label className="block space-y-1.5"><span className="text-xs font-medium text-slate-300">RFC</span><input name="rfc" defaultValue={e.rfc ?? ""} className={claseInput} /></label>
          <label className="block space-y-1.5"><span className="text-xs font-medium text-slate-300">Color principal</span>
            <input type="color" name="color" defaultValue={e.colorPrincipal} className="h-10 w-20 cursor-pointer rounded-lg border border-slate-700 bg-slate-950" />
          </label>
          <div className="flex justify-end border-t border-slate-800 pt-4">
            <button className="rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white hover:brightness-110">Guardar</button>
          </div>
        </form>
      </Tarjeta>
    </>
  );
}
