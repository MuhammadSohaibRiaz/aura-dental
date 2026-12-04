/**
 * Static navigation. Category links come from Supabase (src/lib/catalog);
 * `fallbackCategories` is used only when Supabase is not configured.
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

/** Mirrors scripts/sql/script_010_seed_categories.sql. */
export const fallbackCategories: { name: string; slug: string }[] = [
  { name: "Extraction Forceps", slug: "extraction-forceps" },
  { name: "Elevators & Luxators", slug: "elevators-luxators" },
  { name: "Periosteal Elevators & Raspatories", slug: "periosteal-elevators" },
  { name: "Bone Rongeurs, Chisels & Files", slug: "bone-surgery-instruments" },
  { name: "Implantology Instruments", slug: "implant-surgical-instruments" },
  { name: "Scalers & Curettes", slug: "scalers-curettes" },
  { name: "Probes & Explorers", slug: "probes-explorers" },
  { name: "Mouth Mirrors & Handles", slug: "mirrors" },
  { name: "Restorative & Filling Instruments", slug: "restorative-filling-instruments" },
  { name: "Amalgam Carvers & Instruments", slug: "amalgam-instruments" },
  { name: "Excavators & Cavity Preparation", slug: "excavators-cavity-preparation" },
  { name: "Cement Spatulas", slug: "cement-spatulas" },
  { name: "Orthodontic Pliers & Instruments", slug: "orthodontic-pliers-instruments" },
  { name: "Crown & Prosthetic Instruments", slug: "crown-prosthetic-instruments" },
  { name: "Needle Holders", slug: "needle-holders" },
  { name: "Surgical & Gum Scissors", slug: "surgical-scissors" },
  { name: "Tissue, Dressing & Haemostatic Forceps", slug: "tissue-dressing-forceps" },
  { name: "Retractors & Cheek Retractors", slug: "retractors" },
  { name: "Scalpel Handles", slug: "scalpel-handles" },
  { name: "Rubber Dam Clamps & Instruments", slug: "rubber-dam-instruments" },
  { name: "Matrix Retainers", slug: "matrix-retainers" },
  { name: "Impression Trays", slug: "impression-trays" },
  { name: "Instrument Trays", slug: "instrument-trays" },
  { name: "Dental Syringes & Chip Blowers", slug: "dental-syringes" },
  { name: "Lab Instruments (Wax, Plaster & Articulators)", slug: "lab-instruments" },
];
