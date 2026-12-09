import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Source_Serif_4 } from "next/font/google";
import Link from "next/link";
import { BrandWordmark } from "@/components/brand-logo";
import { Header } from "@/components/header";
import { SITE_NAME } from "@/lib/taxonomy";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const sourceSerif = Source_Serif_4({
  variable: "--font-source-serif",
  subsets: ["latin"],
  axes: ["opsz"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: `${SITE_NAME} | The Engineering Reading List`,
    template: `%s · ${SITE_NAME}`,
  },
  description:
    "The 133 papers and engineering posts that shaped modern software, 9 step-by-step starter paths, and an hourly feed from 55 engineering teams.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef4f4" },
    { media: "(prefers-color-scheme: dark)", color: "#041214" },
  ],
};

// Default to drafting paper unless the reader chose dark.
const themeScript = `(function(){try{var t=localStorage.getItem('brogo:theme');if(t!=='light'&&t!=='dark'){t='light'}document.documentElement.dataset.theme=t}catch(e){}})()`;

const FOOTER_COLS = [
  {
    num: "01",
    heading: "Reading",
    links: [
      { label: "Overview", href: "/" },
      { label: "The Library", href: "/library" },
      { label: "30 Essentials", href: "/library?essential=true" },
      { label: "Latest Feed", href: "/latest" },
    ],
  },
  {
    num: "02",
    heading: "Starter Paths",
    links: [
      { label: "All 9 Paths", href: "/paths" },
      { label: "Distributed Systems", href: "/paths/distributed-systems" },
      { label: "LLMs & AI", href: "/paths/llms" },
      { label: "Databases", href: "/paths/databases" },
    ],
  },
  {
    num: "03",
    heading: "Editorial",
    links: [
      { label: "How We Choose", href: "/about" },
      { label: "55 Sources", href: "/sources" },
      { label: "Three-Pass Guide", href: "/about#passes" },
    ],
  },
  {
    num: "04",
    heading: "Local Shelf",
    links: [
      { label: "Saved Readings", href: "/saved" },
      { label: "Finished List", href: "/saved" },
      { label: "No Account Needed", href: "/about" },
    ],
  },
];

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${sourceSerif.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <Header />
        <main className="w-full flex-1">{children}</main>

        <footer className="relative isolate overflow-hidden bg-[#041214] pt-6 text-[#e8f2f3]">
          <div className="mx-auto max-w-[1296px] px-5 sm:px-10">
            <nav aria-label="Footer" className="grid grid-cols-2 gap-x-8 gap-y-12 lg:grid-cols-4">
              {FOOTER_COLS.map((col) => (
                <div key={col.num}>
                  <p className="border-b border-dashed border-white/20 pb-4 font-serif text-[18px] font-normal tracking-[-0.015em] text-white">
                    <span className="mr-1 tabular-nums">{col.num}</span> {col.heading}
                  </p>
                  <ul className="mt-5 space-y-3">
                    {col.links.map((l) => (
                      <li key={l.label}>
                        <Link
                          href={l.href}
                          className="hover-fade font-mono text-[12px] tracking-[0.14em] text-white/55 uppercase hover:text-[#aeeeda]"
                        >
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          {/* Etched wordmark with faint ledger code behind it */}
          <div aria-hidden className="relative mt-24 select-none sm:mt-32">
            <div className="pointer-events-none absolute inset-0 overflow-hidden font-mono text-[9px] leading-[1.9] tracking-[0.12em] text-white/[0.07] uppercase">
              {Array.from({ length: 12 }).map((_, i) => (
                <p key={i} className="whitespace-nowrap" style={{ marginLeft: `${(i * 37) % 160}px` }}>
                  {"SELECT * FROM canon WHERE lasted = TRUE ORDER BY depth ASC; // BG-2026-001 // READ → BUILD → GO DEEPER // 133 · 55 · 9 // ".repeat(4)}
                </p>
              ))}
            </div>
            <div className="relative mx-auto max-w-[1296px] px-5 sm:px-10">
              <svg width="0" height="0" className="absolute">
                <defs>
                  <linearGradient id="footer-word" gradientUnits="userSpaceOnUse" x1="22" y1="-754" x2="2319" y2="200">
                    <stop offset="0" stopColor="#e8f2f3" stopOpacity="0.07" />
                    <stop offset="0.6" stopColor="#e8f2f3" stopOpacity="0.1" />
                    <stop offset="1" stopColor="#aeeeda" stopOpacity="0.45" />
                  </linearGradient>
                </defs>
              </svg>
              <BrandWordmark fill="url(#footer-word)" ribbon="rgba(157,76,66,0.75)" className="block h-auto w-full" />
            </div>
          </div>

          <div className="relative mx-auto flex max-w-[1296px] flex-col justify-between gap-3 border-t border-dashed border-white/12 px-5 py-6 font-mono text-[10.5px] tracking-[0.12em] text-white/40 uppercase sm:flex-row sm:px-10">
            <span>© 2026 {SITE_NAME} · An engineering reading guide</span>
            <span>Stored in your browser · No account</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
