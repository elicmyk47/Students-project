import Link from "next/link";
import { countUnread } from "@/lib/conversations";
import { countPendingProposals } from "@/lib/schedule";
import { getCurrentUser } from "@/lib/session";
import { NavLinks } from "./NavLinks";
import { SignOutButton } from "./SignOutButton";

export async function Header() {
  const user = await getCurrentUser();
  const [unread, pending] = user
    ? await Promise.all([countUnread(user.id), countPendingProposals(user.id)])
    : [0, 0];

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
      {/* Na mobilu je menu na samostatném řádku pod logem. */}
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 px-4 py-3 md:h-16 md:flex-nowrap md:py-0">
        <Link href="/" className="mr-auto flex items-center gap-2 font-semibold md:mr-0">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-500 text-slate-900">D</span>
          <span>Doučování</span>
        </Link>
        {user && (
          <>
            <SignOutButton />
            <NavLinks badges={{ "/zpravy": unread, "/kalendar": pending }} />
          </>
        )}
      </div>
    </header>
  );
}
