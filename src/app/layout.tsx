import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers/Providers";
import { Toaster } from "sonner";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ARCTIQ — Dressed for the Cold",
    template: "%s | ARCTIQ",
  },
  description:
    "Premium winter wear for those who refuse to compromise. Explore the Niti and Rami collections — crafted for the cold, designed for the bold.",
  keywords: ["ARCTIQ", "winter wear", "luxury outerwear", "Niti", "Rami", "premium fashion"],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://arctiq.com",
    siteName: "ARCTIQ",
    title: "ARCTIQ — Dressed for the Cold",
    description: "Premium winter wear. Niti & Rami collections.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="bg-[#0a0a0a] text-[#f5f0eb] antialiased">
        <Providers>
          {children}
        </Providers>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#111111",
              border: "1px solid #222222",
              color: "#f5f0eb",
              borderRadius: "2px",
              fontFamily: "var(--font-inter)",
              fontSize: "0.8rem",
              letterSpacing: "0.02em",
            },
          }}
        />
      </body>
    </html>
  );
}
