import Link from "next/link";
import { publicSku } from "@/lib/catalog/sku";
import type { ProductSummary } from "@/lib/catalog/types";
import { AddToCartButton } from "./add-to-cart-button";
import { Price } from "./price";
import { ProductImage } from "./product-image";
import { StockBadge } from "./stock-badge";

/** Grid card: image, name, pattern, price, stock, quick add. Works in server and client trees. */
export function ProductCard({ product, preload }: { product: ProductSummary; preload?: boolean }) {
  return (
    <article className="relative flex h-full flex-col rounded-[var(--radius-card)] border border-steel-200 bg-white p-3 shadow-[var(--shadow-card)] transition-colors hover:border-accent-600">
      <div className="overflow-hidden rounded-lg bg-steel-50">
        <ProductImage
          image={product.image}
          preload={preload}
          sizes="(min-width: 1280px) 280px, (min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
        />
      </div>
      <div className="mt-3 flex flex-1 flex-col gap-1">
        {product.pattern ? (
          <p className="text-xs font-semibold tracking-wide text-accent-700 uppercase">
            {product.pattern}
          </p>
        ) : null}
        <h3 className="text-sm leading-snug font-semibold text-steel-900">
          <Link href={product.href} className="after:absolute after:inset-0">
            {product.name}
          </Link>
        </h3>
        {publicSku(product.sku) ? (
          <p className="text-xs text-steel-600">SKU {product.sku}</p>
        ) : null}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <Price
            priceSen={product.priceSen}
            compareAtPriceSen={product.compareAtPriceSen}
            fromPrice={product.fromPrice}
            unit={product.priceUnit}
          />
          <StockBadge stock={product.stock} />
        </div>
      </div>
      {product.hasVariants ? (
        <Link
          href={product.href}
          className="relative z-10 mt-3 inline-flex h-10 items-center justify-center rounded-full border border-steel-300 text-sm font-semibold text-steel-800 hover:border-accent-700 hover:text-accent-800"
        >
          Choose option
        </Link>
      ) : (
        <AddToCartButton
          line={{ kind: product.kind, id: product.id, sku: product.sku }}
          trackItem={{
            id: product.id,
            sku: product.sku,
            name: product.name,
            priceSen: product.priceSen,
          }}
          disabled={product.stock === "out"}
          label={product.stock === "out" ? "Out of stock" : "Add to cart"}
          className="relative z-10 mt-3 h-10 text-sm"
        />
      )}
    </article>
  );
}
