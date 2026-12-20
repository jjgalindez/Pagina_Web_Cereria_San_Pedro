
import Catalog from '@/components/catalog/Catalog';

interface CatalogPageProps {
  searchParams: Promise<{ categoria?: string }>;
}

export default async function CatalogScreen({ searchParams }: CatalogPageProps) {
  const { categoria } = await searchParams;

  return <Catalog initialCategory={categoria} />;
}