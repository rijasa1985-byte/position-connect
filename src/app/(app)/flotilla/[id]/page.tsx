import { EditarRecurso } from "@/components/PaginasRecurso";

export const metadata = { title: "Flotilla" };

export default async function Pagina({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <EditarRecurso clave="flotilla" id={id} />;
}
