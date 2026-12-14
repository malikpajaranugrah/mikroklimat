import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Monitoring Greenhouse Cabai Keriting — PPBC (LoRa)",
  description:
    "Dashboard monitoring mikroklimat greenhouse cabai keriting berbasis ESP32, LoRa Ra-02 433 MHz, dan Supabase.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
