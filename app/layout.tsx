import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Anybody, Archivo, Yellowtail } from "next/font/google";
import { AppHeader } from "@/components/app-header";
import { BottomNav, SideNav } from "@/components/bottom-nav";
import { getStoreName, isDemoMode, getMe, loadStore } from "@/lib/store";
import "./globals.css";

const anybody = Anybody({
  variable: "--font-anybody",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["wdth"],
});

/** A fonte da marca: larga (125%) nos títulos e normal no texto. */
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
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
  themeColor: "#000000",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${anybody.variable} ${archivo.variable} ${yellowtail.variable} antialiased`}
    >
      <body className="floodlight min-h-dvh text-ink">
        <div className="mx-auto flex min-h-dvh max-w-md flex-col lg:max-w-none lg:flex-row">
          <Suspense fallback={<div aria-hidden className="hidden lg:block lg:h-dvh lg:w-60 lg:shrink-0 lg:border-r lg:border-line/70 lg:bg-surface-1/75" />}>
            <StoreSideNav />
          </Suspense>
          <div className="flex min-w-0 flex-1 flex-col">
            <Suspense fallback={<AppHeader storeName="" />}>
              <StoreHeader />
            </Suspense>
            <main className="mx-auto w-full flex-1 px-4 pb-28 lg:max-w-6xl lg:px-8 lg:py-8 lg:pb-12">{children}</main>
          </div>
          <Suspense>
            <BottomNav />
          </Suspense>
        </div>
      </body>
    </html>
  );
}

async function StoreSideNav() {
  await loadStore();
  return <SideNav storeName={getStoreName()} showManagement={isDemoMode() || getMe()?.role === "gerente"} />;
}

async function StoreHeader() {
  await loadStore();
  return <AppHeader storeName={getMe() || isDemoMode() ? getStoreName() : ""} />;
}
