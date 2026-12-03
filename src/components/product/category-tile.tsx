import Image from "next/image";
import Link from "next/link";
import { placeholderImage } from "@/lib/catalog/images";

/** Category tile: line-art (or first product photo later), name and product count. */
export function CategoryTile({
  slug,
  name,
  href,
  count,
}: {
  slug: string;
  name: string;
  href: string;
  count?: number;
}) {
  const img = placeholderImage(slug, "");
  return (
    <Link
      href={href}
      prefetch={false}
      className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-steel-200 bg-white shadow-[var(--shadow-card)] transition-colors hover:border-accent-600"
    >
      <Image
        src={img.src}
        alt=""
        width={img.width}
        height={img.height}
        sizes="(min-width: 1024px) 240px, (min-width: 640px) 30vw, 45vw"
        className="aspect-[16/10] w-full bg-white object-cover object-[50%_25%]"
      />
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
