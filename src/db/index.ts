import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { sql?: ReturnType<typeof postgres> };
const sql = globalForDb.sql ?? postgres(process.env.DATABASE_URL ?? "", {
  prepare: false,
  // Una sola conexión por instancia: con el pooler de Supabase en modo transacción, varias
  // conexiones simultáneas desde la misma función se quedaban esperando.
  max: 1,
  // Supabase y otros servicios en la nube exigen conexión cifrada; en local no.
  ssl: /localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL ?? "") ? false : "require",
});
if (process.env.NODE_ENV !== "production") globalForDb.sql = sql;

export const db = drizzle(sql, { schema });
export { schema };
