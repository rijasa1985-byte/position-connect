import { EditarRecurso } from "@/components/PaginasRecurso";

export const metadata = { title: "Usuarios" };

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditarRecurso clave="usuarios" id={id} />;
}
