export function SubjectTag({ name }: { name: string }) {
  return (
    <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-800">
      {name}
    </span>
  );
}
