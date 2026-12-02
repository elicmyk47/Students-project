"use client";

import { signOut } from "next-auth/react";

export function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/" })}
      className="shrink-0 rounded-lg md:order-3 px-3 py-2 text-sm text-slate-500 hover:bg-slate-100"
    >
      Odhlásit
    </button>
  );
}
