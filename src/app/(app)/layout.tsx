import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { Menu } from "@/components/Menu";
import { requerirSesion, cerrarSesion } from "@/lib/session";
import { PERMISOS, NOMBRE_ROL, type Modulo } from "@/lib/permisos";

async function salir() {
  "use server";
  await cerrarSesion();
  redirect("/login");
}

const colorValido = (c?: string | null) => (c && /^#[0-9a-fA-F]{6}$/.test(c) ? c : "#f97316");

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const s = await requerirSesion();
  const empresa = await db.query.empresas.findFirst({ where: eq(schema.empresas.id, s.empresaId) });
  if (!empresa) redirect("/login");
  const permitidos = (Object.keys(PERMISOS) as Modulo[]).filter((m) => PERMISOS[m].includes(s.rol));
  return (
    <div style={{ "--accent": colorValido(empresa.colorPrincipal) } as React.CSSProperties}>
      <Menu permitidos={permitidos} empresa={empresa.nombre} usuario={s.nombre} rol={NOMBRE_ROL[s.rol]} salir={salir} />
      <main className="min-h-screen lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </main>
    </div>
  );
}
