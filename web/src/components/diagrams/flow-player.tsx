"use client";

import { Controls } from "./controls";
import { useStepper } from "./use-stepper";

export type FlowStep = {
  id: string;
  title: string;
  module: string;
  body: string[];
  code?: string;
  chips?: string[];
};

export function FlowPlayer({ steps, label }: { steps: FlowStep[]; label: string }) {
  const [s, stepRef] = useStepper(steps.length, 2600);
  const cur = steps[s.i];

  return (
    <div ref={stepRef} className="rounded-3xl border border-foreground/10 bg-white p-4 sm:p-6">
      <Controls
        playing={s.playing}
        onToggle={s.toggle}
        onNext={s.next}
        onReset={s.reset}
        label={`Step ${s.i + 1} of ${steps.length}`}
      />

      <ol aria-label={label} className="mt-6 flex flex-col md:flex-row md:items-start">
        {steps.map((step, n) => {
          const state = n < s.i ? "done" : n === s.i ? "active" : "todo";
          return (
            <li key={step.id} className={`flex flex-col items-start md:flex-row md:items-start ${n < steps.length - 1 ? "md:flex-1" : "md:flex-none"}`}>
              <button
                type="button"
                onClick={() => s.select(n)}
                aria-current={state === "active" ? "step" : undefined}
                className="group flex items-center gap-3 rounded-xl p-1 text-left md:w-[5.5rem] md:shrink-0 md:flex-col md:gap-2 md:px-1 md:text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
              >
                <span
                  className={`grid size-9 shrink-0 place-items-center rounded-full text-xs font-medium transition-all duration-500 ${
                    state === "active"
                      ? "scale-110 bg-foreground text-background shadow-lg shadow-black/20"
                      : state === "done"
                        ? "bg-foreground/85 text-background"
                        : "bg-foreground/8 text-foreground/70"
                  }`}
                >
                  {n + 1}
                </span>
                <span
                  className={`text-sm leading-tight transition-colors md:text-xs ${
                    state === "active" ? "font-medium text-foreground" : "text-foreground/70"
                  }`}
                >
                  {step.title}
                </span>
              </button>
              {n < steps.length - 1 && (
                <span
                  aria-hidden
                  className="relative ml-[1.1rem] h-6 w-px bg-foreground/12 md:ml-0 md:mt-[1.1rem] md:h-px md:flex-1"
                >
                  <span
                    className="absolute left-0 top-0 block h-full w-full origin-top bg-foreground transition-transform duration-700 md:origin-left"
                    style={{ transform: n < s.i ? "scale(1)" : "scale(0)" }}
                  />
                  {n === s.i && <span className="packet" />}
                </span>
              )}
            </li>
          );
        })}
      </ol>

      <div
        key={cur.id}
        className="fade-in mt-6 grid gap-4 rounded-2xl bg-foreground/[0.035] p-4 sm:p-5 lg:grid-cols-[1fr_1fr]"
      >
        <div>
          <p className="text-xs text-foreground/70">
            <code className="rounded bg-white px-1.5 py-0.5">{cur.module}</code>
          </p>
          <h3 className="mt-2 text-lg font-medium">{cur.title}</h3>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-foreground/80">
            {cur.body.map((b) => (
              <li key={b} className="flex gap-2">
                <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-foreground/40" />
                {b}
              </li>
            ))}
          </ul>
          {cur.chips && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {cur.chips.map((c) => (
                <li key={c} className="rounded-md bg-white px-2.5 py-1 text-xs text-foreground/80">{c}</li>
              ))}
            </ul>
          )}
        </div>
        {cur.code && (
          <pre className="overflow-x-auto rounded-xl bg-foreground p-4 text-xs leading-6 text-background">
            <code>{cur.code}</code>
          </pre>
        )}
      </div>
    </div>
  );
}
