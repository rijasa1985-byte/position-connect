"use server";

import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { crearSesion } from "@/lib/session";

export async function iniciarSesion(_prev: { error?: string } | undefined, fd: FormData) {
  const correo = String(fd.get("correo") ?? "").trim().toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!correo || !password) return { error: "Escribe tu correo y contraseña." };
  const u = await db.query.usuarios.findFirst({ where: eq(schema.usuarios.correo, correo) });
  if (!u || !u.activo || !(await bcrypt.compare(password, u.passwordHash))) {
    return { error: "Correo o contraseña incorrectos." };
  }
  await crearSesion({ usuarioId: u.id, empresaId: u.empresaId, rol: u.rol, nombre: u.nombre });
  redirect(u.rol === "operador" ? "/viajes" : "/");
}
