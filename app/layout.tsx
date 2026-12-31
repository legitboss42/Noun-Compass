import { ActivityPing } from "@/components/activity-ping";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import { Suspense } from "react";
import { BackToTopButton } from "@/components/back-to-top-button";
import { AdSenseAutoAds } from "@/components/adsense-auto-ads";
import { MobileBottomNavigation } from "@/components/homepage/home-interactions";
import { ScrollReset } from "@/components/scroll-reset";
import { RevenueEventFromAuthMarker } from "@/components/revenue-event";
import { Footer, Header } from "@/components/site-shell";
import { site } from "@/data/site";
import { EDITORIAL_PROFILE_URL } from "@/lib/editorial";
import "./globals.css";
import "./sitewide.css";

const manrope = localFont({
  src: "./fonts/Manrope-latin-variable.woff2",
  variable: "--font-body",
  weight: "200 800",
  display: "swap",
});
const sora = localFont({
  src: "./fonts/Sora-latin-variable.woff2",
  variable: "--font-display",
  weight: "100 800",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: site.url },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: [{ url: "/images/brand/favicon.png", type: "image/png", sizes: "64x64" }],
    apple: [{ url: "/images/brand/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: ["/images/brand/favicon.png"],
  },
  authors: [{ name: "NOUN Compass Editorial Team", url: EDITORIAL_PROFILE_URL }],
  creator: "NOUN Compass",
  publisher: "NOUN Compass",
  openGraph: { siteName: site.name, type: "website", locale: "en_NG", images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "NOUN Compass" }] },
  twitter: { card: "summary_large_image", images: ["/twitter-image"] },
};

export const viewport: Viewport = {
  // The design system is light-only, so opt out of Android Chrome's forced
  // "auto dark theme" instead of letting it invert panels and brand colours.
  colorScheme: "only light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const googleAnalyticsId = "G-TVWNP6J0GF";
  const scrollResetBootstrap = `(() => {
  const reset = () => {
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    window.scrollTo(0, 0);
    requestAnimationFrame(() => {
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      window.scrollTo(0, 0);
      requestAnimationFrame(() => {
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
        window.scrollTo(0, 0);
      });
    });
  };

  if ("scrollRestoration" in window.history) {
    window.history.scrollRestoration = "manual";
  }

  reset();
  window.addEventListener("pageshow", reset);
  window.addEventListener("load", reset);
  window.addEventListener("beforeunload", reset);
  window.addEventListener("pagehide", reset);
})();`;
  const analyticsLoader = `window.addEventListener('load', () => {
  const bootAnalytics = () => {
    if (window.__nounCompassAnalyticsLoaded) return;
    window.__nounCompassAnalyticsLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(){window.dataLayer.push(arguments);};
    window.gtag('js', new Date());
    window.gtag('config', '${googleAnalyticsId}');
    const script = document.createElement('script');
    script.src = 'https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}';
    script.async = true;
    document.head.appendChild(script);
  };

  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(() => window.setTimeout(bootAnalytics, 1500), { timeout: 4000 });
    return;
  }

  window.setTimeout(bootAnalytics, 3000);
});`;
  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    url: site.url,
    description: site.description,
    email: site.contactEmail,
    logo: `${site.url}/images/brand/nouncompass-icon-512.png`,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: site.contactEmail,
      availableLanguage: ["en"],
    },
  };
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: site.url,
    description: site.description,
    inLanguage: "en-NG",
    publisher: {
      "@type": "Organization",
      name: site.name,
      url: site.url,
      logo: `${site.url}/images/brand/nouncompass-icon-512.png`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: `${site.url}${site.searchPath}?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
  return <html lang="en" className={`${manrope.variable} ${sora.variable}`}><head><meta name="google-adsense-account" content="ca-pub-4073948936216175" /><script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4073948936216175" crossOrigin="anonymous" /><script defer src="https://analytics.webgrowth.tech/script.js" data-website-id="e066f730-a9e2-46dd-9d51-25fb9718e17f" /><Script id="scroll-reset-bootstrap" strategy="beforeInteractive">{scrollResetBootstrap}</Script><Script id="google-analytics-loader" strategy="afterInteractive">{analyticsLoader}</Script></head><body><Suspense fallback={null}><AdSenseAutoAds /><ScrollReset /><RevenueEventFromAuthMarker /><ActivityPing /></Suspense><a className="skip-link" href="#main-content">Skip to content</a><div data-public-header><Header /></div>{children}<BackToTopButton /><div data-public-footer><Footer /></div><div data-public-mobile-bottom><MobileBottomNavigation /></div><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(website) }} /></body></html>;
}
