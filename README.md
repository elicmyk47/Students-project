# Doučování

Webová aplikace, ve které si studenti gymnázia hledají doučování mezi sebou.
Doučovaný najde doučovatele podle předmětu, prohlédne si jeho profil a domluví se s ním v chatu.

## Funkce

- **Přihlášení školním Google účtem** – povolené jsou jen e-maily `@gymnaziumas.cz`.
- **Role** – doučovaný, doučovatel, nebo obojí; dají se kdykoli změnit v profilu.
- **Profil doučovatele** – jméno, třída, předměty, text o sobě a kdy má čas.
- **Hledání** – filtr podle předmětu a vyhledávání podle jména/předmětu (bez ohledu na diakritiku).
- **Chat** – jedna konverzace na dvojici doučovaný–doučovatel, nepřečtené zprávy v menu,
  nové zprávy se načítají automaticky.

## Technologie

- [Next.js 16](https://nextjs.org) (App Router, TypeScript) – frontend i server v jednom
- [Prisma](https://www.prisma.io) + SQLite (pro nasazení stačí přepnout na PostgreSQL)
- [NextAuth](https://next-auth.js.org) – přihlášení přes Google
- [Tailwind CSS](https://tailwindcss.com) – vzhled

## Spuštění

```bash
npm install
cp .env.example .env      # a doplň hodnoty
npm run db:migrate        # vytvoří databázi
npm run db:seed           # nahraje seznam předmětů
npm run db:demo           # (volitelně) přidá 3 ukázkové doučovatele
npm run dev
```

Aplikace poběží na <http://localhost:3000>.

### Přihlášení při vývoji

Bez nastaveného Google účtu lze použít **testovací přihlášení** (`DEV_LOGIN="true"` v `.env`):
na přihlašovací stránce stačí zadat libovolný e-mail `@gymnaziumas.cz`. V produkci se nikdy nezapne.

### Google přihlášení

1. V [Google Cloud Console](https://console.cloud.google.com/apis/credentials) vytvoř
   *OAuth client ID* typu *Web application*.
2. Jako *Authorized redirect URI* zadej `http://localhost:3000/api/auth/callback/google`
   (a později adresu nasazené aplikace).
3. Client ID a Secret vlož do `.env` (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`).

## Struktura projektu

```
prisma/
  schema.prisma          datový model (uživatelé, předměty, konverzace, zprávy)
  seed.ts                seznam předmětů a ukázková data
src/
  app/
    page.tsx             úvodní stránka
    prihlaseni/          přihlášení
    profil/              úprava profilu a volba role
    doucovatele/         seznam doučovatelů a detail profilu
    zpravy/              seznam konverzací a chat
    api/                 NextAuth a API pro zprávy
  components/            sdílené UI komponenty
  lib/                   databáze, přihlášení, pomocné funkce
```

## Možná rozšíření

- Strukturovaná dostupnost (kalendář po dnech a hodinách)
- Rezervace termínů doučování přímo v aplikaci
- Hodnocení doučovatelů
- E-mailová upozornění na nové zprávy
- Chat v reálném čase přes WebSockety (teď se nové zprávy načítají každé 4 s)
- Správa předmětů pro administrátora
