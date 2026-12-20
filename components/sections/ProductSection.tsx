

import Image from "next/image";
import AppText from "../ui/AppText";
import { PropsProduct } from "@/interfaces/Products";
import BackButton from "../ui/BackButton";
import { Metadata } from "next";
import { getProductById } from "@/lib/products/queries";



export async function generateMetadata({ params }: PropsProduct): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(Number(id));
  if (!product) {
    return {
      title: "Producto no encontrado",
      description: "Este producto no está disponible en Cerería San Pedro.",
    };
  }

  return {
    title: product.nombre,
    description: product.descripcion || `Detalles del producto ${product.nombre} de Cerería San Pedro`,
    openGraph: {
      title: `${product.nombre} | Cerería San Pedro`,
      description: product.presentacion
        ? `${product.presentacion} — ${product.descripcion}`
        : product.descripcion,
      images: [
        {
          url: product.imagen_url,
          width: 800,
          height: 800,
          alt: product.nombre,
        },
      ],
    },
  };
}

const ProductSection = async ({ params }: PropsProduct) => {
  const { id } = await params;
  const product = await getProductById(Number(id));

  console.log("Se cargo:", product?.nombre, "con id:", product?.id);
  return (
    <div>
      <div>
        {product ? (
          <div className="flex flex-col items-center justify-center gap-4 p-4 rounded-lg shadow-md bg-surface-raised border border-default">
            <AppText variant="h2">{product.nombre}</AppText>
            <Image src={product.imagen_url} alt={product.nombre} width={400} height={400} className='aspect-square object-cover rounded-t-xl' />

            <AppText variant="h3">Referencia: {product.descripcion}</AppText>
            <AppText variant="h3">Presentación: {product.presentacion}</AppText>
            <AppText variant="h3">Precio: ${product.precio}</AppText>
            <BackButton nombre="Volver al catálogo" />

            <AppText variant="description" className="text-center px-4 md:px-20 lg:px-40">
              Deja que la luz de una vela transforme el ambiente convirtiendolo en un
              momento especial, un pequeño detalle puede aportar calidez, tranquilidad y armonía
              a tu espacio, creando ese ambiente perfecto para relajarte, compartir o simplemente
              disfrutar de unos minutos para ti.
            </AppText>
          </div>
        ) : (
          <p>Producto no encontrado</p>
        )}
      </div>
    </div>
  );
}

export default ProductSection