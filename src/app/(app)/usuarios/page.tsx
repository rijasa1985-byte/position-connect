import { ListaRecurso } from "@/components/PaginasRecurso";

export const metadata = { title: "Usuarios" };

export default async function Pagina({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  return <ListaRecurso clave="usuarios" q={q} />;
}
