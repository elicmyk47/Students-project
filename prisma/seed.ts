import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const SUBJECTS: [name: string, slug: string][] = [
  ["Matematika", "matematika"],
  ["Český jazyk a literatura", "cesky-jazyk"],
  ["Anglický jazyk", "anglictina"],
  ["Německý jazyk", "nemcina"],
  ["Francouzský jazyk", "francouzstina"],
  ["Španělský jazyk", "spanelstina"],
  ["Ruský jazyk", "rustina"],
  ["Latina", "latina"],
  ["Fyzika", "fyzika"],
  ["Chemie", "chemie"],
  ["Biologie", "biologie"],
  ["Zeměpis", "zemepis"],
  ["Dějepis", "dejepis"],
  ["Základy společenských věd", "zsv"],
  ["Informatika", "informatika"],
  ["Deskriptivní geometrie", "deskriptivni-geometrie"],
  ["Hudební výchova", "hudebni-vychova"],
  ["Výtvarná výchova", "vytvarna-vychova"],
];

// Ukázkoví doučovatelé pro vývoj (spouští se jen s parametrem --demo: npm run db:demo).
const DEMO_TUTORS = [
  {
    email: "jana.novakova@gymnaziumas.cz",
    name: "Jana Nováková",
    grade: "4.A",
    bio: "Maturuju z matiky a fyziky, ráda vysvětluju krok po kroku. Pomůžu s přípravou na písemky i přijímačky.",
    availability: "Po a St odpoledne po 14:00",
    subjects: ["matematika", "fyzika"],
  },
  {
    email: "petr.svoboda@gymnaziumas.cz",
    name: "Petr Svoboda",
    grade: "3.B",
    bio: "Rok jsem byl na výměnném pobytu v USA. Můžeme procvičovat konverzaci, gramatiku nebo slohovky.",
    availability: "Út a Čt, o velké přestávce nebo po škole",
    subjects: ["anglictina", "informatika"],
  },
  {
    email: "eliska.dvorakova@gymnaziumas.cz",
    name: "Eliška Dvořáková",
    grade: "septima",
    bio: "Biologická olympiáda – krajské kolo. Ráda pomůžu s biologií a chemií, hlavně s organikou.",
    availability: "Kdykoli o víkendu online",
    subjects: ["biologie", "chemie"],
  },
];

async function main() {
  for (const [index, [name, slug]] of SUBJECTS.entries()) {
    await prisma.subject.upsert({
      where: { slug },
      update: { name, order: index },
      create: { name, slug, order: index },
    });
  }
  console.log(`Předměty: ${SUBJECTS.length}`);

  if (process.argv.includes("--demo")) {
    for (const tutor of DEMO_TUTORS) {
      const subjects = await prisma.subject.findMany({
        where: { slug: { in: tutor.subjects } },
      });
      const data = {
        name: tutor.name,
        grade: tutor.grade,
        bio: tutor.bio,
        availability: tutor.availability,
        isTutor: true,
      };
      const user = await prisma.user.upsert({
        where: { email: tutor.email },
        update: data,
        create: { email: tutor.email, ...data },
      });
      await prisma.tutorSubject.deleteMany({ where: { userId: user.id } });
      await prisma.tutorSubject.createMany({
        data: subjects.map((s) => ({ userId: user.id, subjectId: s.id })),
      });
    }
    console.log(`Ukázkoví doučovatelé: ${DEMO_TUTORS.length}`);
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
