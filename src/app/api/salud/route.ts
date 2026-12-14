import { sql } from "drizzle-orm";
import { db } from "@/db";

/** Revisa que la app pueda conectarse a la base de datos. No expone datos de configuración. */
export async function GET() {
  try {
    await db.execute(sql`select 1`);
    return Response.json({ ok: true });
  } catch (e) {
    const err = ((e as { cause?: unknown }).cause ?? e) as { code?: string };
    console.error("Fallo de conexión a la base de datos", err.code);
    return Response.json({ ok: false, error: err.code ?? "desconocido" }, { status: 500 });
  }
}
