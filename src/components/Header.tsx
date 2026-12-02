import Link from "next/link";
import { isAdminEmail } from "@/lib/config";
import { countUnread } from "@/lib/conversations";
import { countPendingProposals } from "@/lib/schedule";
import { getCurrentUser } from "@/lib/session";
import { NavLinks } from "./NavLinks";
import { Logo } from "./SchoolLogo";
import { SignOutButton } from "./SignOutButton";
import { ThemeToggle } from "./ThemeToggle";

export async function Header() {
  const user = await getCurrentUser();
  const [unread, pending] = user
    ? await Promise.all([countUnread(user.id), countPendingProposals(user.id)])
    : [0, 0];

  return (
    <header className="sticky top-0 z-10 border-t-4 border-b border-t-brand-500 border-b-slate-200 bg-white">
      {/* Na mobilu je menu dole (viz NavLinks), v hlavičce zůstane logo a odhlášení. */}
      <div className="mx-auto flex h-14 max-w-5xl items-center gap-x-4 px-4 md:h-16">
        <Link href="/" className="mr-auto md:mr-0" aria-label="Doučování – Gymnázium Aš">
          <Logo />
        </Link>
        <ThemeToggle />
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
