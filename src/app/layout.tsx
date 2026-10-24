import type { Metadata } from "next";
import { Geist, Michroma } from "next/font/google";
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="cs" className={`${geistSans.variable} ${michroma.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <Header />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-24 pt-6 md:py-8">{children}</main>
      </body>
    </html>
  );
}
