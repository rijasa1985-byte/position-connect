/** Fecha de hoy (AAAA-MM-DD) en la zona horaria de la Ciudad de México. */
export const hoyISO = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(new Date());

/** Primer día del mes actual en la Ciudad de México (AAAA-MM-01). */
export const inicioMesISO = () => hoyISO().slice(0, 8) + "01";
