import type { Campo } from "./recursos";
import { ESQUEMA, TIPO_GASTO, ESTADO_COTIZACION } from "./formato";

const opciones = (m: Record<string, string | { label: string }>) =>
  Object.entries(m).map(([value, v]) => ({ value, label: typeof v === "string" ? v : v.label }));

export const CAMPOS_COTIZACION: Campo[] = [
  { name: "clienteId", label: "Cliente", type: "select", required: true, optionsFrom: "clientes" },
  { name: "esquema", label: "Esquema de cobro", type: "select", required: true, options: opciones(ESQUEMA) },
  { name: "origen", label: "Origen", type: "text", required: true, placeholder: "Monterrey, NL" },
  { name: "destino", label: "Destino", type: "text", required: true, placeholder: "Ciudad de México" },
  { name: "tipoCarga", label: "Tipo de carga", type: "text", placeholder: "Materia prima, refacciones…" },
  { name: "distanciaKm", label: "Distancia (km)", type: "number" },
  { name: "pesoTon", label: "Peso (ton)", type: "number", step: "0.01" },
  { name: "tarifa", label: "Tarifa al cliente (MXN, sin IVA)", type: "number", required: true, step: "0.01" },
  { name: "costoEstimado", label: "Costo estimado (MXN)", type: "number", step: "0.01" },
  { name: "vigencia", label: "Vigente hasta", type: "date" },
  { name: "estado", label: "Estado", type: "select", required: true, options: opciones(ESTADO_COTIZACION) },
  { name: "notas", label: "Notas y condiciones", type: "textarea" },
];

export const CAMPOS_VIAJE: Campo[] = [
  { name: "clienteId", label: "Cliente", type: "select", required: true, optionsFrom: "clientes" },
  { name: "tipoCarga", label: "Tipo de carga", type: "text" },
  { name: "origen", label: "Origen", type: "text", required: true },
  { name: "destino", label: "Destino", type: "text", required: true },
  { name: "salidaProgramada", label: "Salida programada", type: "datetime", required: true },
  { name: "llegadaEstimada", label: "Llegada estimada", type: "datetime" },
  { name: "distanciaKm", label: "Distancia (km)", type: "number" },
  { name: "pesoTon", label: "Peso (ton)", type: "number", step: "0.01" },
  { name: "tarifa", label: "Tarifa (MXN, sin IVA)", type: "number", required: true, step: "0.01" },
  { name: "unidadId", label: "Unidad", type: "select", optionsFrom: "unidades" },
  { name: "remolqueId", label: "Remolque", type: "select", optionsFrom: "remolques" },
  { name: "operadorId", label: "Operador", type: "select", optionsFrom: "operadores" },
  { name: "notas", label: "Instrucciones para el operador", type: "textarea" },
];

export const CAMPOS_GASTO: Campo[] = [
  { name: "tipo", label: "Tipo", type: "select", required: true, options: opciones(TIPO_GASTO) },
  { name: "monto", label: "Monto (MXN)", type: "number", required: true, step: "0.01" },
  { name: "litros", label: "Litros (solo diésel)", type: "number", step: "0.01" },
  { name: "fecha", label: "Fecha", type: "date", required: true },
  { name: "descripcion", label: "Descripción", type: "text", placeholder: "Caseta Palmillas, gasolinera…" },
];
