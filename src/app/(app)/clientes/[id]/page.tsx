import { EditarRecurso } from "@/components/PaginasRecurso";

export const metadata = { title: "Clientes" };

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditarRecurso clave="clientes" id={id} />;
}
