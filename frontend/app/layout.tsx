import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";
import "@/styles/bootstrap.min.css";
import "@/styles/brand.css";
import "@/styles/site.css";
import "@/styles/staff.css";
import "./globals.css";
import { AuthProvider } from "@/lib/auth/AuthContext";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  title: "FFMS | Rwanda Premier League",
  description: "Fixtures, results, standings and registrations for Rwandan football, in one place.",
  icons: {
    icon: "/image/logo-mark.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${poppins.variable}`} suppressHydrationWarning>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
