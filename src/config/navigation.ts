/**
 * Static navigation. Category links are a Phase 1 stand-in: from Phase 2 the
 * header/footer read published categories from Supabase (src/lib/catalog) and
 * this list is only the fallback used if the catalogue is empty.
 */

export type NavLink = { label: string; href: string };

export const mainNav: NavLink[] = [
  { label: "Instruments", href: "/instruments" },
  { label: "Sets & Kits", href: "/kits" },
  { label: "Deals", href: "/deals" },
  { label: "Wholesale", href: "/wholesale" },
  { label: "Guides", href: "/guides" },
];

export const infoNav: NavLink[] = [
  { label: "About us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Clinic & bulk orders", href: "/wholesale" },
  { label: "Shipping & returns", href: "/shipping-returns" },
  { label: "PDF catalogue", href: "/catalogue" },
  { label: "Buying guides", href: "/guides" },
];

export const legalNav: NavLink[] = [
  { label: "Privacy notice", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

export const starterCategories: { name: string; slug: string }[] = [
  { name: "Extraction Forceps", slug: "extraction-forceps" },
  { name: "Elevators & Luxators", slug: "elevators-luxators" },
  { name: "Periosteal Elevators", slug: "periosteal-elevators" },
  { name: "Scalers & Curettes", slug: "scalers-curettes" },
  { name: "Restorative & Filling Instruments", slug: "restorative-filling-instruments" },
  { name: "Composite Instruments", slug: "composite-instruments" },
  { name: "Amalgam Instruments", slug: "amalgam-instruments" },
  { name: "Endodontic Instruments", slug: "endodontic-instruments" },
  { name: "Orthodontic Pliers & Instruments", slug: "orthodontic-pliers-instruments" },
  { name: "Implant & Surgical Instruments", slug: "implant-surgical-instruments" },
  { name: "Bone Grafting Instruments", slug: "bone-grafting-instruments" },
  { name: "Needle Holders", slug: "needle-holders" },
  { name: "Surgical Scissors", slug: "surgical-scissors" },
  { name: "Tissue & Dressing Forceps", slug: "tissue-dressing-forceps" },
  { name: "Retractors & Mouth Props", slug: "retractors-mouth-props" },
  { name: "Mirrors", slug: "mirrors" },
  { name: "Probes & Explorers", slug: "probes-explorers" },
  { name: "Impression Trays", slug: "impression-trays" },
  { name: "Matrix Systems & Bands", slug: "matrix-systems-bands" },
  { name: "Dental Syringes", slug: "dental-syringes" },
  { name: "Sterilisation Cassettes & Holloware", slug: "sterilisation-cassettes-holloware" },
  { name: "Lab Instruments (Wax & Plaster)", slug: "lab-instruments" },
];
