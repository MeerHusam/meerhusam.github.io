import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Header } from "./astra/Shared";
import { site } from "@/lib/site";
import { moonFrame } from "@/lib/sky";
import "./globals.css";
import "./orbit.css";

/* Google Fonts, cut down to what the site uses. Anek Latin: Latin letters, weights 400 to 500,
   widths 100 to 108. Amiri: only the letters of the one passage shown here. */
const anek = localFont({
  src: "../fonts/anek.woff2",
  variable: "--font-anek",
  weight: "400 500",
  declarations: [{ prop: "font-stretch", value: "100% 108%" }],
});
const amiri = localFont({ src: "../fonts/amiri.woff2", variable: "--font-amiri", preload: false });
const amiriQuran = localFont({ src: "../fonts/amiri-quran.woff2", variable: "--font-amiri-quran", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.name}` },
  description: site.description,
  alternates: { canonical: "./" },
  openGraph: { type: "website", siteName: site.name, url: "./" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f0f4f9" },
    { media: "(prefers-color-scheme: dark)", color: "#09132d" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${anek.variable} ${amiri.variable} ${amiriQuran.variable} antialiased`}
      suppressHydrationWarning // the script below sets data-theme and tonight's moon first
      style={{ "--moon": "url(/moon/15.webp)" } as React.CSSProperties}
    >
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `var r=document.documentElement,m=(location.pathname==='/'&&innerWidth<=800?'/astra/moon/':'/moon/')+${moonFrame}+'.webp',l=document.createElement('link');r.style.setProperty('--moon','url('+m+')');l.rel='preload';l.as='image';l.href=m;l.fetchPriority='high';document.head.append(l);try{var t=localStorage.theme;if(t=='day'||t=='night')r.dataset.theme=t;else if(location.pathname.startsWith('/astra/c')||!location.pathname.startsWith('/astra'))r.dataset.theme='night'}catch(e){}`,
          }}
        />
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:bg-bg focus:px-4 focus:py-2">
          Skip to the text
        </a>
        <Header subpage />
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
