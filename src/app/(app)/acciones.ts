"use server";

import { and, eq, ne } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, schema } from "@/db";
import { requerirSesion } from "@/lib/session";
import { PERMISOS } from "@/lib/permisos";
import { RECURSOS, type ClaveRecurso } from "@/lib/recursos";
import { leerCampos, type EstadoFormulario } from "@/lib/formulario";

export async function guardarRecurso(
  clave: ClaveRecurso,
  id: string | null,
  _prev: EstadoFormulario,
  fd: FormData,
): Promise<EstadoFormulario> {
  const r = RECURSOS[clave];
  if (!r) throw new Error("Recurso no válido");
  const s = await requerirSesion(PERMISOS[r.modulo]);
  const { datos, errores } = leerCampos([...r.campos], fd);
  if (errores) return { errores };

  if (clave === "usuarios") {
    const correo = String(datos.correo).toLowerCase();
    datos.correo = correo;
    const otro = await db.query.usuarios.findFirst({
      where: id ? and(eq(schema.usuarios.correo, correo), ne(schema.usuarios.id, id)) : eq(schema.usuarios.correo, correo),
    });
    if (otro) return { errores: { correo: "Ya existe un usuario con este correo" } };
    const pass = datos.password as string | undefined;
    delete datos.password;
    if (pass) {
      if (pass.length < 8) return { errores: { password: "Mínimo 8 caracteres" } };
      datos.passwordHash = await bcrypt.hash(pass, 10);
    } else if (!id) {
      return { errores: { password: "La contraseña es obligatoria para un usuario nuevo" } };
    }
    if (id === s.usuarioId && datos.rol !== "admin") {
      return { error: "No puedes quitarte a ti mismo el rol de Administrador." };
    }
  }

  if (clave === "operadores" && datos.usuarioId) {
    const u = await db.query.usuarios.findFirst({
      where: and(eq(schema.usuarios.id, String(datos.usuarioId)), eq(schema.usuarios.empresaId, s.empresaId)),
    });
    if (!u) return { errores: { usuarioId: "Usuario no válido" } };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tabla = r.tabla as any;
  try {
    if (id) {
      await db.update(tabla).set(datos).where(and(eq(tabla.id, id), eq(tabla.empresaId, s.empresaId)));
    } else {
      await db.insert(tabla).values({ ...datos, empresaId: s.empresaId });
    }
  } catch (e) {
    console.error(e);
    return { error: "No se pudo guardar. Revisa los datos e intenta de nuevo." };
  }
  revalidatePath(r.ruta);
  redirect(r.ruta);
}

export async function eliminarRecurso(clave: ClaveRecurso, id: string) {
  const r = RECURSOS[clave];
  if (!r) throw new Error("Recurso no válido");
  const s = await requerirSesion(PERMISOS[r.modulo]);
  if (clave === "usuarios" && id === s.usuarioId) return;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tabla = r.tabla as any;
  try {
    if (clave === "usuarios") {
      await db.update(schema.usuarios).set({ activo: false }).where(and(eq(schema.usuarios.id, id), eq(schema.usuarios.empresaId, s.empresaId)));
    } else {
      await db.delete(tabla).where(and(eq(tabla.id, id), eq(tabla.empresaId, s.empresaId)));
    }
  } catch (e) {
    console.error(e);
    // Probablemente está en uso por un viaje o cotización: se marca como baja si tiene estatus.
    if ("estatus" in tabla) {
      await db.update(tabla).set({ estatus: clave === "clientes" ? "inactivo" : "baja" }).where(and(eq(tabla.id, id), eq(tabla.empresaId, s.empresaId)));
    }
  }
  revalidatePath(r.ruta);
  redirect(r.ruta);
}
