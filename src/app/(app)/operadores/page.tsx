import { ListaRecurso } from "@/components/PaginasRecurso";

export const metadata = { title: "Operadores" };

export default async function Pagina({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  return <ListaRecurso clave="operadores" q={q} />;
}
