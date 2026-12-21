import { fontVariables } from "@/lib/fonts";

import type { Metadata, Viewport } from "next";
import "../[locale]/globals.css";
import "./admin.css";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Sri Hari Traders admin" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#19372f" };

/** Admin root layout (A2: English UI). Separate from the public site's layout. */
export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="admin">{children}</body>
    </html>
  );
}
