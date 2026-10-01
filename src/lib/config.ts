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
  availability: 300,
  message: 2000,
};
