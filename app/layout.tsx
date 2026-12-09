import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import Wallpaper from "@/components/Wallpaper";
import UpdateChecker from "@/components/UpdateChecker";
import BootLoader from "@/components/BootLoader";
import "./globals.css";

const nunito = Nunito({ subsets: ["latin", "cyrillic"], weight: ["400", "600", "700", "800"] });

export const metadata: Metadata = {
  title: "Какалендар",
  description: "Трекер походів у туалет",
  appleWebApp: { capable: true, title: "Какалендар", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#fff5f8",
  // Tell Chrome from the first byte that the page is light-only, so it neither
  // paints a dark canvas before the page shows up nor auto-darkens the app.
  colorScheme: "only light",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body className={nunito.className}>
        <Wallpaper />
        {children}
        <UpdateChecker />
        <BootLoader />
      </body>
    </html>
  );
}
