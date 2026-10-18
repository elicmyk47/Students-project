import { redirect } from "next/navigation";
import { DEV_LOGIN_ENABLED, SCHOOL_DOMAIN } from "@/lib/config";
import { getCurrentUser } from "@/lib/session";
import { DemoLoginButtons, DevLoginForm, GoogleButton } from "./LoginButtons";

const ERRORS: Record<string, string> = {
  domena: `Přihlásit se lze jen školním e-mailem @${SCHOOL_DOMAIN}.`,
  AccessDenied: `Přihlásit se lze jen školním e-mailem @${SCHOOL_DOMAIN}.`,
  CredentialsSignin: `Zadej platný e-mail @${SCHOOL_DOMAIN}.`,
};

export default async function LoginPage({ searchParams }: PageProps<"/prihlaseni">) {
  if (await getCurrentUser()) redirect("/");
  const { error } = await searchParams;
  const errorMessage = typeof error === "string" ? (ERRORS[error] ?? "Přihlášení se nepovedlo, zkus to znovu.") : null;

  return (
    <div className="mx-auto max-w-sm py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="font-display text-xl">Přihlášení</h1>
        <p className="mt-2 text-sm text-slate-600">
          Použij svůj školní účet <strong>@{SCHOOL_DOMAIN}</strong>.
        </p>

        {errorMessage && (
          <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{errorMessage}</p>
        )}

        <div className="mt-6">
          <GoogleButton />
        </div>

        {DEV_LOGIN_ENABLED && (
          <div className="mt-8 border-t border-dashed border-slate-300 pt-6">
            <p className="mb-3 text-xs font-medium uppercase tracking-wide text-amber-600">
              Ukázkové účty (jen pro vývoj)
            </p>
            <DemoLoginButtons />
            <p className="mb-3 mt-6 text-xs font-medium uppercase tracking-wide text-amber-600">
              Nebo vlastní testovací účet
            </p>
            <DevLoginForm domain={SCHOOL_DOMAIN} />
          </div>
        )}
      </div>
    </div>
  );
}
