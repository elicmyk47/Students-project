# Jak aplikace funguje

Průvodce kódem – co kde je a jak spolu jednotlivé části mluví. Hodí se k učení
i k vysvětlování projektu vedoucí práce.

## Velký obrázek

```
 Prohlížeč (React)  ──HTTP──▶  Next.js server  ──Prisma──▶  Databáze (SQLite soubor prisma/dev.db)
                                     │
                                     └──▶ Google (přihlášení, NextAuth)
```

- **Next.js** je framework, ve kterém je frontend (to, co vidí uživatel) i backend
  (server, který čte databázi) v jednom projektu.
- **React** skládá stránky z komponent – malých znovupoužitelných kousků UI (např. `Avatar`).
- **Prisma** je knihovna pro práci s databází. Místo psaní SQL píšeš
  `db.user.findMany({ where: { isTutor: true } })`.
- **NextAuth** řeší přihlášení přes Google a pamatuje si, kdo je přihlášený (cookie).
- **Tailwind CSS** – vzhled se píše přímo do třídy prvku: `className="rounded-xl bg-indigo-600"`.

## Každá složka = jedna adresa

V Next.js určuje adresu stránky složka v `src/app/`:

| Soubor | Adresa | Co dělá |
|---|---|---|
| `src/app/page.tsx` | `/` | úvodní stránka |
| `src/app/prihlaseni/page.tsx` | `/prihlaseni` | přihlášení |
| `src/app/profil/page.tsx` | `/profil` | volba role a úprava profilu |
| `src/app/doucovatele/page.tsx` | `/doucovatele` | seznam a hledání doučovatelů |
| `src/app/doucovatele/[id]/page.tsx` | `/doucovatele/abc123` | profil jednoho doučovatele |
| `src/app/zpravy/page.tsx` | `/zpravy` | seznam konverzací |
| `src/app/zpravy/[id]/page.tsx` | `/zpravy/xyz789` | jeden chat |
| `src/app/layout.tsx` | (všude) | společný rámec – hlavička s menu |

`[id]` v názvu složky znamená proměnnou část adresy.

## Serverové a klientské komponenty

- **Serverové** (výchozí) běží na serveru, mohou rovnou číst databázi a do prohlížeče
  pošlou hotové HTML. Např. `doucovatele/page.tsx` načte doučovatele a vykreslí je.
- **Klientské** začínají řádkem `"use client"` a běží v prohlížeči. Používají se tam,
  kde je potřeba interakce – psaní do chatu (`Chat.tsx`), zaškrtávání v profilu
  (`ProfileForm.tsx`).

## Databáze – `prisma/schema.prisma`

| Tabulka | Co obsahuje |
|---|---|
| `User` | uživatel: e-mail, jméno, třída, text o sobě, dostupnost, role `isLearner` / `isTutor` |
| `Subject` | seznam předmětů (naplní se v `prisma/seed.ts`) |
| `TutorSubject` | které předměty doučovatel učí (vazba mezi `User` a `Subject`) |
| `Conversation` | konverzace mezi doučovaným a doučovatelem + kdy ji kdo naposled četl |
| `Message` | jedna zpráva: kdo, kdy, text |

Když schéma změníš, spusť `npm run db:migrate` – Prisma vytvoří migraci (SQL soubor
v `prisma/migrations/`) a upraví databázi. Data si můžeš prohlédnout v
`npm run db:studio` (otevře se tabulka v prohlížeči).

## Jak to běží – tři příklady

### 1. Přihlášení (`src/lib/auth.ts`)

1. Uživatel klikne na „Přihlásit se přes Google“.
2. Google ověří účet a vrátí e-mail.
3. Callback `signIn` zkontroluje, že e-mail končí na `@gymnaziumas.cz`. Pokud ne, odmítne ho.
4. Při prvním přihlášení se uživatel uloží do tabulky `User`.
5. Protože ještě nemá roli, pošle ho aplikace na `/profil?vitejte=1`.

Funkce `requireOnboardedUser()` v `src/lib/session.ts` hlídá na každé stránce, že je
uživatel přihlášený a má roli.

### 2. Uložení profilu (`src/app/profil/actions.ts`)

Formulář volá **server action** `updateProfile` – funkci, která běží na serveru, i když
ji spouští tlačítko v prohlížeči. Zkontroluje údaje (aspoň jedna role, doučovatel musí
mít předmět…) a uloží je. Chybu vrátí zpět do formuláře.

### 3. Chat (`src/app/zpravy/[id]/Chat.tsx` + `src/app/api/conversations/[id]/messages/route.ts`)

- **Odeslání:** `POST /api/conversations/{id}/messages` uloží zprávu.
- **Příjem:** prohlížeč se každé 4 sekundy zeptá `GET …/messages?after=<čas poslední zprávy>`,
  jestli nepřišlo něco nového (tzv. *polling*).
- **Nepřečtené:** u konverzace se ukládá, kdy ji každý naposledy otevřel. Je-li poslední
  zpráva od druhého novější, je nepřečtená → tečka v seznamu a číslo v menu.
- **Bezpečnost:** server vždy ověří, že se ptá jeden z účastníků konverzace. Kdokoli jiný
  dostane chybu 404.

## Kam sáhnout, když chceš…

| …změnit | soubor |
|---|---|
| seznam předmětů | `prisma/seed.ts`, pak `npm run setup` |
| ukázková data (demo) | `src/lib/demo-data.ts`, pak `npm run demo:reset` |
| texty a vzhled stránek | příslušný `page.tsx` ve složce `src/app/…` |
| hlavičku a menu | `src/components/Header.tsx`, `NavLinks.tsx` |
| povolenou e-mailovou doménu | `.env` → `SCHOOL_EMAIL_DOMAIN` |
| délky textů (bio, zprávy) | `src/lib/config.ts` → `LIMITS` |
