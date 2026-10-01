import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-bold">Stránka nenalezena</h1>
      <p className="mt-2 text-slate-600">Tahle stránka neexistuje, nebo k ní nemáš přístup.</p>
      <Link href="/" className="mt-6 inline-block font-medium text-indigo-600 hover:underline">
        Zpět na úvod
      </Link>
    </div>
  );
}
