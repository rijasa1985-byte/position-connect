import "server-only";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import type { Sesion } from "./session";

const { viajes, operadores } = schema;

/** Devuelve el viaje si la sesión puede verlo (el operador solo ve los suyos). */
export async function viajeVisible(s: Sesion, id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const v = await db.query.viajes.findFirst({ where: and(eq(viajes.id, id), eq(viajes.empresaId, s.empresaId)) });
  if (!v) return null;
  if (s.rol === "operador") {
    const op = await db.query.operadores.findFirst({ where: and(eq(operadores.usuarioId, s.usuarioId), eq(operadores.empresaId, s.empresaId)) });
    if (!op || v.operadorId !== op.id) return null;
  }
  return v;
}

