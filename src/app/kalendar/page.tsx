import Link from "next/link";
import { db } from "@/lib/db";
import { LESSON_STATUS, everyWeekday } from "@/lib/lessons";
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
  type MinuteRange,
} from "@/lib/time";
import { Icon } from "@/components/Icon";
import { ThumbsButton } from "@/components/ThumbsButton";
import { getCalendarEvents, getUnratedSessions } from "@/lib/calendar";
import { groupThumbsAction } from "@/app/skupiny/actions";
import { rateLessonAction } from "./actions";
import { CalendarTabs } from "./CalendarTabs";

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
  const now = new Date();
  const [events, pending, upcoming, unrated, availability] = await Promise.all([
    getCalendarEvents(user.id, { from: weekStart, to: weekEnd }),
    db.lesson.findMany({
      where: {
        status: LESSON_STATUS.proposed,
        proposerId: { not: user.id },
        startsAt: { gt: now },
        conversation: mine,
      },
      include,
      orderBy: { startsAt: "asc" },
    }),
    getCalendarEvents(user.id, { from: now }, { acceptedOnly: true, take: 5 }),
    getUnratedSessions(user.id),
    user.isTutor ? getWeeklyAvailability(user.id) : Promise.resolve(new Map<number, MinuteRange[]>()),
  ]);

  type Lesson = (typeof pending)[number];
  // Opakovaný návrh = jedna položka (první termín) + počet termínů.
  const seriesCount = (lesson: Lesson) => (lesson.seriesId ? pending.filter((l) => l.seriesId === lesson.seriesId).length : 1);
  const pendingFirst = pending.filter((l, i) => !l.seriesId || pending.findIndex((x) => x.seriesId === l.seriesId) === i);
  const withWhom = (lesson: Lesson) =>
    lesson.conversation.tutorId === user.id
      ? `Doučuješ: ${lesson.conversation.learner.name}`
      : `Doučuje tě: ${lesson.conversation.tutor.name}`;

  const todayKey = toDateKey(today);

  return (
    <div>
      <CalendarTabs active="/kalendar" isTutor={user.isTutor} />

      {pendingFirst.length > 0 && (
        <section className="mb-6 rounded-2xl border-2 border-amber-300 bg-white p-5">
          <h2 className="font-semibold">Čeká na tvoji odpověď</h2>
          <ul className="mt-3 space-y-2">
            {pendingFirst.map((lesson) => (
              <li key={lesson.id}>
                <Link
                  href={`/zpravy/${lesson.conversationId}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-50 px-4 py-3 hover:bg-amber-100"
                >
                  <span>
                    <span className="font-medium">{lesson.subject.name}</span>
                    <span className="text-slate-600">
                      {" "}
                      · {seriesCount(lesson) > 1 && `${everyWeekday(lesson.startsAt)} (${seriesCount(lesson)}×) od `}
                      {dayFormat.format(lesson.startsAt)} {timeFormat.format(lesson.startsAt)} · {withWhom(lesson)}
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

      {unrated.length > 0 && (
        <section className="mb-6 rounded-2xl bg-white p-5">
          <h2 className="font-semibold">Jak se ti líbilo?</h2>
          <p className="mt-1 text-sm text-slate-500">
            Pokud bylo doučování fajn, dej palec nahoru. Nic jiného se nehodnotí.
          </p>
          <ul className="mt-3 divide-y divide-slate-100">
            {unrated.map((s) => (
              <li key={s.key} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <span className="text-sm">
                  <span className="font-medium">{s.subject}</span>
                  <span className="text-slate-600">
                    {" "}
                    · {shortDayFormat.format(s.startsAt)} · {s.kind === "group" ? "skupina, " : ""}
                    {s.tutor}
                  </span>
                </span>
                <form
                  action={
                    s.kind === "lesson"
                      ? rateLessonAction.bind(null, s.id)
                      : groupThumbsAction.bind(null, s.id, true, "/kalendar")
                  }
                >
                  <ThumbsButton active={false} />
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mb-6 rounded-2xl bg-white p-5">
        <h2 className="font-semibold">Nejbližší doučování</h2>
        {upcoming.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">
            Zatím nemáš domluvené žádné doučování. Navrhnout ho můžeš v chatu tlačítkem s kalendářem vedle pole pro
            zprávu, nebo se přihlas do některé ze{" "}
            <Link href="/skupiny" className="font-medium text-brand-800 underline">
              skupin
            </Link>
            .
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {upcoming.map((event) => (
              <li key={event.key}>
                <Link
                  href={event.href}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg px-2 py-2.5 hover:bg-slate-50"
                >
                  <span className="w-44 font-medium capitalize">
                    {shortDayFormat.format(event.startsAt)} {timeFormat.format(event.startsAt)}–
                    {timeFormat.format(event.endsAt)}
                  </span>
                  <span className="rounded-full bg-brand-100 px-2.5 py-0.5 text-sm font-medium text-brand-800">
                    {event.subject}
                  </span>
                  <span className="inline-flex items-center gap-1 text-sm text-slate-600">
                    {event.kind === "group" && <Icon name="users" className="h-3.5 w-3.5" />}
                    {event.label}
                  </span>
                  {event.place && (
                    <span className="inline-flex items-center gap-1 text-sm text-slate-500">
                      <Icon name="pin" className="h-3.5 w-3.5" />
                      {event.place}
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
          const dayEvents = events.filter((e) => toDateKey(pragueParts(e.startsAt)) === key);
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

              {dayEvents.map((event) => (
                <Link
                  key={event.key}
                  href={event.href}
                  className={`block rounded-xl border-2 p-2 text-sm transition hover:shadow-sm ${
                    event.proposed
                      ? "border-dashed border-amber-300 bg-amber-50"
                      : event.kind === "group"
                        ? "border-slate-700 bg-slate-50"
                        : "border-brand-500 bg-brand-100"
                  }`}
                >
                  <div className="font-semibold">
                    {timeFormat.format(event.startsAt)}–{timeFormat.format(event.endsAt)}
                  </div>
                  <div className="font-medium">{event.subject}</div>
                  <div className="flex items-start gap-1 text-xs text-slate-600">
                    {event.kind === "group" && <Icon name="users" className="mt-0.5 h-3 w-3 shrink-0" />}
                    {event.label}
                  </div>
                  <div className="mt-1 line-clamp-2 text-xs text-slate-600">{event.topic}</div>
                  {event.place && (
                    <div className="flex items-center gap-1 text-xs text-slate-500">
                      <Icon name="pin" className="h-3 w-3" />
                      {event.place}
                    </div>
                  )}
                  {event.proposed && <div className="mt-1 text-xs font-medium text-amber-800">Čeká na potvrzení</div>}
                </Link>
              ))}

              {free.length === 0 && dayEvents.length === 0 && <p className="text-xs text-slate-400">—</p>}
            </div>
          );
        })}
      </div>

      {user.isTutor && availability.size === 0 && (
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
