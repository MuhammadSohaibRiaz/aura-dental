/**
 * Typed schema.org JSON-LD builders. Rules (CLAUDE.md, SEO):
 *  - Only facts we have: no aggregateRating/review, no invented shipping or
 *    return policy, no placeholder art as product images.
 *  - Offers only when a real price exists ("Request quote" items have none).
 *  - LocalBusiness only when a real street address is configured.
 */
import { absoluteUrl, isFilled, siteConfig } from "@/config/site";
import type { Category, Faq, Kit, Product, StockStatus } from "@/lib/catalog/types";
import { publicSku } from "@/lib/catalog/sku";
import { senToDecimal } from "@/lib/utils/money";

type Json = Record<string, unknown>;

const ORG_ID = absoluteUrl("/#organization");
const SITE_ID = absoluteUrl("/#website");

const AVAILABILITY: Record<StockStatus, string> = {
  in_stock: "https://schema.org/InStock",
  low: "https://schema.org/LimitedAvailability",
  preorder: "https://schema.org/PreOrder",
  out: "https://schema.org/OutOfStock",
};

/** Prices are reviewed in the admin; declare them valid for a year from the last update. */
function priceValidUntil(updatedAt: string): string {
  const d = new Date(updatedAt);
  d.setUTCFullYear(d.getUTCFullYear() + 1);
  return d.toISOString().slice(0, 10);
}

/** Return policy, only once a return window is configured (site.ts → shipping). */
function returnPolicy(): Json | undefined {
  const days = siteConfig.shipping.returnWindowDays;
  if (!days) return undefined;
  return {
    "@type": "MerchantReturnPolicy",
    applicableCountry: siteConfig.country,
    returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
    merchantReturnDays: days,
  };
}

export function organizationLd(whatsappDisplay: string): Json {
  const { contact, legal, social } = siteConfig;
  const sameAs = [social.instagram, social.facebook, social.tiktok].filter(isFilled);
  const hasAddress = isFilled(contact.address.street) && isFilled(contact.address.city);
  return {
    "@context": "https://schema.org",
    "@type": hasAddress ? ["Organization", "Store"] : "Organization",
    "@id": ORG_ID,
    name: siteConfig.name,
    ...(isFilled(legal.entityName) ? { legalName: legal.entityName } : {}),
    url: siteConfig.url,
    logo: absoluteUrl("/brand/logo.png"),
    ...(sameAs.length ? { sameAs } : {}),
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "sales",
        areaServed: siteConfig.country,
        availableLanguage: ["English"],
        ...(isFilled(whatsappDisplay) ? { telephone: whatsappDisplay.replace(/[^\d+]/g, "") } : {}),
        ...(isFilled(contact.email) ? { email: contact.email } : {}),
      },
    ],
    ...(hasAddress
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: contact.address.street,
            addressLocality: contact.address.city,
            addressRegion: contact.address.state,
            postalCode: contact.address.postcode,
            addressCountry: siteConfig.country,
          },
        }
      : {}),
  };
}

export function websiteLd(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": SITE_ID,
    name: siteConfig.name,
    url: siteConfig.url,
    inLanguage: siteConfig.locale,
    publisher: { "@id": ORG_ID },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${absoluteUrl("/search")}?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbLd(items: { name: string; href?: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      ...(c.href ? { item: absoluteUrl(c.href) } : {}),
    })),
  };
}

export function itemListLd(name: string, items: { name: string; href: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: absoluteUrl(it.href),
      name: it.name,
    })),
  };
}

/** Only for genuine FAQs that are visible on the page. */
export function faqLd(faqs: Faq[]): Json | null {
  if (!faqs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

/** Buying guide. Author is the organisation; a reviewer only when a real one is named. */
export function articleLd(a: {
  title: string;
  description: string;
  path: string;
  published: string;
  updated: string;
  reviewer?: { name: string; credentials: string };
}): Json {
  const url = absoluteUrl(a.path);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${url}#article`,
    headline: a.title.slice(0, 110),
    description: a.description,
    url,
    mainEntityOfPage: url,
    inLanguage: siteConfig.locale,
    datePublished: a.published,
    dateModified: a.updated,
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    ...(a.reviewer
      ? {
          reviewedBy: {
            "@type": "Person",
            name: a.reviewer.name,
            description: a.reviewer.credentials,
          },
        }
      : {}),
  };
}

/** Internal SKUs are never published. */
const skuLd = (sku: string): Json => (publicSku(sku) ? { sku } : {});

function offerFor(opts: {
  priceSen: number;
  stock: StockStatus;
  url: string;
  sku: string;
  updatedAt: string;
  name?: string;
}): Json {
  const policy = returnPolicy();
  return {
    "@type": "Offer",
    ...(opts.name ? { name: opts.name } : {}),
    ...skuLd(opts.sku),
    url: opts.url,
    price: senToDecimal(opts.priceSen),
    priceCurrency: siteConfig.currency,
    priceValidUntil: priceValidUntil(opts.updatedAt),
    availability: AVAILABILITY[opts.stock],
    itemCondition: "https://schema.org/NewCondition",
    seller: { "@id": ORG_ID },
    ...(policy ? { hasMerchantReturnPolicy: policy } : {}),
  };
}

export function productLd(p: Product, category: Category | null, path: string): Json {
  const url = absoluteUrl(path);
  const realImages = p.images.filter((i) => !i.isPlaceholder).map((i) => absoluteUrl(i.src));
  const description = (p.description ?? p.shortDescription ?? p.name).slice(0, 5000);

  const priced = p.variants
    .map((v) => ({ v, price: v.priceSen ?? p.priceSen }))
    .filter((x): x is { v: (typeof p.variants)[number]; price: number } => x.price !== null);

  let offers: Json | undefined;
  if (p.variants.length && priced.length) {
    const prices = priced.map((x) => x.price);
    offers = {
      "@type": "AggregateOffer",
      priceCurrency: siteConfig.currency,
      lowPrice: senToDecimal(Math.min(...prices)),
      highPrice: senToDecimal(Math.max(...prices)),
      offerCount: priced.length,
      availability: AVAILABILITY[p.stock],
      offers: priced.map(({ v, price }) =>
        offerFor({
          priceSen: price,
          stock: v.stock,
          url,
          sku: v.sku,
          updatedAt: p.updatedAt,
          name: v.label,
        }),
      ),
    };
  } else if (!p.variants.length && p.priceSen !== null) {
    offers = offerFor({
      priceSen: p.priceSen,
      stock: p.stock,
      url,
      sku: p.sku,
      updatedAt: p.updatedAt,
    });
  }

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: p.name,
    description,
    ...skuLd(p.sku),
    ...(publicSku(p.sku) ? { mpn: p.sku } : {}),
    ...(p.pattern ? { model: p.pattern } : {}),
    ...(p.brandMark ? { brand: { "@type": "Brand", name: p.brandMark } } : {}),
    ...(category ? { category: category.name } : {}),
    url,
    ...(realImages.length ? { image: realImages } : {}),
    ...(p.material ? { material: p.material } : {}),
    ...(offers ? { offers } : {}),
  };
}

export function kitLd(k: Kit, path: string): Json {
  const url = absoluteUrl(path);
  const realImages = k.images.filter((i) => !i.isPlaceholder).map((i) => absoluteUrl(i.src));
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}`,
    name: k.name,
    description: (k.description ?? k.shortDescription ?? k.name).slice(0, 5000),
    ...skuLd(k.sku),
    brand: { "@type": "Brand", name: siteConfig.brandMark },
    url,
    ...(realImages.length ? { image: realImages } : {}),
    ...(k.priceSen !== null
      ? {
          offers: offerFor({
            priceSen: k.priceSen,
            stock: k.stock,
            url,
            sku: k.sku,
            updatedAt: k.updatedAt,
          }),
        }
      : {}),
  };
}
