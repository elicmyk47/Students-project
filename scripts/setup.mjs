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
run("npx prisma generate");
run("npx prisma migrate deploy");
// `prisma db seed` načte proměnné z .env a předá parametry za `--` do seed.ts.
run(`npx prisma db seed -- --demo${reset ? " --reset" : ""}`);

console.log("\nHotovo! Spusť aplikaci příkazem:  npm run dev");
console.log("Pak otevři v prohlížeči:          http://localhost:3000\n");
