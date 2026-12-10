import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import "./globals.css";

export const metadata: Metadata = {
  title: "Currículo ATS | Análise gratuita de currículo",
  description: "Envie seu currículo em PDF ou DOCX e receba uma nota estimada, um resumo e sugestões de revisão.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={GeistSans.variable}>
      <body>{children}</body>
    </html>
  );
}
