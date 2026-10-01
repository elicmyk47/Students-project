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
        <div className="mb-6 rounded-2xl bg-indigo-600 p-6 text-white">
          <h1 className="text-2xl font-bold">Vítej, {user.name.split(" ")[0]}!</h1>
          <p className="mt-1 text-indigo-100">
            Než začneš, vyber si, jestli hledáš doučování, nebo chceš doučovat. Roli můžeš kdykoli
            změnit.
          </p>
        </div>
      ) : (
        <h1 className="mb-6 text-2xl font-bold">Můj profil</h1>
      )}

      <ProfileForm
        user={{
          name: user.name,
          email: user.email,
          grade: user.grade ?? "",
          bio: user.bio,
          availability: user.availability,
          isLearner: user.isLearner,
          isTutor: user.isTutor,
          subjectIds: selected.map((s) => s.subjectId),
        }}
        subjects={subjects.map(({ id, name }) => ({ id, name }))}
      />
    </div>
  );
}
