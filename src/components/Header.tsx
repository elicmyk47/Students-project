import Link from "next/link";
import { countUnread } from "@/lib/conversations";
import { getCurrentUser } from "@/lib/session";
import { NavLinks } from "./NavLinks";
import { SignOutButton } from "./SignOutButton";

export async function Header() {
  const user = await getCurrentUser();
  const unread = user ? await countUnread(user.id) : 0;

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center gap-4 px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-600 text-white">D</span>
          <span className="hidden sm:inline">Doučování</span>
        </Link>
        {user && (
          <>
            <NavLinks unread={unread} />
            <SignOutButton />
          </>
        )}
      </div>
    </header>
  );
}
