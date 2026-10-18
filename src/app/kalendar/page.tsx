import Link from "next/link";
import { db } from "@/lib/db";
import { LESSON_STATUS } from "@/lib/lessons";
import { getWeeklyAvailability } from "@/lib/schedule";
import { requireOnboardedUser } from "@/lib/session";
import { dayFormat, shortDayFormat, timeFormat } from "@/lib/text";
import {
  WEEKDAYS_SHORT,
  addDays,
  minutesToTime,
  parseDateKey,
  pragueParts,
  pragueToDate,
  toDateKey,
  weekdayOf,
} from "@/lib/time";
import { CalendarTabs } from "./CalendarTabs";
import { Icon } from "@/components/Icon";

export default async function CalendarPage({ searchParams }: PageProps<"/kalendar">) {
  const user = await requireOnboardedUser();
  const { tyden } = await searchParams;

  // Týden začíná pondělím; `?tyden=2026-10-19` ukáže týden s tímto dnem.
  const today = pragueParts(new Date());
  // Bez parametru: aktuální týden, o víkendu rovnou ten následující (školní).
  const defaultAnchor = today.weekday >= 6 ? addDays(today, 8 - today.weekday) : today;
  const anchor = (typeof tyden === "string" && parseDateKey(tyden)) || defaultAnchor;
  const monday = addDays(anchor, 1 - weekdayOf(anchor));
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const weekStart = pragueToDate(monday, 0);
  const weekEnd = pragueToDate(addDays(monday, 7), 0);

  const mine = { OR: [{ learnerId: user.id }, { tutorId: user.id }] };
  const include = {
    subject: { select: { name: true } },
    conversation: {
      select: { learnerId: true, tutorId: true, learner: { select: { name: true } }, tutor: { select: { name: true } } },
    },
  };
  const [lessons, pending, upcoming, availability] = await Promise.all([
    db.lesson.findMany({
      where: {
        status: { in: [LESSON_STATUS.proposed, LESSON_STATUS.accepted] },
        startsAt: { gte: weekStart, lt: weekEnd },
        conversation: mine,
      },
      include,
      orderBy: { startsAt: "asc" },
    }),
    db.lesson.findMany({
      where: {
        status: LESSON_STATUS.proposed,
        proposerId: { not: user.id },
        startsAt: { gt: new Date() },
        conversation: mine,
      },
      include,
      orderBy: { startsAt: "asc" },
    }),
    db.lesson.findMany({
      where: { status: LESSON_STATUS.accepted, startsAt: { gt: new Date() }, conversation: mine },
      include,
      orderBy: { startsAt: "asc" },
      take: 5,
    }),
    getWeeklyAvailability(user.id),
  ]);

  type Lesson = (typeof lessons)[number];
  const withWhom = (lesson: Lesson) =>
    lesson.conversation.tutorId === user.id
      ? `Doučuješ: ${lesson.conversation.learner.name}`
      : `Doučuje tě: ${lesson.conversation.tutor.name}`;

  const todayKey = toDateKey(today);

  return (
    <div>
      <CalendarTabs active="/kalendar" />

      {pending.length > 0 && (
        <section className="mb-6 rounded-2xl border-2 border-amber-300 bg-white p-5">
          <h2 className="font-semibold">Čeká na tvoji odpověď</h2>
          <ul className="mt-3 space-y-2">
            {pending.map((lesson) => (
              <li key={lesson.id}>
                <Link
                  href={`/zpravy/${lesson.conversationId}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-50 px-4 py-3 hover:bg-amber-100"
                >
                  <span>
                    <span className="font-medium">{lesson.subject.name}</span>
                    <span className="text-slate-600">
                      {" "}
                      · {dayFormat.format(lesson.startsAt)} {timeFormat.format(lesson.startsAt)} · {withWhom(lesson)}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-amber-800">
                    Odpovědět v chatu
                    <Icon name="right" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mb-6 rounded-2xl bg-white p-5">
        <h2 className="font-semibold">Nejbližší doučování</h2>
        {upcoming.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">
            Zatím nemáš domluvené žádné doučování. Navrhnout ho můžeš v chatu tlačítkem s kalendářem vedle pole pro zprávu.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {upcoming.map((lesson) => (
              <li key={lesson.id}>
                <Link
                  href={`/zpravy/${lesson.conversationId}`}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg px-2 py-2.5 hover:bg-slate-50"
                >
                  <span className="w-44 font-medium capitalize">
                    {shortDayFormat.format(lesson.startsAt)} {timeFormat.format(lesson.startsAt)}–
                    {timeFormat.format(lesson.endsAt)}
                  </span>
                  <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-sm font-medium text-brand-800">
                    {lesson.subject.name}
                  </span>
                  <span className="text-sm text-slate-600">{withWhom(lesson)}</span>
                  {lesson.place && (
                    <span className="inline-flex items-center gap-1 text-sm text-slate-500">
                      <Icon name="pin" className="h-3.5 w-3.5" />
                      {lesson.place}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-lg">
          {shortDayFormat.format(weekStart)} – {shortDayFormat.format(pragueToDate(days[6], 12 * 60))}
        </h1>
        <div className="flex gap-2 text-sm">
          <WeekLink date={addDays(monday, -7)} label="Předchozí" icon="left" />
          <WeekLink date={defaultAnchor} label="Tento týden" />
          <WeekLink date={addDays(monday, 7)} label="Další" icon="right" />
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-7">
        {days.map((date, i) => {
          const key = toDateKey(date);
          const dayLessons = lessons.filter((l) => {
            const p = pragueParts(l.startsAt);
            return toDateKey(p) === key;
          });
          const free = availability.get(i + 1) ?? [];
          const isToday = key === todayKey;
          return (
            <div
              key={key}
              className={`flex flex-col gap-2 rounded-2xl bg-white p-3 lg:min-h-32 ${isToday ? "ring-2 ring-brand-500" : ""}`}
            >
              <div className="flex items-baseline justify-between">
                <span className="font-semibold">{WEEKDAYS_SHORT[i]}</span>
                <span className={`text-sm ${isToday ? "font-semibold text-brand-800" : "text-slate-500"}`}>
                  {date.day}. {date.month}.
                </span>
              </div>

              {free.map((r) => (
                <div key={r.startMinute} className="rounded-lg bg-brand-50 px-2 py-1 text-xs text-brand-800">
                  Volno {minutesToTime(r.startMinute)}–{minutesToTime(r.endMinute)}
                </div>
              ))}

              {dayLessons.map((lesson) => {
                const proposed = lesson.status === LESSON_STATUS.proposed;
                return (
                  <Link
                    key={lesson.id}
                    href={`/zpravy/${lesson.conversationId}`}
                    className={`block rounded-xl border-2 p-2 text-sm transition hover:shadow-sm ${
                      proposed ? "border-dashed border-amber-300 bg-amber-50" : "border-brand-500 bg-brand-100"
                    }`}
                  >
                    <div className="font-semibold">
                      {timeFormat.format(lesson.startsAt)}–{timeFormat.format(lesson.endsAt)}
                    </div>
                    <div className="font-medium">{lesson.subject.name}</div>
                    <div className="text-xs text-slate-600">{withWhom(lesson)}</div>
                    <div className="mt-1 line-clamp-2 text-xs text-slate-600">{lesson.topic}</div>
                    {lesson.place && (
                      <div className="flex items-center gap-1 text-xs text-slate-500">
                        <Icon name="pin" className="h-3 w-3" />
                        {lesson.place}
                      </div>
                    )}
                    {proposed && <div className="mt-1 text-xs font-medium text-amber-800">Čeká na potvrzení</div>}
                  </Link>
                );
              })}

              {free.length === 0 && dayLessons.length === 0 && <p className="text-xs text-slate-400">—</p>}
            </div>
          );
        })}
      </div>

      {availability.size === 0 && (
        <p className="mt-6 text-sm text-slate-600">
          Ještě nemáš nastavené volné časy.{" "}
          <Link href="/kalendar/dostupnost" className="font-medium text-brand-800 underline">
            Nastav si dostupné termíny
          </Link>
          , ať ti ostatní můžou navrhnout doučování.
        </p>
      )}
    </div>
  );
}

function WeekLink(props: {
  date: { year: number; month: number; day: number };
  label: string;
  icon?: "left" | "right";
}) {
  const { date, label, icon } = props;
  return (
    <Link
      href={`/kalendar?tyden=${toDateKey(date)}`}
      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 hover:bg-slate-50"
    >
      {icon === "left" && <Icon name="left" />}
      {label}
      {icon === "right" && <Icon name="right" />}
    </Link>
  );
}
