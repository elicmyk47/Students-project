// Ukázková data pro předvedení aplikace (npm run setup / npm run demo:reset).
// Používá je seed a přihlašovací stránka (rychlé přihlášení za demo účty).

export type DemoUser = {
  email: string;
  name: string;
  grade: string;
  isLearner: boolean;
  isTutor: boolean;
  bio: string;
  availability?: string;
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
  },
  {
    email: "klara.markova@gymnaziumas.cz",
    name: "Klára Marková",
    grade: "prima",
    isLearner: true,
    isTutor: false,
    bio: "Jsem v primě a trochu se ztrácím ve fyzice.",
  },
  {
    email: "jana.novakova@gymnaziumas.cz",
    name: "Jana Nováková",
    grade: "4.A",
    isLearner: false,
    isTutor: true,
    bio: "Maturuju z matiky a fyziky, ráda vysvětluju krok po kroku. Pomůžu s přípravou na písemky i přijímačky.",
    availability: "Po a St odpoledne po 14:00",
    subjects: ["matematika", "fyzika"],
  },
  {
    email: "petr.svoboda@gymnaziumas.cz",
    name: "Petr Svoboda",
    grade: "3.B",
    isLearner: false,
    isTutor: true,
    bio: "Rok jsem byl na výměnném pobytu v USA. Můžeme procvičovat konverzaci, gramatiku nebo slohovky.",
    availability: "Út a Čt o velké přestávce nebo po škole",
    subjects: ["anglictina", "informatika"],
  },
  {
    email: "eliska.dvorakova@gymnaziumas.cz",
    name: "Eliška Dvořáková",
    grade: "septima",
    isLearner: false,
    isTutor: true,
    bio: "Biologická olympiáda – krajské kolo. Ráda pomůžu s biologií a chemií, hlavně s organikou.",
    availability: "O víkendu online, ve všední dny po domluvě",
    subjects: ["biologie", "chemie"],
  },
  {
    email: "tomas.horak@gymnaziumas.cz",
    name: "Tomáš Horák",
    grade: "oktáva",
    isLearner: false,
    isTutor: true,
    bio: "Dějepis a ZSV mě baví, chystám se na práva. Pomůžu s referáty i s přípravou na zkoušení.",
    availability: "Pá po 13:00",
    subjects: ["dejepis", "zsv"],
  },
  {
    email: "lucie.cerna@gymnaziumas.cz",
    name: "Lucie Černá",
    grade: "4.B",
    isLearner: false,
    isTutor: true,
    bio: "Mám certifikát Goethe B2. Pomůžu s němčinou a taky se slohovkami z češtiny.",
    availability: "Po, Út a Čt po 15:00",
    subjects: ["nemcina", "cesky-jazyk"],
  },
  {
    email: "martin.prochazka@gymnaziumas.cz",
    name: "Martin Procházka",
    grade: "3.A",
    isLearner: false,
    isTutor: true,
    bio: "Programuju v Pythonu, baví mě matika a deskriptiva. Vysvětlím i to, co na hodině nestihneme.",
    availability: "St a Čt odpoledne, online kdykoli",
    subjects: ["matematika", "deskriptivni-geometrie", "informatika"],
  },
  {
    email: "katerina.vesela@gymnaziumas.cz",
    name: "Kateřina Veselá",
    grade: "sexta",
    isLearner: true,
    isTutor: true,
    bio: "Francouzštinu mám od malička z domova, ráda ji doučím. Sama hledám pomoc s chemií.",
    availability: "Út a St po škole",
    subjects: ["francouzstina", "anglictina"],
  },
];

// Účty nabízené na přihlašovací stránce k rychlému přihlášení.
export const DEMO_LOGINS = [
  { email: "adam.kral@gymnaziumas.cz", label: "Adam Král", role: "doučovaný" },
  { email: "jana.novakova@gymnaziumas.cz", label: "Jana Nováková", role: "doučovatelka" },
  { email: "katerina.vesela@gymnaziumas.cz", label: "Kateřina Veselá", role: "obě role" },
];

// Ukázkové konverzace. `minutesAgo` = kdy byla zpráva poslána; `read` = jestli ji
// příjemce už viděl (nepřečtené se ukážou v menu).
export type DemoConversation = {
  learner: string;
  tutor: string;
  messages: { from: "learner" | "tutor"; text: string; minutesAgo: number }[];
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
        text: "Ahoj Adame! Jasně, rovnice spolu za hodinku zvládneme 🙂 Kdy máš čas?",
        minutesAgo: 2 * DAY - 45,
      },
      { from: "learner", text: "Můžu v pondělí nebo ve středu po 14:00.", minutesAgo: DAY + 120 },
      {
        from: "tutor",
        text: "Tak středa ve 14:15 ve školní knihovně? Vezmi si sešit a příklady, které vám dala paní učitelka.",
        minutesAgo: 35,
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
        text: "Hi Adam! Klidně. Co třeba čtvrtek o velké přestávce? Můžeme si povídat jen anglicky.",
        minutesAgo: 3 * DAY - 90,
      },
      { from: "learner", text: "Super, to se hodí. Díky!", minutesAgo: 3 * DAY - 100 },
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
        text: "Dobrý den, teda ahoj 🙂 Jsem Klára z primy a nerozumím pohybu a rychlosti ve fyzice. Měla bys někdy čas?",
        minutesAgo: 90,
      },
    ],
    learnerHasRead: true,
    tutorHasRead: false,
  },
];
