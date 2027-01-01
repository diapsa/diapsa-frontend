import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/organisms/Header";
import Footer from "@/components/organisms/Footer";
import PieSegunRuta from "@/components/organisms/PieSegunRuta";
import WhatsAppButton from "@/components/atoms/WhatsAppButton";
import ClarityAnalytics from "@/components/atoms/ClarityAnalytics";
import AdelantaEnlaces from "@/components/atoms/AdelantaEnlaces";
import ClicsWhatsApp from "@/components/atoms/ClicsWhatsApp";
import JsonLd, {
  organizationSchema,
  localBusinessSchema,
  createWebsiteSchema,
} from "@/components/atoms/JsonLd";
import { SITE_CONFIG } from "@/lib/constants";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  // La usan pocas páginas y ellas la piden solas: precargarla en todas le
  // quita lugar a la imagen principal.
  preload: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#002e46",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.baseUrl),
  title: {
    default: "Grupo DIAPSA | Mantenimiento Predictivo Industrial",
    template: "%s | DIAPSA",
  },
  description:
    "Empresa líder en mantenimiento predictivo industrial, monitoreo de condición y servicios de mantenimiento para México y Latinoamérica.",
  keywords: [
    "mantenimiento predictivo",
    "monitoreo de condición",
    "servicios de mantenimiento",
    "termografía infrarroja",
    "análisis de vibraciones",
    "ultrasonido industrial",
    "estudios eléctricos",
    "diagnóstico de maquinaria",
    "cámaras termográficas",
    "HIKMIKRO",
    "mantenimiento industrial México",
    "mantenimiento predictivo Latinoamérica",
    "monitoreo de condición Latinoamérica",
    "confiabilidad de equipos",
    "Grupo DIAPSA",
  ],
  authors: [{ name: "Grupo DIAPSA", url: SITE_CONFIG.baseUrl }],
  creator: "Grupo DIAPSA",
  publisher: "Grupo DIAPSA",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    type: "website",
    locale: "es_MX",
    url: SITE_CONFIG.baseUrl,
    siteName: "Grupo DIAPSA",
    title: "Grupo DIAPSA | Mantenimiento Predictivo Industrial",
    description:
      "Mantenimiento predictivo, monitoreo de condición y servicios de mantenimiento industrial para México y Latinoamérica.",
    images: [
      {
        url: SITE_CONFIG.defaultOgImage,
        width: 1200,
        height: 630,
        type: "image/jpeg",
        alt: "Grupo DIAPSA - Mantenimiento Predictivo Industrial",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@grupodiapsa",
    creator: "@grupodiapsa",
    title: "Grupo DIAPSA | Mantenimiento Predictivo Industrial",
    description:
      "Mantenimiento predictivo, monitoreo de condición y servicios de mantenimiento industrial para México y Latinoamérica.",
    images: [SITE_CONFIG.defaultOgImage],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: SITE_CONFIG.baseUrl,
  },
  manifest: "/manifest.json",
  // app/favicon.ico lo agrega Next. Estos salen del logotipo original.
  icons: {
    icon: [
      { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  category: "Industrial Services",

};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-MX">
      <head>
        <JsonLd data={organizationSchema} />
        <JsonLd data={localBusinessSchema} />
        <JsonLd data={createWebsiteSchema()} />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Header />
        {children}
        {/* En la página de IDAP el pie toma la identidad de la plataforma */}
        <PieSegunRuta>
          <Footer />
        </PieSegunRuta>
        <WhatsAppButton etiqueta="WhatsApp" />
        <ClarityAnalytics />
        <AdelantaEnlaces />
        <ClicsWhatsApp />
      </body>
    </html>
  );
}
