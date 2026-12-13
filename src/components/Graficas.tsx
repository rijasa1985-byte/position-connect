"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const AZUL = "#338ced";
const NARANJA = "#e76624";
const EJE = "#64748b";
const REJILLA = "#1e293b";

const compacto = (n: number) =>
  new Intl.NumberFormat("es-MX", { notation: "compact", maximumFractionDigits: 1 }).format(n);
const mxn = (n: number) =>
  new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 }).format(n);

function Globo({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs shadow-xl">
      <p className="mb-1 font-medium text-white">{label}</p>
      {payload.map((p) => (
        <p key={p.name} className="flex items-center gap-2 text-slate-300">
          <span className="h-2 w-2 rounded-sm" style={{ background: p.color }} /> {p.name}: <span className="font-medium text-white">{mxn(p.value)}</span>
        </p>
      ))}
    </div>
  );
}

export function IngresosGastos({ datos }: { datos: { mes: string; ingresos: number; gastos: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={datos} barGap={2} barCategoryGap="28%" margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid stroke={REJILLA} vertical={false} />
        <XAxis dataKey="mes" tick={{ fill: EJE, fontSize: 12 }} axisLine={{ stroke: REJILLA }} tickLine={false} />
        <YAxis tickFormatter={compacto} tick={{ fill: EJE, fontSize: 12 }} axisLine={false} tickLine={false} width={48} />
        <Tooltip content={<Globo />} cursor={{ fill: "rgba(148,163,184,0.08)" }} />
        <Legend iconType="square" iconSize={10} wrapperStyle={{ fontSize: 12, color: "#cbd5e1" }} />
        <Bar dataKey="ingresos" name="Ingresos" fill={AZUL} radius={[4, 4, 0, 0]} maxBarSize={28} />
        <Bar dataKey="gastos" name="Gastos" fill={NARANJA} radius={[4, 4, 0, 0]} maxBarSize={28} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function Ranking({ datos, nombre = "Utilidad" }: { datos: { nombre: string; valor: number }[]; nombre?: string }) {
  if (!datos.length) return <p className="py-10 text-center text-sm text-slate-500">Sin datos todavía.</p>;
  return (
    <ResponsiveContainer width="100%" height={Math.max(160, datos.length * 40)}>
      <BarChart data={datos} layout="vertical" margin={{ top: 0, right: 16, left: 0, bottom: 0 }} barCategoryGap="30%">
        <CartesianGrid stroke={REJILLA} horizontal={false} />
        <XAxis type="number" tickFormatter={compacto} tick={{ fill: EJE, fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis type="category" dataKey="nombre" width={150} tick={{ fill: "#cbd5e1", fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip content={<Globo />} cursor={{ fill: "rgba(148,163,184,0.08)" }} />
        <Bar dataKey="valor" name={nombre} fill={AZUL} radius={[0, 4, 4, 0]} maxBarSize={22} />
      </BarChart>
    </ResponsiveContainer>
  );
}
