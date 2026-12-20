import ProductSection, { generateMetadata } from "@/components/sections/ProductSection";
import { PropsProduct } from "@/interfaces/Products";

export { generateMetadata };

export default async function ProductPage({ params }: PropsProduct) {
  return (
    <div>
      <ProductSection params={params} />
    </div>
  );
}