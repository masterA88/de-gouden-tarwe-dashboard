import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "De Gouden Tarwe — Analytics Dashboard",
  description: "Dutch bakery chain analytics, powered by Supabase + Next.js",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
