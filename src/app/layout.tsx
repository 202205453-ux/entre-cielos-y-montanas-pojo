import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Bricolage_Grotesque, DM_Sans, Lora } from "next/font/google";
import { SITE_NAME } from "@/lib/edition";
import { StartupLoader } from "@/components/startup-loader";
import "./globals.css";

const sans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });
const serif = Lora({ variable: "--font-lora", subsets: ["latin"], style: ["normal", "italic"] });
const display = Bricolage_Grotesque({ variable: "--font-bricolage", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "La Sansi | Periódico de Pocona", template: "%s | La Sansi" },
  description: "La Sansi, periódico digital de Pocona, Cochabamba. Edición conmemorativa por los 120 años de historia municipal.",
  applicationName: SITE_NAME,
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-BO" className={`${sans.variable} ${serif.variable} ${display.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: "try{document.documentElement.dataset.theme=localStorage.getItem('sansi-theme')==='dark'?'dark':'light'}catch{}" }} /></head>
      <body><StartupLoader />{children}</body>
    </html>
  );
}
