import { site } from "@/content/site";

export function Reliability() {
  return (
    <section id="reliability" aria-labelledby="rel-h" className="mx-auto max-w-6xl px-6 py-20">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div className="card-orange rounded-3xl p-6">
          <ul className="space-y-3">
            {site.guardrails.map((g) => (
              <li key={g.id} className="rounded-xl bg-white/90 p-4 shadow-lg shadow-black/5">
                <p className="text-sm font-medium">{g.title}</p>
                <p className="mt-1 text-xs leading-5 text-foreground/75">{g.blurb}</p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 id="rel-h" className="text-3xl font-light tracking-tight sm:text-4xl">
            Agents fail.
            <br /> This one is built to.
          </h2>
          <p className="mt-4 text-sm leading-6 text-foreground/75">
            Infinite loops, invented file paths, confident wrong answers: the guardrails assume
            each of them will happen, and catch them before a pull request is opened.
          </p>
        </div>
      </div>
    </section>
  );
}
