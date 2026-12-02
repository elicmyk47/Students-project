import { redirect } from "next/navigation";
import { getWeeklyAvailability } from "@/lib/schedule";
import { requireOnboardedUser } from "@/lib/session";
import { CalendarTabs } from "../CalendarTabs";
import { AvailabilityEditor } from "./AvailabilityEditor";

export default async function AvailabilityPage() {
  const user = await requireOnboardedUser();
  // Volné časy zadává jen doučovatel.
  if (!user.isTutor) redirect("/kalendar");
  const availability = await getWeeklyAvailability(user.id);

  return (
    <div className="mx-auto max-w-3xl">
      <CalendarTabs active="/kalendar/dostupnost" isTutor={user.isTutor} />
      <h1 className="font-display text-xl">Dostupné termíny</h1>
      <p className="mt-1 text-slate-600">
        Napiš, kdy máš během týdne pravidelně čas na doučování. Uvidí to ostatní na tvém profilu
        a v chatu se jim z toho nabídnou volné termíny.
      </p>
      <AvailabilityEditor initial={Object.fromEntries(availability)} />
    </div>
  );
}
