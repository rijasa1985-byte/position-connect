import { ListaRecurso } from "@/components/PaginasRecurso";

export const metadata = { title: "Remolques y equipos" };

export default async function Pagina({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  return <ListaRecurso clave="remolques" q={q} />;
}
