export default function Loading() {
  return (
    <main
      role="status"
      className="mx-auto w-full max-w-[1280px] flex-1 px-gutter-xl py-12"
    >
      <span className="sr-only">Sayfa yükleniyor…</span>
      <div aria-hidden className="motion-safe:animate-pulse">
        <div className="h-9 w-52 rounded-lg bg-light-secondary" />
        <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-4">
          {[0, 1, 2, 3].map((id) => (
            <div key={id} className="space-y-4">
              <div className="aspect-square rounded-2xl bg-light-surface-container" />
              <div className="h-4 w-3/4 rounded bg-light-surface-container" />
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
