import { useEffect, useState } from "react";
import { Gem } from "lucide-react";
import { safeImage, type Product } from "../../lib/store";
import { PreservedImage } from "../../components/PreservedImage";
export function ProductImage({
  product,
  index = 0,
}: {
  product: Product;
  index?: number;
}) {
  const [failed, setFailed] = useState(false),
    src = safeImage(product.images[index] || "");
  useEffect(() => setFailed(false), [src]);
  return src && !failed ? (
    <PreservedImage
      src={src}
      alt={product.name}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  ) : (
    <div className="photo-unavailable">
      <Gem size={32} />
      <span>Photograph unavailable</span>
      <small>Ask to view this piece in store.</small>
    </div>
  );
}
