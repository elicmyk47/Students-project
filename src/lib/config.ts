// Doména školních e-mailů, kterými se lze přihlásit.
export const SCHOOL_DOMAIN = process.env.SCHOOL_EMAIL_DOMAIN ?? "gymnaziumas.cz";

// Testovací přihlášení bez Googlu – jen pro lokální vývoj.
export const DEV_LOGIN_ENABLED =
  process.env.DEV_LOGIN === "true" && process.env.NODE_ENV !== "production";

export function isSchoolEmail(email: string | null | undefined): email is string {
  return !!email && email.toLowerCase().endsWith(`@${SCHOOL_DOMAIN}`);
}

export const LIMITS = {
  name: 80,
  grade: 20,
  bio: 1000,
  message: 2000,
};

// Kolik palců nahoru potřebuje doučovatel na odznak „Doporučeno“.
export const RECOMMENDED_THRESHOLD = 5;

// Správci (mohou označit učitele odznakem „Vyučující“): e-maily oddělené čárkou v ADMIN_EMAILS.
// Při vývoji je správcem i ukázkový účet „Správce“.
export const DEMO_ADMIN_EMAIL = `spravce@${SCHOOL_DOMAIN}`;

export function isAdminEmail(email: string) {
  const admins = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return admins.includes(email.toLowerCase()) || (DEV_LOGIN_ENABLED && email === DEMO_ADMIN_EMAIL);
}
