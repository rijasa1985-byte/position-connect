import {
  pgTable, uuid, text, timestamp, integer, numeric, pgEnum, date, boolean, index,
} from "drizzle-orm/pg-core";

export const rolEnum = pgEnum("rol", ["admin", "despacho", "finanzas", "operador"]);
export const estadoViajeEnum = pgEnum("estado_viaje", [
  "programado", "en_transito", "entregado", "retrasado", "cancelado",
]);
export const estadoCotizacionEnum = pgEnum("estado_cotizacion", [
  "borrador", "enviada", "aceptada", "rechazada",
]);
export const esquemaCotizacionEnum = pgEnum("esquema_cotizacion", [
  "por_viaje", "por_km", "por_tonelada", "por_unidad", "consolidada",
]);
export const tipoGastoEnum = pgEnum("tipo_gasto", [
  "diesel", "casetas", "viaticos", "maniobras", "pension", "reparacion", "otro",
]);

const id = () => uuid("id").primaryKey().defaultRandom();
const empresaId = () => uuid("empresa_id").notNull().references(() => empresas.id, { onDelete: "cascade" });
const creado = () => timestamp("creado_en", { withTimezone: true }).notNull().defaultNow();
const dinero = (n: string) => numeric(n, { precision: 14, scale: 2, mode: "number" });

export const empresas = pgTable("empresas", {
  id: id(),
  nombre: text("nombre").notNull(),
  rfc: text("rfc"),
  colorPrincipal: text("color_principal").notNull().default("#f97316"),
  logoUrl: text("logo_url"),
  creadoEn: creado(),
});

export const usuarios = pgTable("usuarios", {
  id: id(),
  empresaId: empresaId(),
  nombre: text("nombre").notNull(),
  correo: text("correo").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  rol: rolEnum("rol").notNull().default("despacho"),
  activo: boolean("activo").notNull().default(true),
  creadoEn: creado(),
});

export const clientes = pgTable("clientes", {
  id: id(),
  empresaId: empresaId(),
  razonSocial: text("razon_social").notNull(),
  rfc: text("rfc"),
  ciudad: text("ciudad"),
  segmento: text("segmento"),
  contacto: text("contacto"),
  telefono: text("telefono"),
  correo: text("correo"),
  estatus: text("estatus").notNull().default("cliente"),
  creadoEn: creado(),
}, (t) => [index("clientes_empresa_idx").on(t.empresaId)]);

export const operadores = pgTable("operadores", {
  id: id(),
  empresaId: empresaId(),
  usuarioId: uuid("usuario_id").references(() => usuarios.id, { onDelete: "set null" }),
  nombre: text("nombre").notNull(),
  licencia: text("licencia"),
  licenciaVence: date("licencia_vence"),
  telefono: text("telefono"),
  estatus: text("estatus").notNull().default("disponible"),
  creadoEn: creado(),
}, (t) => [index("operadores_empresa_idx").on(t.empresaId)]);

export const unidades = pgTable("unidades", {
  id: id(),
  empresaId: empresaId(),
  numeroEconomico: text("numero_economico").notNull(),
  placas: text("placas"),
  marca: text("marca"),
  modelo: text("modelo"),
  anio: integer("anio"),
  kilometraje: integer("kilometraje").default(0),
  poliza: text("poliza"),
  polizaVence: date("poliza_vence"),
  estatus: text("estatus").notNull().default("disponible"),
  creadoEn: creado(),
}, (t) => [index("unidades_empresa_idx").on(t.empresaId)]);

export const remolques = pgTable("remolques", {
  id: id(),
  empresaId: empresaId(),
  numero: text("numero").notNull(),
  tipo: text("tipo"),
  placas: text("placas"),
  capacidadTon: numeric("capacidad_ton", { precision: 8, scale: 2, mode: "number" }),
  estatus: text("estatus").notNull().default("disponible"),
  creadoEn: creado(),
}, (t) => [index("remolques_empresa_idx").on(t.empresaId)]);

export const cotizaciones = pgTable("cotizaciones", {
  id: id(),
  empresaId: empresaId(),
  folio: text("folio").notNull(),
  clienteId: uuid("cliente_id").notNull().references(() => clientes.id),
  origen: text("origen").notNull(),
  destino: text("destino").notNull(),
  tipoCarga: text("tipo_carga"),
  esquema: esquemaCotizacionEnum("esquema").notNull().default("por_viaje"),
  distanciaKm: integer("distancia_km"),
  pesoTon: numeric("peso_ton", { precision: 8, scale: 2, mode: "number" }),
  tarifa: dinero("tarifa").notNull(),
  costoEstimado: dinero("costo_estimado"),
  vigencia: date("vigencia"),
  estado: estadoCotizacionEnum("estado").notNull().default("borrador"),
  notas: text("notas"),
  creadoEn: creado(),
}, (t) => [index("cotizaciones_empresa_idx").on(t.empresaId)]);

export const viajes = pgTable("viajes", {
  id: id(),
  empresaId: empresaId(),
  folio: text("folio").notNull(),
  clienteId: uuid("cliente_id").notNull().references(() => clientes.id),
  cotizacionId: uuid("cotizacion_id").references(() => cotizaciones.id, { onDelete: "set null" }),
  unidadId: uuid("unidad_id").references(() => unidades.id, { onDelete: "set null" }),
  remolqueId: uuid("remolque_id").references(() => remolques.id, { onDelete: "set null" }),
  operadorId: uuid("operador_id").references(() => operadores.id, { onDelete: "set null" }),
  origen: text("origen").notNull(),
  destino: text("destino").notNull(),
  tipoCarga: text("tipo_carga"),
  pesoTon: numeric("peso_ton", { precision: 8, scale: 2, mode: "number" }),
  distanciaKm: integer("distancia_km"),
  tarifa: dinero("tarifa").notNull(),
  salidaProgramada: timestamp("salida_programada", { withTimezone: true }),
  llegadaEstimada: timestamp("llegada_estimada", { withTimezone: true }),
  estado: estadoViajeEnum("estado").notNull().default("programado"),
  notas: text("notas"),
  creadoEn: creado(),
}, (t) => [index("viajes_empresa_idx").on(t.empresaId), index("viajes_estado_idx").on(t.empresaId, t.estado)]);

export const eventosViaje = pgTable("eventos_viaje", {
  id: id(),
  empresaId: empresaId(),
  viajeId: uuid("viaje_id").notNull().references(() => viajes.id, { onDelete: "cascade" }),
  estado: estadoViajeEnum("estado").notNull(),
  nota: text("nota"),
  usuarioId: uuid("usuario_id").references(() => usuarios.id, { onDelete: "set null" }),
  creadoEn: creado(),
}, (t) => [index("eventos_viaje_idx").on(t.viajeId)]);

export const gastos = pgTable("gastos", {
  id: id(),
  empresaId: empresaId(),
  viajeId: uuid("viaje_id").notNull().references(() => viajes.id, { onDelete: "cascade" }),
  tipo: tipoGastoEnum("tipo").notNull(),
  monto: dinero("monto").notNull(),
  litros: numeric("litros", { precision: 10, scale: 2, mode: "number" }),
  fecha: date("fecha").notNull(),
  descripcion: text("descripcion"),
  usuarioId: uuid("usuario_id").references(() => usuarios.id, { onDelete: "set null" }),
  creadoEn: creado(),
}, (t) => [index("gastos_viaje_idx").on(t.viajeId), index("gastos_empresa_idx").on(t.empresaId)]);
