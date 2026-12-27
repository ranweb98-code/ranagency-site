import type { Metadata } from "next";
import { Anton, Geist_Mono, Heebo } from "next/font/google";
import { CurtainLoader } from "@/components/motion/curtain-loader";
import { LenisProvider } from "@/components/motion/lenis-provider";
import { ChatWidget } from "@/components/site/chat/chat-widget";
import { PrivacyNotice } from "@/components/site/privacy-notice";
import "../globals.css";

const rubik = Heebo({
  variable: "--font-rubik",
  subsets: ["hebrew", "latin"],
  weight: ["400", "500", "700", "800", "900"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const anton = Anton({
  variable: "--font-anton",
  subsets: ["latin"],
  weight: "400",
});

const SITE_URL = "https://napuch.co.il";
const SITE_TITLE = "נפוץ' — סוכן קולי לעסקים";
const SITE_DESCRIPTION =
  "סוכן AI קולי שעונה לשיחות הטלפון של העסק, מסווג לידים חמים וקרים וקובע תורים אוטומטית — הכל בדשבורד CRM אחד";

// The share card itself is src/app/opengraph-image.jpg (and its twitter
// twin), picked up by Next's file convention — which is also what fills in
// the image dimensions and type. metadataBase is what turns that into the
// absolute URL every scraper requires; without it Next falls back to the
// deployment's own vercel.app host, so a link shared from the custom domain
// would advertise an image on a different one.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  // One address per page, whichever domain it was reached through (the project
  // also answers on ranagency.online and *.vercel.app): tells search engines
  // which copy to rank.
  alternates: { canonical: "/" },
  applicationName: "נפוץ'",
  openGraph: {
    type: "website",
    siteName: "נפוץ'",
    locale: "he_IL",
    url: SITE_URL,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

/* Marks a tab that has already seen the intro curtain, so it plays once per
   session instead of on every navigation. Deliberately a raw parser-blocking
   <script> and not `next/script`: its strategies govern when an external file
   is fetched, and even `beforeInteractive` does not promise to run before the
   body paints — which is the entire job here. Inline and synchronous, this
   lands before the curtain markup below is even parsed, so the returning
   visitor never sees a frame of white. Keep the key in sync with
   SESSION_KEY in src/components/motion/curtain-loader.tsx. */
// Facts only — everything here is already on the page. It lets search engines
// tie the brand name to the site (the name is also an everyday Hebrew word, so
// without this the name alone says little).
const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "נפוץ'",
      alternateName: ["Napuch", "נפוץ סוכני AI"],
      url: SITE_URL,
      logo: `${SITE_URL}/apple-icon.png`,
      description: SITE_DESCRIPTION,
      areaServed: "IL",
      knowsLanguage: "he",
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "sales",
        email: "hello@napuch.co.il",
        telephone: "+972-50-361-0061",
        availableLanguage: "he",
        areaServed: "IL",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: "נפוץ'",
      inLanguage: "he-IL",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ],
}

const CURTAIN_SESSION_SCRIPT = `try{if(sessionStorage.getItem("napuch:curtain-seen")==="1"){document.documentElement.dataset.curtain="skip"}}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="he"
      dir="rtl"
      className={`${rubik.variable} ${geistMono.variable} ${anton.variable} h-full antialiased`}
    >
      <body className="site-canvas min-h-full flex flex-col">
        <script dangerouslySetInnerHTML={{ __html: CURTAIN_SESSION_SCRIPT }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }} />
        {/* Keyboard/screen-reader users otherwise have to tab through the
            entire floating nav pill on every single page before reaching
            real content — this jumps straight to #main-content. Hidden
            until focused (sr-only → visible), per standard skip-link
            practice, and required for WCAG 2.4.1 / Israeli Standard 5568. */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ran-text-on-light focus:px-5 focus:py-2.5 focus:text-sm focus:font-bold focus:text-white"
        >
          דלג לתוכן הראשי
        </a>
        <LenisProvider>
          <CurtainLoader />
          {children}
        </LenisProvider>
        <PrivacyNotice />
        {/* Only offered once a key is configured: a chat that can only say "unavailable" is worse than none. */}
        <ChatWidget available={Boolean(process.env.GEMINI_API_KEY)} />
      </body>
    </html>
  );
}
