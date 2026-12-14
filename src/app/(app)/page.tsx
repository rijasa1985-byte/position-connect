import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarClock, Truck, PackageCheck, Timer, TrendingUp, Wallet, Receipt, Gauge, Fuel, Route, ArrowRight } from "lucide-react";
import { datosDashboard } from "@/lib/dashboard";
import { requerirSesion } from "@/lib/session";
import { puede } from "@/lib/permisos";
import { ESTADO_VIAJE, fechaHora, mxn, num } from "@/lib/formato";
import { Encabezado, Tarjeta, Kpi, Etiqueta } from "@/components/ui";
import { IngresosGastos, Ranking } from "@/components/Graficas";

export const metadata = { title: "Dashboard" };
const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

export default async function Dashboard() {
  const s = await requerirSesion();
  if (!puede(s.rol, "dashboard")) redirect("/viajes");
  const { claves, ops, mes, gm, porMes, gastosPorMes, porCliente, porUnidad, proximos } = await datosDashboard(s);
  const serie = claves.map((clave) => ({
    mes: MESES[Number(clave.slice(5, 7)) - 1],
    ingresos: porMes.find((r) => r.mes === clave)?.total ?? 0,
    gastos: gastosPorMes.find((r) => r.mes === clave)?.total ?? 0,
  }));
  const utilidad = mes.ingresos - gm.total;
  const fechaLarga = new Intl.DateTimeFormat("es-MX", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "America/Mexico_City" }).format(new Date());

  return (
    <>
      <Encabezado seccion="En tiempo real" titulo="Dashboard ejecutivo" descripcion={fechaLarga.charAt(0).toUpperCase() + fechaLarga.slice(1)} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-5">
        <Kpi titulo="Viajes programados" valor={String(ops.programados)} icono={CalendarClock} tono="sky" />
        <Kpi titulo="En tránsito" valor={String(ops.transito)} icono={Truck} tono="orange" />
        <Kpi titulo="Entregados (mes)" valor={String(mes.entregados)} icono={PackageCheck} tono="emerald" />
        <Kpi titulo="Retrasados" valor={String(ops.retrasados)} icono={Timer} tono="rose" />
        <Kpi titulo="Ingresos del mes" valor={mxn(mes.ingresos)} detalle="viajes en curso y entregados" icono={Wallet} tono="sky" />
        <Kpi titulo="Gastos del mes" valor={mxn(gm.total)} icono={Receipt} tono="amber" />
        <Kpi titulo="Utilidad del mes" valor={mxn(utilidad)} detalle={mes.ingresos ? `${Math.round((utilidad / mes.ingresos) * 100)}% de margen` : undefined} icono={TrendingUp} tono="emerald" />
        <Kpi titulo="Km recorridos (mes)" valor={`${num(mes.km)} km`} icono={Gauge} tono="violet" />
        <Kpi titulo="Diésel (mes)" valor={`${num(gm.litros)} L`} detalle={gm.litros ? `${mxn(gm.diesel / gm.litros)} por litro` : undefined} icono={Fuel} tono="orange" />
        <Kpi titulo="Rendimiento" valor={gm.litros ? `${num(mes.km / gm.litros, 2)} km/L` : "—"} detalle="km del mes entre litros" icono={Route} tono="sky" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <Tarjeta className="p-5 lg:col-span-3">
          <h2 className="font-semibold text-white">Ingresos y gastos</h2>
          <p className="mb-4 text-xs text-slate-400">Últimos 6 meses, MXN sin IVA</p>
          <IngresosGastos datos={serie} />
        </Tarjeta>
        <Tarjeta className="lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
            <h2 className="font-semibold text-white">Viajes que requieren atención</h2>
            <Link href="/viajes" className="flex items-center gap-1 text-xs text-slate-400 hover:text-white">Ver todos <ArrowRight className="h-3 w-3" /></Link>
          </div>
          <ul className="divide-y divide-slate-800/70">
            {proximos.length === 0 && <li className="px-5 py-10 text-center text-sm text-slate-500">No hay viajes activos.</li>}
            {proximos.map((p) => (
              <li key={p.id}>
                <Link href={`/viajes/${p.id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-800/40">
                  <div className="min-w-0">
                    <p className="truncate text-sm text-white">{p.folio} · {p.origen} → {p.destino}</p>
                    <p className="truncate text-xs text-slate-500">{p.cliente} · {fechaHora(p.salida)}</p>
                  </div>
                  <Etiqueta clase={ESTADO_VIAJE[p.estado].clase}>{ESTADO_VIAJE[p.estado].label}</Etiqueta>
                </Link>
              </li>
            ))}
          </ul>
        </Tarjeta>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Tarjeta className="p-5">
          <h2 className="font-semibold text-white">Clientes más rentables</h2>
          <p className="mb-4 text-xs text-slate-400">Top 6 por utilidad acumulada (tarifa menos gastos)</p>
          <Ranking datos={[...porCliente]} />
        </Tarjeta>
        <Tarjeta className="p-5">
          <h2 className="font-semibold text-white">Unidades más rentables</h2>
          <p className="mb-4 text-xs text-slate-400">Top 6 por utilidad acumulada (tarifa menos gastos)</p>
          <Ranking datos={[...porUnidad]} />
        </Tarjeta>
      </div>
    </>
  );
}
