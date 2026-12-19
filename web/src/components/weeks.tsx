import { site } from "@/content/site";

export function Weeks() {
  return (
    <section id="build" aria-labelledby="build-h" className="mx-auto max-w-6xl px-6 py-20">
      <h2 id="build-h" className="text-center text-3xl font-light tracking-tight sm:text-4xl">
        Built in eight layers.
      </h2>
      <p className="mx-auto mt-3 max-w-lg text-center text-sm text-foreground/70">
        Each week added one capability and ended with a working, tested piece. Nothing is a black box.
      </p>
      <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {site.weeks.map((w) => (
          <li key={w.n} className="rounded-2xl border border-foreground/10 bg-white p-5">
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs text-foreground/70">
              Week {w.n}
            </span>
            <h3 className="mt-4 text-base font-medium">{w.title}</h3>
            <p className="mt-2 text-sm leading-6 text-foreground/75">{w.summary}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
