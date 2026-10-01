# Předvedení aplikace (cca 5 minut)

## Před schůzkou

1. `npm run demo:reset` – vrátí ukázková data do výchozího stavu (smaže i testovací účty,
   které sis vytvořil).
2. `npm run dev` a otevři <http://localhost:3000>.
3. Měj připravené druhé okno v anonymním režimu (Ctrl+Shift+N) – v něm budeš doučovatelka.

## Scénář

**1. Úvod a přihlášení** – `/prihlaseni`
- „Přihlašuje se školním Google účtem, jiné e-maily aplikace nepustí.“
- Pro předvedení klikni na ukázkový účet **Adam Král (doučovaný)**.

**2. Hledání doučovatele** – `/doucovatele`
- Klikni na filtr **Matematika** → zůstane Jana a Martin.
- Do hledání napiš `novakova` (bez diakritiky) → najde Janu Novákovou.

**3. Profil doučovatele**
- Otevři Janu: jméno, třída, předměty, text o sobě, kdy má čas.

**4. Chat**
- V menu svítí **Zprávy 1** – Jana odpověděla.
- Otevři konverzaci: Adam se představil, popsal problém a domluvili si termín
  (středa 14:15 v knihovně).

**5. Chat živě (dvě okna)**
- V anonymním okně se přihlas jako **Jana Nováková (doučovatelka)**.
- Jana vidí novou zprávu od Kláry z primy i konverzaci s Adamem.
- Jana napíše Adamovi zprávu → během pár sekund se objeví v Adamově okně.

**6. Role a profil** – `/profil`
- Ukaž, že si uživatel může roli kdykoli změnit, a doučovatel si vybírá předměty
  ze seznamu.
- Přihlas se jako **Kateřina Veselá** – má obě role (doučuje francouzštinu, sama hledá
  pomoc s chemií).

## Co říct o dalším postupu

Aplikace je postavená tak, aby šla dál rozšiřovat. Nápady na další měsíce:

- přihlášení přes skutečné školní Google účty (je připravené, chybí jen nastavit klíče u Googlu),
- nasazení na internet, aby ji mohli používat ostatní studenti,
- kalendář dostupnosti a rezervace termínů,
- hodnocení doučovatelů,
- upozornění e-mailem na novou zprávu.
