import { site } from "@/content/site";

export function StackStrip() {
  return (
    <section aria-labelledby="stack-h" id="stack" className="px-6 py-16 text-center">
      <h2 id="stack-h" className="text-xs font-normal text-foreground/45">
        Built with real infrastructure
      </h2>
      <ul className="mx-auto mt-8 flex max-w-4xl flex-wrap justify-center gap-x-10 gap-y-5 text-base font-medium text-foreground/40">
        {site.stack.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ul>
    </section>
  );
}
