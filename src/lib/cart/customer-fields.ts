/**
 * Customer form constants without Zod, so the cart store (loaded on every page
 * via the header badge) stays small. Validation lives in ./customer.ts.
 */
export const MALAYSIAN_STATES = [
  "Johor",
  "Kedah",
  "Kelantan",
  "Melaka",
  "Negeri Sembilan",
  "Pahang",
  "Perak",
  "Perlis",
  "Pulau Pinang",
  "Sabah",
  "Sarawak",
  "Selangor",
  "Terengganu",
  "W.P. Kuala Lumpur",
  "W.P. Labuan",
  "W.P. Putrajaya",
] as const;

export type CustomerDraft = {
  name: string;
  clinic: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  notes: string;
};

export const emptyCustomer: CustomerDraft = {
  name: "",
  clinic: "",
  city: "",
  state: "",
  phone: "",
  email: "",
  notes: "",
};
