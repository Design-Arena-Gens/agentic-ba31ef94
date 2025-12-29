import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Video Clipper - Buat Potongan Video dengan Caption & Subtitle",
  description: "AI agent untuk membuat potongan video dengan fitur caption, subtitle, dan editing otomatis",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
