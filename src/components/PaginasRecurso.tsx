import { and, asc, eq, ilike, or, type SQL } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Plus } from "lucide-react";
import { db } from "@/db";
import { requerirSesion } from "@/lib/session";
import { PERMISOS, NOMBRE_ROL } from "@/lib/permisos";
import type { Rol } from "@/lib/session";
import { RECURSOS, type ClaveRecurso, type Columna } from "@/lib/recursos";
import { conOpciones } from "@/lib/opciones";
import { fecha, num } from "@/lib/formato";
import { guardarRecurso, eliminarRecurso } from "@/app/(app)/acciones";
import { Encabezado, Tarjeta, BotonLink, EtiquetaEstatus, Vacio } from "./ui";
import { Tabla } from "./Tabla";
import { Busqueda } from "./Busqueda";
import { Formulario } from "./Formulario";
import { BotonEliminar } from "./BotonEliminar";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Fila = Record<string, any> & { id: string };

function celda(c: Columna, f: Fila) {
  const v = f[c.name];
  if (v === null || v === undefined || v === "") return <span className="text-slate-500">—</span>;
  switch (c.formato) {
    case "fecha": return fecha(v);
    case "numero": return num(v);
    case "estatus": return <EtiquetaEstatus valor={String(v)} />;
    case "rol": return NOMBRE_ROL[v as Rol];
  }
  if (typeof v === "boolean") return v ? "Sí" : "No";
  return String(v);
}

export async function ListaRecurso({ clave, q }: { clave: ClaveRecurso; q?: string }) {
  const r = RECURSOS[clave];
  const s = await requerirSesion(PERMISOS[r.modulo]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = r.tabla as any;
  const filtros: (SQL | undefined)[] = [eq(t.empresaId, s.empresaId)];
  if (q) filtros.push(or(...r.busqueda.map((b) => ilike(t[b], `%${q}%`))));
  const filas = (await db.select().from(t).where(and(...filtros)).orderBy(asc(t[r.orden]))) as Fila[];
  return (
    <>
      <Encabezado titulo={r.titulo} descripcion={r.descripcion}
        acciones={<BotonLink href={`${r.ruta}/nuevo`}><Plus className="h-4 w-4" /> Nuevo {r.singular}</BotonLink>} />
      <Tarjeta>
        <Busqueda q={q} placeholder={`Buscar ${r.titulo.toLowerCase()}…`} />
        <Tabla<Fila>
          filas={filas}
          href={(f) => `${r.ruta}/${f.id}`}
          columnas={r.columnas.map((c) => ({ label: c.label, celda: (f: Fila) => celda(c, f), alinear: c.formato === "numero" ? "derecha" as const : undefined }))}
          vacio={<Vacio texto={q ? "No hay resultados para esa búsqueda." : `Aún no hay ${r.titulo.toLowerCase()} registrados.`} accion={!q && <BotonLink href={`${r.ruta}/nuevo`}><Plus className="h-4 w-4" /> Agregar el primero</BotonLink>} />}
        />
      </Tarjeta>
    </>
  );
}

export async function EditarRecurso({ clave, id }: { clave: ClaveRecurso; id?: string }) {
  const r = RECURSOS[clave];
  const s = await requerirSesion(PERMISOS[r.modulo]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = r.tabla as any;
  let valores: Fila | undefined;
  if (id) {
    if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
    [valores] = (await db.select().from(t).where(and(eq(t.id, id), eq(t.empresaId, s.empresaId)))) as Fila[];
    if (!valores) notFound();
    if (clave === "usuarios") delete valores.passwordHash;
  }
  const campos = await conOpciones(r.campos, s.empresaId);
  const titulo = id ? (valores?.[r.columnas[0].name] as string) : `Nuevo ${r.singular}`;
  return (
    <>
      <Encabezado seccion={r.titulo} titulo={titulo}
        acciones={id && !(clave === "usuarios" && id === s.usuarioId) ? <BotonEliminar accion={eliminarRecurso.bind(null, clave, id)} texto={clave === "usuarios" ? "Desactivar" : "Eliminar"} /> : undefined} />
      <Tarjeta className="max-w-3xl p-6">
        <Formulario campos={campos} valores={valores} accion={guardarRecurso.bind(null, clave, id ?? null)} cancelar={r.ruta} />
      </Tarjeta>
    </>
  );
}
