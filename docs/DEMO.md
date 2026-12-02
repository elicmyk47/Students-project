# Předvedení aplikace (cca 10 minut)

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
- Ukaž **odznaky**: Jana má **Doporučeno** (5 palců nahoru), Mgr. Pavel Beneš je
  **Vyučující** (skutečný učitel) a doučuje jen ve skupině.
- Klikni na filtr **Matematika** → zůstane Jana, Martin a pan Beneš.
- Do hledání napiš `novakova` (bez diakritiky) → najde Janu Novákovou.

**3. Profil doučovatele**
- Otevři Janu: jméno, třída, předměty, text o sobě a **kdy má čas** (podle dnů v týdnu).

**4. Chat a návrh doučování**
- V menu svítí **Zprávy 1** – Jana odpověděla.
- Otevři konverzaci: Adam se představil a popsal problém. Jana mu poslala
  **návrh doučování** (karta: předmět, datum, čas, téma, místo).
- Klikni **Potvrdit** → karta zezelená a v chatu se objeví potvrzení.

**5. Navrhnout termín jedním klikem**
- Klikni na tlačítko s **kalendářem** vlevo od pole pro zprávu.
- Aplikace ukáže, **kdy má doučovatel volno** (podle jeho dostupných termínů
  a bez časů, kdy už má některý z nich jiné doučování).
- Klikni na nabídnutý čas → vyplní se datum a začátek. U **Opakování** vyber
  třeba „Každé pondělí, 4×“, napiš, co chceš probrat, a pošli návrh.
- V chatu je vidět i hotová série: Adam má s Petrem angličtinu **každý čtvrtek 4×**.

**6. Kalendář**
- **Kalendář** v menu: nejbližší doučování a týdenní přehled s volnými časy.
- Záložka **Dostupné termíny** (jen u doučovatele, např. Jana): tady si doučovatel
  nastaví, kdy má během týdne čas. Doučovaný (Adam) ji nemá.
- Ikonou měsíce v hlavičce přepni **tmavý režim**.

**7. Dvě okna naživo**
- V anonymním okně se přihlas jako **Jana Nováková (doučovatelka)**.
- V menu má **Kalendář 2** – v kalendáři vidí návrhy, které čekají na její odpověď
  (od Adama a od Kláry z primy).
- Jana v chatu návrh potvrdí nebo odmítne → během pár sekund se to ukáže v Adamově okně.

**8. Skupinové doučování** – `/skupiny`
- Seznam vypsaných skupin: předmět, termín, kdo vede, kolik je volných míst.
- Otevři skupinu Jany **Pohyb a rychlost** a klikni **Přihlásit se** → počet míst se změní.
- V Janině okně ukaž **Vypsat skupinu** – doučovatel si sám určí termín a počet míst.

**9. Palec nahoru** – `/kalendar`
- Adam byl minulý týden na skupině pana Beneše. V kalendáři vidí **Jak se ti líbilo?**
  a může dát palec nahoru. Nic negativního se nehodnotí, aby se nikdo neurazil.

**10. Správa**
- Přihlas se jako **Správce aplikace** → v menu je **Správa**. Tady se učitelům
  přidává odznak **Vyučující**.

**11. Role a profil** – `/profil`
- Ukaž, že si uživatel může roli kdykoli změnit, a doučovatel si vybírá předměty
  ze seznamu.
- Přihlas se jako **Kateřina Veselá** – má obě role (doučuje španělštinu, sama hledá
  pomoc s chemií).

## Co říct o dalším postupu

Aplikace je postavená tak, aby šla dál rozšiřovat. Nápady na další měsíce:

- přihlášení přes skutečné školní Google účty (je připravené, chybí jen nastavit klíče u Googlu),
- nasazení na internet, aby ji mohli používat ostatní studenti,
- připomínky doučování (e-mail den předem),
- upozornění e-mailem na novou zprávu.
