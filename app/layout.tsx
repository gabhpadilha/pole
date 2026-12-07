import type { Metadata, Viewport } from "next";
import { Anybody, Barlow, Yellowtail } from "next/font/google";
import { AppHeader } from "@/components/app-header";
import { BottomNav } from "@/components/bottom-nav";
import "./globals.css";

const anybody = Anybody({
  variable: "--font-anybody",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["wdth"],
});

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

/** A assinatura do primeiro nome na carta. */
const yellowtail = Yellowtail({
  variable: "--font-yellowtail",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Pole",
  description: "As vendas da equipe viram uma corrida.",
};

export const viewport: Viewport = {
  themeColor: "#0c0d10",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${anybody.variable} ${barlow.variable} ${yellowtail.variable} antialiased`}
    >
      <body className="floodlight min-h-dvh text-ink">
        <div className="mx-auto flex min-h-dvh max-w-md flex-col">
          <AppHeader />
          <main className="flex-1 px-4 pb-28">{children}</main>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
