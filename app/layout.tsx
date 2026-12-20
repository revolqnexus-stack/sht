import { fontVariables } from "@/lib/fonts";

import type { Metadata } from "next";
import "./globals.css";

// Temporary root layout. Replaced by app/[locale]/layout.tsx in task 0.6.
export const metadata: Metadata = {
  title: "Sri Hari Traders",
  description: "Books, stationery and school supplies in Proddatur.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={fontVariables}>
      <body>{children}</body>
    </html>
  );
}
