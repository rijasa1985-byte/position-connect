import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

export type Rol = "admin" | "despacho" | "finanzas" | "operador";
export type Sesion = { usuarioId: string; empresaId: string; rol: Rol; nombre: string };

const COOKIE = "pc_sesion";
const key = () => new TextEncoder().encode(process.env.SESSION_SECRET);

export async function crearSesion(s: Sesion) {
  const exp = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  const token = await new SignJWT({ ...s })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(exp)
    .sign(key());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires: exp,
  });
}

export async function leerToken(token?: string): Promise<Sesion | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    return payload as unknown as Sesion;
  } catch {
    return null;
  }
}

export const obtenerSesion = cache(async () => leerToken((await cookies()).get(COOKIE)?.value));

export async function requerirSesion(roles?: Rol[]): Promise<Sesion> {
  const s = await obtenerSesion();
  if (!s) redirect("/login");
  if (roles && !roles.includes(s.rol)) redirect("/");
  return s;
}

export async function cerrarSesion() {
  (await cookies()).delete(COOKIE);
}

export const COOKIE_SESION = COOKIE;
