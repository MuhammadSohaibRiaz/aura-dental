import Image from "next/image";
import Link from "next/link";
import type { ImageRef } from "@/lib/catalog/types";

/** Category tile: picture of its first product (whole instrument, never cropped), name and count. */
export function CategoryTile({
  name,
  href,
  count,
  image,
}: {
  name: string;
  href: string;
  count?: number;
  /** Real product photo; without one the tile shows text only. */
  image?: ImageRef;
}) {
  return (
    <Link
      href={href}
      prefetch={false}
      className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-steel-200 bg-white shadow-[var(--shadow-card)] transition-colors hover:border-accent-600"
    >
      {image ? (
        <Image
          src={image.src}
          alt=""
          width={image.width}
          height={image.height}
          sizes="(min-width: 1024px) 240px, (min-width: 640px) 30vw, 45vw"
          className="aspect-[16/10] w-full bg-white object-contain"
        />
      ) : null}
      <span className="flex flex-1 flex-col gap-0.5 p-3">
        <span className="text-sm leading-snug font-semibold text-steel-900 group-hover:text-accent-800">
          {name}
        </span>
        {count !== undefined ? (
          <span className="text-xs text-steel-600">
            {count > 0
              ? `${count} ${count === 1 ? "product" : "products"}`
              : "Ask for availability"}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
