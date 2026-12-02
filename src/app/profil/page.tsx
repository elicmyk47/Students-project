import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { ProfileForm } from "./ProfileForm";

export default async function ProfilePage({ searchParams }: PageProps<"/profil">) {
  const user = await requireUser();
  const { vitejte } = await searchParams;
  const [subjects, selected] = await Promise.all([
    db.subject.findMany({ orderBy: { order: "asc" } }),
    db.tutorSubject.findMany({ where: { userId: user.id }, select: { subjectId: true } }),
  ]);

  return (
    <div className="mx-auto max-w-2xl">
      {vitejte ? (
        <div className="mb-6 rounded-2xl bg-brand-500 p-6 text-on-brand">
          <h1 className="font-display text-xl">Vítej, {user.name.split(" ")[0]}!</h1>
          <p className="mt-1 text-on-brand/80">
            Než začneš, vyber si, jestli hledáš doučování, nebo chceš doučovat. Roli můžeš kdykoli
            změnit.
          </p>
        </div>
      ) : (
        <h1 className="font-display mb-6 text-xl">Můj profil</h1>
      )}

      <ProfileForm
        user={{
          name: user.name,
          email: user.email,
          grade: user.grade ?? "",
          bio: user.bio,
          isLearner: user.isLearner,
          isTutor: user.isTutor,
          teachesIndividually: user.teachesIndividually,
          teachesGroups: user.teachesGroups,
          subjectIds: selected.map((s) => s.subjectId),
        }}
        subjects={subjects.map(({ id, name }) => ({ id, name }))}
      />
    </div>
  );
}
