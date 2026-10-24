// Připraví projekt ke spuštění jedním příkazem (funguje na Windows, macOS i Linuxu):
//   npm run setup        vytvoří .env, databázi, předměty a ukázková data
//   npm run demo:reset   vrátí ukázková data do výchozího stavu (smaže i vlastní testovací účty)
import { execSync } from "node:child_process";
import { copyFileSync, existsSync } from "node:fs";

const reset = process.argv.includes("--reset");
const run = (command) => execSync(command, { stdio: "inherit" });

if (!existsSync(".env")) {
  copyFileSync(".env.example", ".env");
  console.log("Vytvořen soubor .env (z .env.example).");
}

// Klient databáze musí odpovídat aktuálnímu schématu (po stažení změn ze GitHubu).
try {
  run("npx prisma generate");
} catch {
  // Na Windows typicky chyba EPERM: soubor drží spuštěná aplikace (npm run dev).
  console.error(
    "\nNepodařilo se aktualizovat databázového klienta." +
      "\nNejspíš ještě běží aplikace (npm run dev) – zastav ji v jejím okně klávesami Ctrl+C" +
      "\n(případně ve Správci úloh ukonči „Node.js JavaScript Runtime“) a spusť npm run setup znovu.\n",
  );
  process.exit(1);
}
run("npx prisma migrate deploy");
// `prisma db seed` načte proměnné z .env a předá parametry za `--` do seed.ts.
run(`npx prisma db seed -- --demo${reset ? " --reset" : ""}`);

console.log("\nHotovo! Spusť aplikaci příkazem:  npm run dev");
console.log("Pak otevři v prohlížeči:          http://localhost:3000\n");
