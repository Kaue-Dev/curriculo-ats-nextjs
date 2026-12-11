import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "Currículo ATS | Análise gratuita de currículo",
  description: "Envie seu currículo em PDF ou DOCX e receba uma nota estimada, um resumo e sugestões de revisão.",
  metadataBase: new URL(process.env.APP_ORIGIN || "https://curriculo-ats-nextjs.vercel.app"),
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: "Currículo ATS",
    title: "Currículo ATS | Avaliador de currículos com IA",
    description: "Experimente a análise com Google Gemini usando um currículo fictício e um checkout simulado.",
    images: [
      {
        url: "/curriculo-ats-capa.jpg",
        width: 1200,
        height: 627,
        alt: "Currículo ATS, avaliação de currículos com Google Gemini e prévia de um relatório.",
      },
    ],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={GeistSans.variable}>
      <body>{children}</body>
    </html>
  );
}
