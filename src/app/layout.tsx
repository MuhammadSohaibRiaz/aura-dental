import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { promoBarHeadScript } from "@/components/layout/promo-bar";
import { isFilled, siteConfig } from "@/config/site";
import { getSiteSettings } from "@/lib/catalog/queries";
import "./globals.css";

// Two families max (brief §5.1): Inter for body, Plus Jakarta Sans for headings.
const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const heading = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
  weight: ["600", "700"],
});

/** Search Console, Bing and Meta ownership tags (only those configured). */
function siteVerification(): Metadata["verification"] {
  const { googleSiteVerification, bingSiteVerification, metaDomainVerification } =
    siteConfig.analytics;
  const other: Record<string, string> = {};
  if (isFilled(bingSiteVerification)) other["msvalidate.01"] = bingSiteVerification;
  if (isFilled(metaDomainVerification))
    other["facebook-domain-verification"] = metaDomainVerification;
  const v = {
    ...(isFilled(googleSiteVerification) ? { google: googleSiteVerification } : {}),
    ...(Object.keys(other).length ? { other } : {}),
  };
  return Object.keys(v).length ? v : undefined;
}

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `Dental Instruments Malaysia | ${siteConfig.name}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  icons: {
    icon: [
      { url: "/brand/favicon.ico", sizes: "16x16 32x32 48x48" },
      { url: "/brand/aura9-icon.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/brand/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    locale: siteConfig.ogLocale,
  },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
  verification: siteVerification(),
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const { promoBar } = await getSiteSettings();
  return (
    <html
      lang={siteConfig.locale}
      data-accent={siteConfig.theme.accent}
      className={`${body.variable} ${heading.variable}`}
    >
      {promoBar ? (
        <head>
          <script dangerouslySetInnerHTML={{ __html: promoBarHeadScript(promoBar.id) }} />
        </head>
      ) : null}
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
