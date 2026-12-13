import { schema } from "@/db";
import type { Modulo } from "./permisos";

export type Opcion = { value: string; label: string };
export type Campo = {
  name: string;
  label: string;
  type: "text" | "number" | "date" | "datetime" | "select" | "textarea" | "email" | "password";
  required?: boolean;
  options?: Opcion[];
  /** Nombre de la lista de opciones que la página carga de la base de datos */
  optionsFrom?: "clientes" | "unidades" | "remolques" | "operadores" | "usuariosOperador";
  step?: string;
  placeholder?: string;
  ancho?: "completo";
  soloAlCrear?: boolean;
};
export type Columna = { name: string; label: string; formato?: "dinero" | "fecha" | "numero" | "estatus" | "rol" };

const ESTATUS_RECURSO: Opcion[] = [
  { value: "disponible", label: "Disponible" },
  { value: "en_viaje", label: "En viaje" },
  { value: "taller", label: "En taller" },
  { value: "baja", label: "Baja" },
];

export const RECURSOS = {
  clientes: {
    tabla: schema.clientes,
    modulo: "clientes" as Modulo,
    titulo: "Clientes",
    singular: "cliente",
    descripcion: "Cartera de clientes y prospectos con su contacto principal.",
    ruta: "/clientes",
    orden: "razonSocial",
    busqueda: ["razonSocial", "rfc", "ciudad", "contacto"],
    campos: [
      { name: "razonSocial", label: "Razón social", type: "text", required: true },
      { name: "rfc", label: "RFC", type: "text" },
      { name: "ciudad", label: "Ciudad", type: "text" },
      { name: "segmento", label: "Segmento", type: "select", options: ["Industrial", "Comercial", "Automotriz", "Agroindustria", "Alimentos", "Construcción", "Otro"].map((v) => ({ value: v, label: v })) },
      { name: "contacto", label: "Contacto principal", type: "text" },
      { name: "telefono", label: "Teléfono", type: "text" },
      { name: "correo", label: "Correo", type: "email" },
      { name: "estatus", label: "Estatus", type: "select", required: true, options: [{ value: "cliente", label: "Cliente" }, { value: "prospecto", label: "Prospecto" }, { value: "inactivo", label: "Inactivo" }] },
    ] as Campo[],
    columnas: [
      { name: "razonSocial", label: "Cliente" },
      { name: "rfc", label: "RFC" },
      { name: "ciudad", label: "Ciudad" },
      { name: "segmento", label: "Segmento" },
      { name: "contacto", label: "Contacto" },
      { name: "estatus", label: "Estatus", formato: "estatus" },
    ] as Columna[],
  },
  operadores: {
    tabla: schema.operadores,
    modulo: "operadores" as Modulo,
    titulo: "Operadores",
    singular: "operador",
    descripcion: "Expediente de choferes, licencias y vigencias.",
    ruta: "/operadores",
    orden: "nombre",
    busqueda: ["nombre", "licencia", "telefono"],
    campos: [
      { name: "nombre", label: "Nombre completo", type: "text", required: true },
      { name: "licencia", label: "Número de licencia", type: "text" },
      { name: "licenciaVence", label: "Vigencia de licencia", type: "date" },
      { name: "telefono", label: "Teléfono", type: "text" },
      { name: "estatus", label: "Estatus", type: "select", required: true, options: [{ value: "disponible", label: "Disponible" }, { value: "en_viaje", label: "En viaje" }, { value: "descanso", label: "Descanso" }, { value: "baja", label: "Baja" }] },
      { name: "usuarioId", label: "Usuario para entrar a la app", type: "select", optionsFrom: "usuariosOperador" },
    ] as Campo[],
    columnas: [
      { name: "nombre", label: "Operador" },
      { name: "licencia", label: "Licencia" },
      { name: "licenciaVence", label: "Vence", formato: "fecha" },
      { name: "telefono", label: "Teléfono" },
      { name: "estatus", label: "Estatus", formato: "estatus" },
    ] as Columna[],
  },
  flotilla: {
    tabla: schema.unidades,
    modulo: "flotilla" as Modulo,
    titulo: "Flotilla",
    singular: "unidad",
    descripcion: "Tractocamiones y camiones de la empresa.",
    ruta: "/flotilla",
    orden: "numeroEconomico",
    busqueda: ["numeroEconomico", "placas", "marca", "modelo"],
    campos: [
      { name: "numeroEconomico", label: "Número económico", type: "text", required: true, placeholder: "U-100" },
      { name: "placas", label: "Placas", type: "text" },
      { name: "marca", label: "Marca", type: "text" },
      { name: "modelo", label: "Modelo", type: "text" },
      { name: "anio", label: "Año", type: "number" },
      { name: "kilometraje", label: "Kilometraje", type: "number" },
      { name: "poliza", label: "Póliza de seguro", type: "text" },
      { name: "polizaVence", label: "Vigencia de póliza", type: "date" },
      { name: "estatus", label: "Estatus", type: "select", required: true, options: ESTATUS_RECURSO },
    ] as Campo[],
    columnas: [
      { name: "numeroEconomico", label: "Unidad" },
      { name: "placas", label: "Placas" },
      { name: "marca", label: "Marca" },
      { name: "modelo", label: "Modelo" },
      { name: "anio", label: "Año" },
      { name: "kilometraje", label: "Km", formato: "numero" },
      { name: "estatus", label: "Estatus", formato: "estatus" },
    ] as Columna[],
  },
  remolques: {
    tabla: schema.remolques,
    modulo: "remolques" as Modulo,
    titulo: "Remolques y equipos",
    singular: "remolque",
    descripcion: "Cajas secas, refrigeradas, plataformas y dollys.",
    ruta: "/remolques",
    orden: "numero",
    busqueda: ["numero", "tipo", "placas"],
    campos: [
      { name: "numero", label: "Número", type: "text", required: true, placeholder: "R-200" },
      { name: "tipo", label: "Tipo", type: "select", options: ["Caja seca", "Caja refrigerada", "Plataforma", "Tolva", "Tanque", "Dolly"].map((v) => ({ value: v, label: v })) },
      { name: "placas", label: "Placas", type: "text" },
      { name: "capacidadTon", label: "Capacidad (ton)", type: "number", step: "0.01" },
      { name: "estatus", label: "Estatus", type: "select", required: true, options: ESTATUS_RECURSO },
    ] as Campo[],
    columnas: [
      { name: "numero", label: "Remolque" },
      { name: "tipo", label: "Tipo" },
      { name: "placas", label: "Placas" },
      { name: "capacidadTon", label: "Capacidad (ton)", formato: "numero" },
      { name: "estatus", label: "Estatus", formato: "estatus" },
    ] as Columna[],
  },
  usuarios: {
    tabla: schema.usuarios,
    modulo: "usuarios" as Modulo,
    titulo: "Usuarios",
    singular: "usuario",
    descripcion: "Personas con acceso al sistema y su rol.",
    ruta: "/usuarios",
    orden: "nombre",
    busqueda: ["nombre", "correo"],
    campos: [
      { name: "nombre", label: "Nombre", type: "text", required: true },
      { name: "correo", label: "Correo", type: "email", required: true },
      { name: "rol", label: "Rol", type: "select", required: true, options: [{ value: "admin", label: "Administrador" }, { value: "despacho", label: "Despacho" }, { value: "finanzas", label: "Finanzas" }, { value: "operador", label: "Operador" }] },
      { name: "password", label: "Contraseña (déjala vacía para no cambiarla)", type: "password" },
    ] as Campo[],
    columnas: [
      { name: "nombre", label: "Nombre" },
      { name: "correo", label: "Correo" },
      { name: "rol", label: "Rol", formato: "rol" },
      { name: "activo", label: "Activo" },
    ] as Columna[],
  },
} as const;

export type ClaveRecurso = keyof typeof RECURSOS;
