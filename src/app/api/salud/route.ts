import { sql } from "drizzle-orm";
import { db } from "@/db";

/** Diagnóstico de configuración. No muestra contraseñas ni secretos. */
export async function GET() {
  const url = process.env.DATABASE_URL ?? "";
  let host = "", puerto = "";
  try { const u = new URL(url); host = u.hostname; puerto = u.port; } catch {}
  const config = {
    DATABASE_URL: url ? "definida" : "FALTA",
    host_bd: host || "no se pudo leer (revisa el formato)",
    puerto_bd: puerto || "—",
    SESSION_SECRET: process.env.SESSION_SECRET ? `definida (${process.env.SESSION_SECRET.length} caracteres)` : "FALTA",
  };
  try {
    const r = await db.execute<{ usuarios: number }>(sql`select count(*)::int as usuarios from usuarios`);
    return Response.json({ ok: true, ...config, usuarios: r[0]?.usuarios });
  } catch (e) {
    const err = ((e as { cause?: unknown }).cause ?? e) as { code?: string; message?: string };
    const mensaje = (err.message ?? String(e)).replaceAll(url, "[DATABASE_URL]").replace(/:\/\/[^@\s]*@/g, "://***@");
    return Response.json({ ok: false, ...config, error: err.code, mensaje }, { status: 500 });
  }
}
