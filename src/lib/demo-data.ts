// Ukázková data pro předvedení aplikace (npm run setup / npm run demo:reset).
// Používá je seed a přihlašovací stránka (rychlé přihlášení za demo účty).

// [den v týdnu (1 = pondělí), od, do]
type FreeSlot = [weekday: number, from: string, to: string];

export type DemoUser = {
  email: string;
  name: string;
  grade: string;
  isLearner: boolean;
  isTutor: boolean;
  bio: string;
  free: FreeSlot[]; // pravidelný volný čas
  subjects?: string[]; // slugy předmětů
};

export const DEMO_USERS: DemoUser[] = [
  {
    email: "adam.kral@gymnaziumas.cz",
    name: "Adam Král",
    grade: "1.A",
    isLearner: true,
    isTutor: false,
    bio: "Potřebuju pomoct hlavně s matikou a angličtinou.",
    free: [[1, "14:00", "17:00"], [3, "14:00", "17:00"], [4, "14:00", "16:00"]],
  },
  {
    email: "klara.markova@gymnaziumas.cz",
    name: "Klára Marková",
    grade: "prima",
    isLearner: true,
    isTutor: false,
    bio: "Jsem v primě a trochu se ztrácím ve fyzice.",
    free: [[1, "13:00", "16:00"], [2, "14:00", "16:00"]],
  },
  {
    email: "jana.novakova@gymnaziumas.cz",
    name: "Jana Nováková",
    grade: "4.A",
    isLearner: false,
    isTutor: true,
    bio: "Maturuju z matiky a fyziky, ráda vysvětluju krok po kroku. Pomůžu s přípravou na písemky i přijímačky.",
    free: [[1, "14:00", "18:00"], [3, "14:00", "18:00"]],
    subjects: ["matematika", "fyzika"],
  },
  {
    email: "petr.svoboda@gymnaziumas.cz",
    name: "Petr Svoboda",
    grade: "3.B",
    isLearner: false,
    isTutor: true,
    bio: "Rok jsem byl na výměnném pobytu v USA. Můžeme procvičovat konverzaci, gramatiku nebo slohovky.",
    free: [[2, "14:00", "16:00"], [4, "14:00", "17:00"]],
    subjects: ["anglictina", "informatika"],
  },
  {
    email: "eliska.dvorakova@gymnaziumas.cz",
    name: "Eliška Dvořáková",
    grade: "septima",
    isLearner: false,
    isTutor: true,
    bio: "Biologická olympiáda – krajské kolo. Ráda pomůžu s biologií a chemií, hlavně s organikou.",
    free: [[6, "09:00", "12:00"], [7, "14:00", "18:00"]],
    subjects: ["biologie", "chemie"],
  },
  {
    email: "tomas.horak@gymnaziumas.cz",
    name: "Tomáš Horák",
    grade: "oktáva",
    isLearner: false,
    isTutor: true,
    bio: "Dějepis a ZSV mě baví, chystám se na práva. Pomůžu s referáty i s přípravou na zkoušení.",
    free: [[5, "13:00", "17:00"]],
    subjects: ["dejepis", "zsv"],
  },
  {
    email: "lucie.cerna@gymnaziumas.cz",
    name: "Lucie Černá",
    grade: "4.B",
    isLearner: false,
    isTutor: true,
    bio: "Mám certifikát Goethe B2. Pomůžu s němčinou a taky se slohovkami z češtiny.",
    free: [[1, "15:00", "18:00"], [2, "15:00", "18:00"], [4, "15:00", "18:00"]],
    subjects: ["nemcina", "cesky-jazyk"],
  },
  {
    email: "martin.prochazka@gymnaziumas.cz",
    name: "Martin Procházka",
    grade: "3.A",
    isLearner: false,
    isTutor: true,
    bio: "Programuju v Pythonu a baví mě matika. Vysvětlím i to, co na hodině nestihneme.",
    free: [[3, "13:00", "17:00"], [4, "13:00", "17:00"]],
    subjects: ["matematika", "informatika"],
  },
  {
    email: "katerina.vesela@gymnaziumas.cz",
    name: "Kateřina Veselá",
    grade: "sexta",
    isLearner: true,
    isTutor: true,
    bio: "Rok jsem žila ve Španělsku, ráda doučím španělštinu i angličtinu. Sama hledám pomoc s chemií.",
    free: [[2, "14:00", "17:00"], [3, "14:00", "17:00"]],
    subjects: ["spanelstina", "anglictina"],
  },
];

// Účty nabízené na přihlašovací stránce k rychlému přihlášení.
export const DEMO_LOGINS = [
  { email: "adam.kral@gymnaziumas.cz", label: "Adam Král", role: "doučovaný" },
  { email: "jana.novakova@gymnaziumas.cz", label: "Jana Nováková", role: "doučovatelka" },
  { email: "katerina.vesela@gymnaziumas.cz", label: "Kateřina Veselá", role: "obě role" },
];

// Návrh doučování v chatu. Termín je nejbližší daný den v týdnu (aspoň 2 h dopředu).
export type DemoLesson = {
  weekday: number;
  time: string;
  duration: number;
  subject: string; // slug předmětu
  topic: string;
  place: string;
  accepted: boolean;
};

// Ukázkové konverzace. `minutesAgo` = kdy byla zpráva poslána. Zpráva je buď text,
// návrh doučování (`lesson`), nebo potvrzení předchozího návrhu (`confirmsLesson`).
// `…HasRead` = jestli příjemce zprávy už viděl (nepřečtené se ukážou v menu).
export type DemoMessage = { from: "learner" | "tutor"; minutesAgo: number } & (
  | { text: string }
  | { lesson: DemoLesson }
  | { confirmsLesson: true }
);

export type DemoConversation = {
  learner: string;
  tutor: string;
  messages: DemoMessage[];
  learnerHasRead: boolean;
  tutorHasRead: boolean;
};

const DAY = 24 * 60;

export const DEMO_CONVERSATIONS: DemoConversation[] = [
  {
    learner: "adam.kral@gymnaziumas.cz",
    tutor: "jana.novakova@gymnaziumas.cz",
    messages: [
      {
        from: "learner",
        text: "Ahoj, jsem Adam z 1.A. Za týden píšeme písemku z lineárních rovnic a vůbec tomu nerozumím. Mohla bys mi pomoct?",
        minutesAgo: 2 * DAY,
      },
      {
        from: "tutor",
        text: "Ahoj Adame! Jasně, rovnice spolu za hodinku zvládneme. Kdy máš čas?",
        minutesAgo: 2 * DAY - 45,
      },
      { from: "learner", text: "Můžu v pondělí nebo ve středu po 14:00.", minutesAgo: DAY + 120 },
      {
        from: "tutor",
        text: "Tak středa ve 14:15 ve školní knihovně? Vezmi si sešit a příklady, které vám dala paní učitelka.",
        minutesAgo: 35,
      },
      {
        from: "tutor",
        lesson: {
          weekday: 3,
          time: "14:15",
          duration: 60,
          subject: "matematika",
          topic: "Lineární rovnice – příprava na písemku",
          place: "Školní knihovna",
          accepted: false,
        },
        minutesAgo: 34,
      },
    ],
    learnerHasRead: false,
    tutorHasRead: true,
  },
  {
    learner: "adam.kral@gymnaziumas.cz",
    tutor: "petr.svoboda@gymnaziumas.cz",
    messages: [
      {
        from: "learner",
        text: "Ahoj, potřeboval bych procvičit angličtinu na ústní zkoušení. Šlo by to?",
        minutesAgo: 3 * DAY,
      },
      {
        from: "tutor",
        text: "Hi Adam! Klidně. Co třeba čtvrtek ve 14:30? Můžeme si povídat jen anglicky.",
        minutesAgo: 3 * DAY - 90,
      },
      {
        from: "tutor",
        lesson: {
          weekday: 4,
          time: "14:30",
          duration: 60,
          subject: "anglictina",
          topic: "Konverzace na ústní zkoušení",
          place: "Učebna 12",
          accepted: true,
        },
        minutesAgo: 3 * DAY - 89,
      },
      { from: "learner", confirmsLesson: true, minutesAgo: 3 * DAY - 100 },
      { from: "learner", text: "Super, to se hodí. Díky!", minutesAgo: 3 * DAY - 101 },
    ],
    learnerHasRead: true,
    tutorHasRead: true,
  },
  {
    learner: "klara.markova@gymnaziumas.cz",
    tutor: "jana.novakova@gymnaziumas.cz",
    messages: [
      {
        from: "learner",
        text: "Dobrý den, teda ahoj :) Jsem Klára z primy a nerozumím pohybu a rychlosti ve fyzice. Měla bys někdy čas?",
        minutesAgo: 90,
      },
      {
        from: "learner",
        lesson: {
          weekday: 1,
          time: "15:00",
          duration: 45,
          subject: "fyzika",
          topic: "Pohyb a rychlost – nerozumím příkladům z učebnice",
          place: "Online (Google Meet)",
          accepted: false,
        },
        minutesAgo: 89,
      },
    ],
    learnerHasRead: true,
    tutorHasRead: false,
  },
];
