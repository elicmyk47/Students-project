import { getWeeklyAvailability } from "@/lib/schedule";
import { requireOnboardedUser } from "@/lib/session";
import { CalendarTabs } from "../CalendarTabs";
import { AvailabilityEditor } from "./AvailabilityEditor";

export default async function AvailabilityPage() {
  const user = await requireOnboardedUser();
  const availability = await getWeeklyAvailability(user.id);

  return (
    <div className="mx-auto max-w-3xl">
      <CalendarTabs active="/kalendar/dostupnost" />
      <h1 className="font-display text-xl">Dostupné termíny</h1>
      <p className="mt-1 text-slate-600">
        Napiš, kdy máš během týdne pravidelně čas. Uvidí to ostatní na tvém profilu a v chatu se
        z toho spočítá, kdy máte volno oba.
      </p>
      <AvailabilityEditor initial={Object.fromEntries(availability)} />
    </div>
  );
}
