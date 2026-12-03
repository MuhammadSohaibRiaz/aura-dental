"use client";

import { createContext, use } from "react";
import { siteConfig, whatsappUrl } from "@/config/site";

/** Effective WhatsApp number (admin override from Settings, else site.ts). */
const WhatsAppContext = createContext<string>(siteConfig.contact.whatsappNumber);

export function WhatsAppProvider({
  number,
  children,
}: {
  number: string;
  children: React.ReactNode;
}) {
  return <WhatsAppContext value={number}>{children}</WhatsAppContext>;
}

/** Returns a builder for wa.me links using the effective number. */
export function useWhatsAppUrl(): (text?: string) => string {
  const number = use(WhatsAppContext);
  return (text?: string) => whatsappUrl(text, number);
}
