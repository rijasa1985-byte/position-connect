export const mxn = (n: number | null | undefined) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(n ?? 0);

export const num = (n: number | null | undefined, d = 0) =>
  new Intl.NumberFormat("es-MX", { maximumFractionDigits: d }).format(n ?? 0);

export const fecha = (v: Date | string | null | undefined) => {
  if (!v) return "—";
  const d = typeof v === "string" ? new Date(v.length === 10 ? v + "T12:00:00" : v) : v;
  return new Intl.DateTimeFormat("es-MX", { day: "2-digit", month: "short", year: "numeric", timeZone: "America/Mexico_City" }).format(d);
};

export const fechaHora = (v: Date | string | null | undefined) => {
  if (!v) return "—";
  return new Intl.DateTimeFormat("es-MX", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Mexico_City" }).format(new Date(v));
};

export const ESTADO_VIAJE: Record<string, { label: string; clase: string }> = {
  programado: { label: "Programado", clase: "bg-sky-500/15 text-sky-300 ring-sky-500/30" },
  en_transito: { label: "En tránsito", clase: "bg-orange-500/15 text-orange-300 ring-orange-500/30" },
  entregado: { label: "Entregado", clase: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30" },
  retrasado: { label: "Retrasado", clase: "bg-rose-500/15 text-rose-300 ring-rose-500/30" },
  cancelado: { label: "Cancelado", clase: "bg-zinc-500/15 text-zinc-300 ring-zinc-500/30" },
};

export const ESTADO_COTIZACION: Record<string, { label: string; clase: string }> = {
  borrador: { label: "Borrador", clase: "bg-zinc-500/15 text-zinc-300 ring-zinc-500/30" },
  enviada: { label: "Enviada", clase: "bg-sky-500/15 text-sky-300 ring-sky-500/30" },
  aceptada: { label: "Aceptada", clase: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30" },
  rechazada: { label: "Rechazada", clase: "bg-rose-500/15 text-rose-300 ring-rose-500/30" },
};

export const ESQUEMA: Record<string, string> = {
  por_viaje: "Por viaje", por_km: "Por kilómetro", por_tonelada: "Por tonelada", por_unidad: "Por unidad", consolidada: "Carga consolidada",
};

export const TIPO_GASTO: Record<string, string> = {
  diesel: "Diésel", casetas: "Casetas", viaticos: "Viáticos", maniobras: "Maniobras", pension: "Pensión", reparacion: "Reparación", otro: "Otro",
};
