import { sql } from "drizzle-orm";
import { db } from "@/db";

/** Diagnóstico de configuración. No muestra contraseñas ni secretos. */
export async function GET() {
  const url = process.env.DATABASE_URL ?? "";
  let host = "", puerto = "", usuario = "", pista = "";
  try {
    const u = new URL(url.trim());
    host = u.hostname; puerto = u.port; usuario = decodeURIComponent(u.username);
    const p = decodeURIComponent(u.password);
    pista = `${p.length} caracteres` + (/[\[\]]/.test(p) ? ", contiene corchetes" : "") + (/\s/.test(p) ? ", contiene espacios" : "") + (p.includes("YOUR-PASSWORD") || p.includes("TU_CONTRA") ? ", ES EL TEXTO DE EJEMPLO" : "");
  } catch {}
  const config = {
    DATABASE_URL: url ? "definida" : "FALTA",
    usuario_bd: usuario,
    contrasena_bd: pista,
    espacios_al_inicio_o_final: url !== url.trim(),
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
