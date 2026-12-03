import { whatsappUrl } from "@/config/site";
import { getSiteSettings } from "@/lib/catalog/queries";
import { WhatsAppIcon } from "./icons";
import type { WhatsAppButtonProps } from "./whatsapp-button-client";

const sizes = {
  sm: "h-9 px-3 text-sm gap-1.5",
  md: "h-11 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2",
};

/**
 * Server-rendered WhatsApp link (no client JS). Uses the effective number from
 * the cached site settings. Inside Client Components use WhatsAppButtonClient.
 */
export async function WhatsAppButton({
  message,
  label = "WhatsApp us",
  size = "md",
  iconOnly = false,
  className = "",
}: WhatsAppButtonProps) {
  const { whatsappNumber } = await getSiteSettings();
  return (
    <a
      href={whatsappUrl(message, whatsappNumber)}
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
