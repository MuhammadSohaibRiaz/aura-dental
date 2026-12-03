"use client";

import { useWhatsAppUrl } from "@/components/whatsapp/whatsapp-context";
import { WhatsAppIcon } from "./icons";

export type WhatsAppButtonProps = {
  message?: string;
  label?: string;
  size?: "sm" | "md" | "lg";
  /** Show only the icon (label becomes the accessible name). */
  iconOnly?: boolean;
  className?: string;
};

const sizes = {
  sm: "h-9 px-3 text-sm gap-1.5",
  md: "h-11 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2",
};

export function WhatsAppButtonClient({
  message,
  label = "WhatsApp us",
  size = "md",
  iconOnly = false,
  className = "",
}: WhatsAppButtonProps) {
  const waUrl = useWhatsAppUrl();
  return (
    <a
      href={waUrl(message)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={iconOnly ? label : undefined}
      className={`inline-flex items-center justify-center rounded-full bg-whatsapp font-semibold text-white transition-colors hover:bg-whatsapp-hover ${
        iconOnly ? "size-11" : sizes[size]
      } ${className}`}
    >
      <WhatsAppIcon className={size === "lg" ? "size-5" : "size-[1.125rem]"} />
      {iconOnly ? null : <span>{label}</span>}
    </a>
  );
}
