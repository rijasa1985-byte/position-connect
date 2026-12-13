import { FormCotizacion } from "../FormCotizacion";

export const metadata = { title: "Nueva cotización" };

export default async function Pagina({ searchParams }: { searchParams: Promise<{ cliente?: string }> }) {
  const { cliente } = await searchParams;
  return <FormCotizacion valores={cliente ? { clienteId: cliente, esquema: "por_viaje", estado: "borrador" } : undefined} />;
}
