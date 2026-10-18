import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="font-display text-xl">Stránka nenalezena</h1>
      <p className="mt-2 text-slate-600">Tahle stránka neexistuje, nebo k ní nemáš přístup.</p>
      <Link href="/" className="mt-6 inline-block font-medium text-brand-800 hover:underline">
        Zpět na úvod
      </Link>
    </div>
  );
}
