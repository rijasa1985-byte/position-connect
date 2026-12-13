import { Truck } from "lucide-react";
import { FormLogin } from "./FormLogin";

export const metadata = { title: "Iniciar sesión" };

export default function Login() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_top,_#1e293b,_#020617_60%)] px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500 text-white"><Truck className="h-6 w-6" /></span>
          <div>
            <h1 className="text-xl font-bold text-white">Position Connect</h1>
            <p className="text-sm text-slate-400">Gestión de autotransporte</p>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-2xl">
          <FormLogin />
        </div>
      </div>
    </div>
  );
}
