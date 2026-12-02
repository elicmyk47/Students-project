"use client";

import { Icon } from "./Icon";

/** Přepínač světlého a tmavého režimu. Volba se pamatuje v cookie na rok (čte ji layout na serveru). */
export function ThemeToggle() {
  function toggle() {
    const dark = document.documentElement.classList.toggle("dark");
    document.cookie = `theme=${dark ? "dark" : "light"}; path=/; max-age=31536000; samesite=lax`;
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Přepnout tmavý režim"
      title="Přepnout tmavý režim"
      className="shrink-0 rounded-lg p-2 text-slate-500 hover:bg-slate-100 md:order-2"
    >
      {/* Ikona podle aktuálního režimu – řeší CSS, takže nevzniká rozdíl mezi serverem a prohlížečem. */}
      <Icon name="moon" className="h-5 w-5 dark:hidden" />
      <Icon name="sun" className="hidden h-5 w-5 dark:block" />
    </button>
  );
}
