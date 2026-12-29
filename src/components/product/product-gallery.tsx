"use client";

import Image from "next/image";
import type { ImageRef } from "@/lib/catalog/types";
import { useProductImage } from "./product-image-context";

/** Main image + thumbnails. The first image is the LCP element, so it is preloaded. */
export function ProductGallery({ images }: { images: ImageRef[] }) {
  const { active, setActive } = useProductImage();
  const main = images[active] ?? images[0]!;

  return (
    <div>
      <div className="overflow-hidden rounded-[var(--radius-card)] border border-steel-200 bg-white">
        <Image
          src={main.src}
          alt={main.alt}
          width={main.width}
          height={main.height}
          sizes="(min-width: 1024px) 560px, 100vw"
          preload={active === 0}
          quality={85}
          className="aspect-square h-auto w-full object-contain"
        />
      </div>
      {images.length > 1 ? (
        <ul className="mt-3 grid grid-cols-5 gap-2">
          {images.map((img, i) => (
            <li key={img.src}>
              <button
                type="button"
                aria-label={`Show image ${i + 1} of ${images.length}`}
                aria-pressed={i === active}
                onClick={() => setActive(i)}
                className="block w-full overflow-hidden rounded-lg border border-steel-200 aria-pressed:border-accent-700"
              >
                <Image
                  src={img.src}
                  alt=""
                  width={img.width}
                  height={img.height}
                  sizes="96px"
                  className="aspect-square h-auto w-full object-contain"
                />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
