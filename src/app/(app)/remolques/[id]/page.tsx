import { EditarRecurso } from "@/components/PaginasRecurso";

export const metadata = { title: "Remolques y equipos" };

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditarRecurso clave="remolques" id={id} />;
}
