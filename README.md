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
- **Dostupné termíny** – doučovatel si nastaví, kdy má během týdne čas.
- **Návrh doučování v chatu** – aplikace nabídne časy, kdy má doučovatel volno (a ani jeden
  z dvojice nemá jiné doučování); jedním klikem se vyplní návrh (předmět, datum, čas, téma,
  místo), druhá strana ho potvrdí nebo odmítne.
- **Opakované doučování** – návrh jde opakovat každý týden (např. každé úterý 6×); potvrzuje
  a ruší se celá série najednou.
- **Můj kalendář** – nejbližší doučování, týdenní přehled a návrhy čekající na odpověď.
- **Palec nahoru** – po doučování ho může dát doučovaný; nic negativního se nehodnotí.
- **Odznaky** – „Vyučující“ pro učitele školy (přidává správce) a „Doporučeno“ pro doučovatele
  s aspoň 5 palci nahoru.
- **Skupinové doučování** – doučovatel vypíše termín s počtem míst, ostatní se přihlásí.
  Každý doučovatel si volí, jestli doučuje jednotlivě, ve skupině, nebo obojí.
- **Tmavý režim** – přepínač v hlavičce; volba se pamatuje v prohlížeči.

## Technologie

- [Next.js 16](https://nextjs.org) (App Router, TypeScript) – frontend i server v jednom
- [Prisma](https://www.prisma.io) + SQLite (pro nasazení stačí přepnout na PostgreSQL)
- [NextAuth](https://next-auth.js.org) – přihlášení přes Google
- [Tailwind CSS](https://tailwindcss.com) – vzhled

## Spuštění na vlastním počítači

Potřebuješ jen [Node.js](https://nodejs.org) (verze LTS). Pak v terminálu ve složce projektu:

```bash
npm install        # stáhne knihovny (jen poprvé)
npm run setup      # vytvoří .env, databázi a ukázková data (jen poprvé)
npm run dev        # spustí aplikaci
```

Otevři <http://localhost:3000>. Aplikaci zastavíš v terminálu klávesami **Ctrl+C**.
Příště stačí jen `npm run dev`.

### Přihlášení při vývoji

Dokud není nastavené Google přihlášení, použij na přihlašovací stránce
**ukázkové účty** (jedním kliknutím) nebo si vytvoř vlastní testovací účet s libovolným
e-mailem `@gymnaziumas.cz`. Tohle přihlášení funguje jen lokálně (`DEV_LOGIN="true"` v `.env`).

### Užitečné příkazy

| Příkaz | Co dělá |
|---|---|
| `npm run dev` | spustí aplikaci |
| `npm run demo:reset` | vrátí ukázková data do výchozího stavu (smaže i testovací účty) |
| `npm run db:studio` | otevře databázi v prohlížeči – můžeš se podívat do tabulek |
| `npm run db:migrate` | po změně `prisma/schema.prisma` upraví databázi |

### Dokumentace

- [docs/JAK-TO-FUNGUJE.md](docs/JAK-TO-FUNGUJE.md) – jak je aplikace postavená, průvodce kódem
- [docs/DEMO.md](docs/DEMO.md) – scénář předvedení na schůzce
- [docs/PREDANI.md](docs/PREDANI.md) – pro spolupracovníka: jak projekt převzít a propojit s jinou aplikací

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

- Připomínky doučování (e-mail den předem)
- Výjimky v dostupnosti (např. „tento čtvrtek nemůžu“)
- E-mailová upozornění na nové zprávy
- Chat v reálném čase přes WebSockety (teď se nové zprávy načítají každé 4 s)
- Správa předmětů pro administrátora
