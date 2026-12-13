/**
 * Datos de prueba para Position Connect.
 * Uso: npm run db:seed   (borra y vuelve a crear la empresa demo)
 */
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import bcrypt from "bcryptjs";
import * as schema from "../src/db/schema";

const sql = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle(sql, { schema });
const S = schema;

let semilla = 42;
const azar = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
const entre = (a: number, b: number) => Math.round(a + azar() * (b - a));
const elegir = <T,>(xs: T[]) => xs[Math.floor(azar() * xs.length)];

const RUTAS: [string, string, number][] = [
  ["Monterrey, NL", "Ciudad de México", 910], ["Monterrey, NL", "Nuevo Laredo, Tamps", 225], ["Guadalajara, Jal", "León, Gto", 220],
  ["Querétaro, Qro", "Saltillo, Coah", 650], ["Ciudad de México", "Guadalajara, Jal", 540], ["Puebla, Pue", "Toluca, Méx", 190],
  ["San Luis Potosí, SLP", "Monterrey, NL", 520], ["Veracruz, Ver", "Ciudad de México", 400],
];

async function main() {
  const correoAdmin = "admin@demo.mx";
  const previo = await db.query.usuarios.findFirst({ where: eq(S.usuarios.correo, correoAdmin) });
  if (previo) await db.delete(S.empresas).where(eq(S.empresas.id, previo.empresaId));

  const [emp] = await db.insert(S.empresas).values({ nombre: "Transportes Demo", rfc: "TDE010101AAA", colorPrincipal: "#f97316" }).returning();
  const e = emp.id;
  const hash = await bcrypt.hash("demo1234", 10);
  const [admin, , , opUser] = await db.insert(S.usuarios).values([
    { empresaId: e, nombre: "Administrador Demo", correo: correoAdmin, passwordHash: hash, rol: "admin" },
    { empresaId: e, nombre: "Laura Despacho", correo: "despacho@demo.mx", passwordHash: hash, rol: "despacho" },
    { empresaId: e, nombre: "Mario Finanzas", correo: "finanzas@demo.mx", passwordHash: hash, rol: "finanzas" },
    { empresaId: e, nombre: "Juan Pérez Martínez", correo: "operador@demo.mx", passwordHash: hash, rol: "operador" },
  ]).returning();

  const cls = await db.insert(S.clientes).values([
    ["Aceros Industriales SA", "Guadalajara", "Industrial"], ["Agroexportadora del Valle", "Toluca", "Agroindustria"],
    ["Bebidas del Bajío", "León", "Alimentos"], ["Cementos del Norte", "Monterrey", "Construcción"],
    ["Distribuidora La Comercial", "Ciudad de México", "Comercial"], ["Electrodomésticos Global", "Saltillo", "Industrial"],
    ["Refacciones Automotrices MX", "Puebla", "Automotriz"], ["Grupo Alimentos Frescos", "Querétaro", "Alimentos"],
  ].map(([n, c, sg], i) => ({ empresaId: e, razonSocial: n, ciudad: c, segmento: sg, contacto: elegir(["Luis Gómez", "Ana Castillo", "Pedro Flores", "María Ruiz", "Carlos Hernández"]), telefono: `81 ${entre(1000, 9999)} ${entre(1000, 9999)}`, estatus: i === 1 ? "prospecto" : "cliente" }))).returning();

  const ops = await db.insert(S.operadores).values(
    ["Juan Pérez Martínez", "Roberto Sánchez López", "Miguel Ángel Torres", "Fernando Ramírez Cruz", "Luis Alberto Gómez", "Antonio Flores Reyes", "José Luis Mendoza", "Ricardo Vega Ortiz"]
      .map((n, i) => ({ empresaId: e, nombre: n, licencia: `LF${entre(100000, 999999)}`, licenciaVence: `2027-${String(entre(1, 12)).padStart(2, "0")}-15`, telefono: `81 ${entre(1000, 9999)} ${entre(1000, 9999)}`, usuarioId: i === 0 ? opUser.id : null })),
  ).returning();

  const uds = await db.insert(S.unidades).values(Array.from({ length: 8 }, (_, i) => ({
    empresaId: e, numeroEconomico: `U-${100 + i}`, placas: `${entre(10, 99)}-AK-${entre(100, 999)}`, marca: elegir(["Kenworth", "Freightliner", "International", "Volvo"]),
    modelo: elegir(["T680", "Cascadia", "LT", "VNL"]), anio: entre(2018, 2025), kilometraje: entre(120000, 780000), estatus: i === 7 ? "taller" : "disponible",
  }))).returning();
  const rms = await db.insert(S.remolques).values(Array.from({ length: 6 }, (_, i) => ({
    empresaId: e, numero: `R-${200 + i}`, tipo: elegir(["Caja seca", "Caja seca", "Caja refrigerada", "Plataforma"]), placas: `${entre(100, 999)}-UH-${entre(1, 9)}`, capacidadTon: 30,
  }))).returning();

  // Cotizaciones
  for (let i = 0; i < 10; i++) {
    const [o, d, km] = elegir(RUTAS);
    const tarifa = Math.round(km * entre(30, 38) / 100) * 100 + 3000;
    await db.insert(S.cotizaciones).values({
      empresaId: e, folio: `COT-${1001 + i}`, clienteId: elegir(cls).id, origen: o, destino: d, distanciaKm: km, pesoTon: entre(12, 30),
      tipoCarga: elegir(["Materia prima", "Refacciones", "Abarrotes", "Acero en rollo", "Electrodomésticos"]),
      esquema: elegir(["por_viaje", "por_km", "por_tonelada", "consolidada"] as const), tarifa, costoEstimado: Math.round(tarifa * entre(62, 78) / 100),
      vigencia: "2027-01-15", estado: elegir(["borrador", "enviada", "enviada", "aceptada", "rechazada"] as const),
    });
  }

  // Viajes en los últimos 6 meses
  const ahora = Date.now();
  for (let i = 0; i < 90; i++) {
    const dias = i < 8 ? -entre(0, 3) : i < 16 ? entre(0, 2) : entre(3, 175);
    const salida = new Date(ahora - dias * 864e5 - entre(0, 12) * 36e5);
    const [o, d, km] = elegir(RUTAS);
    const tarifa = Math.round(km * entre(30, 38) / 100) * 100 + 3000;
    const llegada = new Date(salida.getTime() + (km / 60 + 4) * 36e5);
    let estado: "programado" | "en_transito" | "entregado" | "retrasado" | "cancelado" = "entregado";
    if (dias < 0) estado = "programado";
    else if (dias <= 2 && i >= 8 && i < 16) estado = elegir(["en_transito", "en_transito", "retrasado"]);
    else if (azar() < 0.04) estado = "cancelado";
    const op = elegir(ops), un = elegir(uds.slice(0, 7)), rm = elegir(rms);
    const [v] = await db.insert(S.viajes).values({
      empresaId: e, folio: `V-${1001 + i}`, clienteId: elegir(cls).id, unidadId: un.id, remolqueId: rm.id, operadorId: op.id,
      origen: o, destino: d, distanciaKm: km, pesoTon: entre(10, 30), tipoCarga: elegir(["Materia prima", "Refacciones", "Abarrotes", "Acero en rollo", "Electrodomésticos"]),
      tarifa, salidaProgramada: salida, llegadaEstimada: llegada, estado,
    }).returning();
    await db.insert(S.eventosViaje).values({ empresaId: e, viajeId: v.id, estado: "programado", nota: "Viaje programado", usuarioId: admin.id, creadoEn: new Date(salida.getTime() - 2 * 864e5) });
    if (estado !== "programado" && estado !== "cancelado") {
      await db.insert(S.eventosViaje).values({ empresaId: e, viajeId: v.id, estado: "en_transito", nota: "Salió de origen", usuarioId: admin.id, creadoEn: salida });
      if (estado !== "en_transito") await db.insert(S.eventosViaje).values({ empresaId: e, viajeId: v.id, estado, nota: estado === "retrasado" ? "Tráfico en caseta" : "Entregado sin incidencias", usuarioId: admin.id, creadoEn: estado === "retrasado" ? new Date(salida.getTime() + 5 * 36e5) : llegada });
      const litros = Math.round(km / (entre(22, 28) / 10));
      const f = salida.toISOString().slice(0, 10);
      await db.insert(S.gastos).values([
        { empresaId: e, viajeId: v.id, tipo: "diesel", monto: Math.round(litros * entre(2450, 2650) / 100), litros, fecha: f, descripcion: "Carga en ruta" },
        { empresaId: e, viajeId: v.id, tipo: "casetas", monto: Math.round(km * entre(260, 340) / 100), fecha: f },
        { empresaId: e, viajeId: v.id, tipo: "viaticos", monto: entre(4, 12) * 100, fecha: f },
        ...(azar() < 0.25 ? [{ empresaId: e, viajeId: v.id, tipo: "maniobras" as const, monto: entre(8, 25) * 100, fecha: f }] : []),
      ]);
    }
    if (estado === "en_transito" || estado === "retrasado") {
      await db.update(S.unidades).set({ estatus: "en_viaje" }).where(eq(S.unidades.id, un.id));
      await db.update(S.operadores).set({ estatus: "en_viaje" }).where(eq(S.operadores.id, op.id));
    }
  }
  console.log("Listo. Entra con admin@demo.mx / demo1234 (también despacho@, finanzas@ y operador@demo.mx).");
  await sql.end();
}

main().catch((err) => { console.error(err); process.exit(1); });
