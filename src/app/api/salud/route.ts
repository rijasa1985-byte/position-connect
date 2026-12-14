import { sql } from "drizzle-orm";
import { db } from "@/db";
import { datosDashboard } from "@/lib/dashboard";

/** Revisa que la app pueda conectarse a la base de datos. No expone datos de configuración ni del negocio. */
export const maxDuration = 60;

export async function GET(req: Request) {
  const inicio = Date.now();
  try {
    await db.execute(sql`select 1`);
    const resultado: Record<string, unknown> = { ok: true, ms_conexion: Date.now() - inicio };
    if (new URL(req.url).searchParams.has("tablero")) {
      const t = Date.now();
      const { rows: [e] } = await db.execute<{ id: string }>(sql`select id from empresas limit 1`);
      resultado.consultas = (await datosDashboard({ empresaId: e.id }, true) as unknown as { tiempos: unknown }).tiempos;
      resultado.ms_secuencial = Date.now() - t;
      const t2 = Date.now();
      await Promise.race([datosDashboard({ empresaId: e.id }), new Promise((_, rej) => setTimeout(() => rej(new Error("paralelo: tiempo agotado")), 10000))]);
      resultado.ms_paralelo = Date.now() - t2;
    }
    return Response.json(resultado);
  } catch (e) {
    const err = ((e as { cause?: unknown }).cause ?? e) as { code?: string; message?: string };
    return Response.json({ ok: false, error: err.code ?? "desconocido", mensaje: (err.message ?? "").slice(0, 200) }, { status: 500 });
  }
}
