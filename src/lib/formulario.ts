import type { Campo } from "./recursos";

export type EstadoFormulario = { error?: string; errores?: Record<string, string>; ok?: boolean } | undefined;

/** Convierte FormData en un objeto según la definición de campos. */
export function leerCampos(campos: Campo[], fd: FormData) {
  const datos: Record<string, unknown> = {};
  const errores: Record<string, string> = {};
  for (const c of campos) {
    const crudo = fd.get(c.name);
    const v = typeof crudo === "string" ? crudo.trim() : "";
    if (c.type === "password") {
      if (v) datos[c.name] = v;
      continue;
    }
    if (!v) {
      if (c.required) errores[c.name] = "Este campo es obligatorio";
      datos[c.name] = null;
      continue;
    }
    if (c.type === "number") {
      const n = Number(v.replace(/,/g, ""));
      if (Number.isNaN(n)) errores[c.name] = "Debe ser un número";
      else datos[c.name] = n;
    } else if (c.type === "datetime") {
      const d = new Date(v);
      if (Number.isNaN(d.getTime())) errores[c.name] = "Fecha no válida";
      else datos[c.name] = d;
    } else if (c.type === "select" && c.options && !c.options.some((o) => o.value === v)) {
      errores[c.name] = "Opción no válida";
    } else {
      datos[c.name] = v;
    }
  }
  return { datos, errores: Object.keys(errores).length ? errores : null };
}
