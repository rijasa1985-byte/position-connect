import type { Rol } from "./session";

export type Modulo =
  | "dashboard" | "clientes" | "cotizaciones" | "operadores" | "flotilla" | "remolques"
  | "despacho" | "viajes" | "gastos" | "usuarios" | "configuracion";

export const PERMISOS: Record<Modulo, Rol[]> = {
  dashboard: ["admin", "despacho", "finanzas"],
  clientes: ["admin", "despacho", "finanzas"],
  cotizaciones: ["admin", "despacho", "finanzas"],
  operadores: ["admin", "despacho"],
  flotilla: ["admin", "despacho"],
  remolques: ["admin", "despacho"],
  despacho: ["admin", "despacho"],
  viajes: ["admin", "despacho", "finanzas", "operador"],
  gastos: ["admin", "despacho", "finanzas", "operador"],
  usuarios: ["admin"],
  configuracion: ["admin"],
};

export const puede = (rol: Rol, m: Modulo) => PERMISOS[m].includes(rol);

export const NOMBRE_ROL: Record<Rol, string> = {
  admin: "Administrador", despacho: "Despacho", finanzas: "Finanzas", operador: "Operador",
};
