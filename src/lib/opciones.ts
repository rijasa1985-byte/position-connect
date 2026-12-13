import "server-only";
import { and, asc, eq, ne } from "drizzle-orm";
import { db, schema } from "@/db";
import type { Campo, Opcion } from "./recursos";

type Fuente = NonNullable<Campo["optionsFrom"]>;

const cargadores: Record<Fuente, (empresaId: string) => Promise<Opcion[]>> = {
  clientes: async (e) =>
    (await db.select({ id: schema.clientes.id, n: schema.clientes.razonSocial }).from(schema.clientes)
      .where(and(eq(schema.clientes.empresaId, e), ne(schema.clientes.estatus, "inactivo"))).orderBy(asc(schema.clientes.razonSocial)))
      .map((r) => ({ value: r.id, label: r.n })),
  unidades: async (e) =>
    (await db.select({ id: schema.unidades.id, n: schema.unidades.numeroEconomico, m: schema.unidades.marca, est: schema.unidades.estatus }).from(schema.unidades)
      .where(and(eq(schema.unidades.empresaId, e), ne(schema.unidades.estatus, "baja"))).orderBy(asc(schema.unidades.numeroEconomico)))
      .map((r) => ({ value: r.id, label: `${r.n}${r.m ? " · " + r.m : ""}${r.est !== "disponible" ? ` (${r.est.replace("_", " ")})` : ""}` })),
  remolques: async (e) =>
    (await db.select({ id: schema.remolques.id, n: schema.remolques.numero, t: schema.remolques.tipo, est: schema.remolques.estatus }).from(schema.remolques)
      .where(and(eq(schema.remolques.empresaId, e), ne(schema.remolques.estatus, "baja"))).orderBy(asc(schema.remolques.numero)))
      .map((r) => ({ value: r.id, label: `${r.n}${r.t ? " · " + r.t : ""}${r.est !== "disponible" ? ` (${r.est.replace("_", " ")})` : ""}` })),
  operadores: async (e) =>
    (await db.select({ id: schema.operadores.id, n: schema.operadores.nombre, est: schema.operadores.estatus }).from(schema.operadores)
      .where(and(eq(schema.operadores.empresaId, e), ne(schema.operadores.estatus, "baja"))).orderBy(asc(schema.operadores.nombre)))
      .map((r) => ({ value: r.id, label: `${r.n}${r.est !== "disponible" ? ` (${r.est.replace("_", " ")})` : ""}` })),
  usuariosOperador: async (e) =>
    (await db.select({ id: schema.usuarios.id, n: schema.usuarios.nombre, c: schema.usuarios.correo }).from(schema.usuarios)
      .where(and(eq(schema.usuarios.empresaId, e), eq(schema.usuarios.rol, "operador"), eq(schema.usuarios.activo, true))).orderBy(asc(schema.usuarios.nombre)))
      .map((r) => ({ value: r.id, label: `${r.n} (${r.c})` })),
};

/** Devuelve los campos con sus opciones cargadas desde la base de datos. */
export async function conOpciones(campos: readonly Campo[], empresaId: string): Promise<Campo[]> {
  return Promise.all(
    campos.map(async (c) => (c.optionsFrom ? { ...c, options: await cargadores[c.optionsFrom](empresaId) } : c)),
  );
}
