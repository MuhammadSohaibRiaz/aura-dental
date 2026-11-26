import Image from "next/image";
import type { ImageRef } from "@/lib/catalog/types";

type Props = {
  image: ImageRef;
  sizes: string;
  preload?: boolean;
  className?: string;
};

/** Square product image. Placeholder SVGs are served as-is; photos go through next/image. */
export function ProductImage({ image, sizes, preload, className = "" }: Props) {
  return (
    <Image
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      sizes={sizes}
      preload={preload}
      quality={75}
      className={`aspect-square h-auto w-full object-contain ${className}`}
    />
  );
}
