# Předání projektu – pro spolupracovníka

Tenhle soubor je pro každého, kdo do projektu přichází (a pro jeho AI asistenta – ChatGPT,
Gemini, Claude apod.). Popisuje, co aplikace umí, jak ji spustit, jak je postavená a jak ji propojit
s další aplikací.

Podrobnější průvodce kódem je v [JAK-TO-FUNGUJE.md](JAK-TO-FUNGUJE.md), scénář předvedení
v [DEMO.md](DEMO.md).

**Práce s ChatGPT:** nahraj mu celý zip projektu a napiš: *„Přečti si nejdřív docs/PREDANI.md
a drž se pravidel v něm.“* Upravené soubory pak vracej do stejné složky (stejné názvy a cesty),
ne jako nový projekt.

## Co to je

**Doučování – Gymnázium Aš** je webová aplikace, ve které si studenti Gymnázia Aš najdou
doučovatele mezi spolužáky, domluví se s ním v chatu a naplánují doučování v kalendáři.
Umí také skupinové doučování, palec nahoru po doučování, odznaky a tmavý režim. Celé
rozhraní je v češtině a je stavěné hlavně pro mobil.

## Spuštění na vlastním počítači

Potřeba je jen [Node.js](https://nodejs.org) (verze LTS). V terminálu ve složce projektu:

```bash
npm install        # stáhne knihovny (jen poprvé, ~1 minuta)
npm run setup      # vytvoří .env, databázi a ukázková data
npm run dev        # spustí aplikaci na http://localhost:3000
```

- Přihlášení při vývoji: na přihlašovací stránce jsou **ukázkové účty** (Adam = doučovaný,
  Jana = doučovatelka, Mgr. Pavel Beneš = učitel, Správce aplikace). Google přihlášení
  zatím není nastavené.
- Po stažení nové verze, která mění databázi, znovu `npm run setup`.
- **Windows:** před `npm run setup` vždy zastav běžící aplikaci (Ctrl+C), jinak skončí
  chybou EPERM (soubor je zamčený). V PowerShellu případně povol skripty:
  `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
- `npm run demo:reset` vrátí ukázková data do výchozího stavu.

## Technologie

| Co | Čím |
| --- | --- |
| Stránky i server | Next.js 16 (App Router), React 19, TypeScript |
| Vzhled | Tailwind CSS 4 |
| Databáze | SQLite přes Prisma 6 (pro nasazení stačí přepnout na PostgreSQL) |
| Přihlášení | NextAuth 4 – Google, jen e-maily `@gymnaziumas.cz` |

## Struktura

```
prisma/
  schema.prisma          datový model (tabulky)
  migrations/            změny databáze
  seed.ts                předměty a ukázková data
src/
  app/                   stránky – složka = adresa
    doucovatele/         seznam a profil doučovatele      /doucovatele, /doucovatele/[id]
    skupiny/             skupinové doučování               /skupiny, /skupiny/[id], /skupiny/nova
    zpravy/              konverzace a chat                 /zpravy, /zpravy/[id]
    kalendar/            můj kalendář, dostupné termíny    /kalendar, /kalendar/dostupnost
    profil/              můj profil a role                 /profil
    sprava/              správa (jen správce)              /sprava
    prihlaseni/          přihlášení                        /prihlaseni
    api/                 API pro chat a doučování
  components/            sdílené části (hlavička, menu, ikony, logo, odznaky…)
  lib/                   logika a pravidla (kdo co smí), práce s časem, databáze
scripts/setup.mjs        npm run setup
```

## Datový model (`prisma/schema.prisma`)

| Tabulka | Obsah |
| --- | --- |
| `User` | uživatel: e-mail (jedinečný), jméno, třída, role `isLearner` / `isTutor`, `isTeacher`, jak doučuje |
| `Subject`, `TutorSubject` | předměty a kdo je doučuje |
| `AvailabilitySlot` | volné časy doučovatele (den v týdnu + od–do) |
| `Conversation`, `Message` | chat mezi doučovaným a doučovatelem |
| `Lesson` | individuální doučování (stav, palec nahoru, `seriesId` u opakovaného) |
| `GroupSession`, `GroupParticipant` | skupinové doučování a kdo je přihlášený |

Uživatele mezi aplikacemi jednoznačně určuje **školní e-mail**.

## Stávající API

Všechna volání vyžadují přihlášeného uživatele této aplikace (cookie relace) a vrací JSON.

| Metoda a adresa | Co dělá |
| --- | --- |
| `GET /api/conversations/{id}/messages?after=<ISO čas>` | nové zprávy a stav doučování v konverzaci |
| `POST /api/conversations/{id}/messages` | pošle zprávu `{ "body": "…" }` |
| `POST /api/conversations/{id}/lessons` | návrh doučování `{ subjectId, date, time, duration, repeat, topic, place }` |
| `PATCH /api/lessons/{id}` | `{ "action": "accept" \| "decline" \| "cancel" \| "like" \| "unlike" }` |

Ostatní akce (profil, skupiny, správa) jsou server actions v souborech `actions.ts`
u jednotlivých stránek.

## Jak propojit s jinou aplikací

Podle toho, jak těsné propojení chcete – od nejjednoduššího:

1. **Odkazy mezi aplikacemi.** Každá aplikace dá do menu odkaz na tu druhou. Tady se
   menu upravuje v `src/components/NavLinks.tsx` (seznam `LINKS`). Nic dalšího není potřeba,
   jen se uživatel přihlašuje v každé aplikaci zvlášť.
2. **Sloučení do jedné aplikace (doporučeno).** Obrazovky druhé aplikace se přenesou jako
   nové stránky, např. `src/app/bazar/…`, její data jako nové tabulky do
   `prisma/schema.prisma` (s vazbou na `User`) a do menu přibude jedna položka. Výhoda:
   jedno přihlášení školním účtem, jedna databáze, jeden vzhled (barvy, tmavý režim,
   mobilní menu se použijí automaticky).
3. **Výměna dat přes API.** Pokud zůstanou dvě samostatné aplikace, které si mají posílat
   data, je potřeba nový endpoint v `src/app/api/…` chráněný klíčem (stávající API funguje
   jen pro přihlášené uživatele této aplikace). Uživatele spojujte podle školního e-mailu.

Společné přihlášení: obě aplikace by měly používat stejné ověření – školní Google účet
`@gymnaziumas.cz` (tady NextAuth, viz `src/lib/auth.ts`).

## Pravidla pro úpravy (i pro AI asistenty)

- **Neupravuj tuhle aplikaci jako novou** – měň existující soubory a drž se struktury výše.
- Next.js 16 má změny oproti starším verzím – viz `AGENTS.md` a dokumentace v
  `node_modules/next/dist/docs/`.
- Texty v rozhraní česky; časy vždy v českém pásmu přes `src/lib/time.ts`.
- Barvy jen přes stávající třídy (`bg-white`, `text-slate-…`, `bg-brand-500`, `text-on-brand`…),
  žádné pevné hex kódy – jinak nebude fungovat tmavý režim. Ikony přes `src/components/Icon.tsx`,
  žádné emoji.
- Kdo co smí, kontroluje vždy server (soubory v `src/lib/`), ne jen tlačítka.
- Po změně `prisma/schema.prisma`: `npm run db:migrate`.
- Před nahráním změn: `npm run lint` a `npm run build` musí projít.

## Spolupráce přes GitHub

- Projekt je na GitHubu (`elicmyk47/Students-project`). Nového člověka přidá majitel
  v **Settings → Collaborators**.
- Před prací vždy **Fetch / Pull**, po práci **Commit / Push** (např. v GitHub Desktop).
- Větší změnu dělej v samostatné větvi a slučuj přes pull request, ať se dá zkontrolovat.
