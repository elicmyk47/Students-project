import Link from "next/link";
import { isAdminEmail } from "@/lib/config";
import { countUnread } from "@/lib/conversations";
import { countPendingProposals } from "@/lib/schedule";
import { getCurrentUser } from "@/lib/session";
import { NavLinks } from "./NavLinks";
import { Logo } from "./SchoolLogo";
import { SignOutButton } from "./SignOutButton";

export async function Header() {
  const user = await getCurrentUser();
  const [unread, pending] = user
    ? await Promise.all([countUnread(user.id), countPendingProposals(user.id)])
    : [0, 0];

  return (
    <header className="sticky top-0 z-10 border-t-4 border-b border-t-brand-500 border-b-slate-200 bg-white/90 backdrop-blur">
      {/* Na mobilu je menu na samostatném řádku pod logem. */}
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 px-4 py-3 md:h-16 md:flex-nowrap md:py-0">
        <Link href="/" className="mr-auto md:mr-0" aria-label="Doučování – Gymnázium Aš">
          <Logo />
        </Link>
        {user && (
          <>
            <SignOutButton />
            <NavLinks badges={{ "/zpravy": unread, "/kalendar": pending }} isAdmin={isAdminEmail(user.email)} />
          </>
        )}
      </div>
    </header>
  );
}
