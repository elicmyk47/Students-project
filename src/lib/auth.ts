import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { db } from "@/lib/db";
import { DEV_LOGIN_ENABLED, LIMITS, SCHOOL_DOMAIN, isSchoolEmail } from "@/lib/config";

const providers: NextAuthOptions["providers"] = [
  GoogleProvider({
    clientId: process.env.GOOGLE_CLIENT_ID ?? "",
    clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    authorization: {
      // `hd` nabídne v Google přihlášení rovnou školní účty; skutečnou kontrolu
      // domény ale dělá callback `signIn` níže.
      params: { hd: SCHOOL_DOMAIN, prompt: "select_account" },
    },
  }),
];

if (DEV_LOGIN_ENABLED) {
  providers.push(
    CredentialsProvider({
      id: "dev",
      name: "Testovací přihlášení",
      credentials: {
        email: { label: "E-mail", type: "email" },
        name: { label: "Jméno", type: "text" },
      },
      authorize(credentials) {
        const email = credentials?.email?.trim().toLowerCase();
        if (!isSchoolEmail(email)) return null;
        const name = credentials?.name?.trim() || email.split("@")[0];
        return { id: email, email, name };
      },
    }),
  );
}

export const authOptions: NextAuthOptions = {
  providers,
  session: { strategy: "jwt" },
  pages: { signIn: "/prihlaseni", error: "/prihlaseni" },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (!isSchoolEmail(user.email)) return "/prihlaseni?error=domena";
      if (account?.provider === "google") {
        const googleProfile = profile as { email_verified?: boolean } | undefined;
        if (!googleProfile?.email_verified) return "/prihlaseni?error=domena";
      }

      // Uživatele založíme při prvním přihlášení.
      const email = user.email.toLowerCase();
      const name = (user.name || email.split("@")[0]).slice(0, LIMITS.name);
      await db.user.upsert({
        where: { email },
        update: { image: user.image ?? undefined },
        create: { email, name, image: user.image ?? null },
      });
      return true;
    },
    async jwt({ token, user }) {
      if (user?.email) {
        const dbUser = await db.user.findUnique({
          where: { email: user.email.toLowerCase() },
          select: { id: true },
        });
        token.uid = dbUser?.id;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user && token.uid) session.user.id = token.uid;
      return session;
    },
  },
};
