import type { Metadata } from "next";
import { Geist, Michroma } from "next/font/google";
import { cookies } from "next/headers";
import { Header } from "@/components/Header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext"],
});

// Široké písmo podobné nápisu v logu školy – pro logo a nadpisy.
const michroma = Michroma({
  variable: "--font-michroma",
  weight: "400",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "Doučování – Gymnázium Aš",
  description: "Najdi spolužáka z Gymnázia Aš, který ti pomůže s učením.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // Tmavý režim si prohlížeč pamatuje v cookie (nastavuje ThemeToggle), takže server
  // pošle stránku rovnou ve správném režimu – bez bliknutí a bez skriptu.
  const dark = (await cookies()).get("theme")?.value === "dark";

  return (
    <html
      lang="cs"
      className={`${geistSans.variable} ${michroma.variable} h-full antialiased ${dark ? "dark" : ""}`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <Header />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-24 pt-6 md:py-8">{children}</main>
      </body>
    </html>
  );
}
