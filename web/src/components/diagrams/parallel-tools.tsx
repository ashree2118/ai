"use client";

import { useEffect, useState } from "react";
import { groupByDependency, type Tool } from "@/lib/sim";
import { Controls, Segmented } from "./controls";
import { useStepper } from "./use-stepper";

type T = Tool & { ms: number; note?: string };
const sets: Record<string, { label: string; tools: T[] }> = {
  reads: {
    label: "Three independent reads",
    tools: [
      { id: "tu_1", name: "read_file", ms: 400, note: "src/auth.ts" },
      { id: "tu_2", name: "read_file", ms: 650, note: "src/auth.test.ts" },
      { id: "tu_3", name: "list_files", ms: 250, note: "src/" },
    ],
  },
  chain: {
    label: "One call uses another's result",
    tools: [
      { id: "tu_1", name: "run_command", ms: 300, note: "apply the edit" },
      { id: "tu_2", name: "run_command", ms: 900, note: "npm test", dependsOn: ["tu_1"] },
    ],
  },
  mixed: {
    label: "Mixed batch",
    tools: [
      { id: "tu_1", name: "read_file", ms: 400, note: "src/auth.ts" },
      { id: "tu_2", name: "read_file", ms: 500, note: "src/db.ts" },
      { id: "tu_3", name: "run_command", ms: 300, note: "apply the edit", dependsOn: ["tu_1", "tu_2"] },
      { id: "tu_4", name: "run_command", ms: 800, note: "npm test", dependsOn: ["tu_3"] },
    ],
  },
};

export function ParallelTools() {
  const [key, setKey] = useState("reads");
  const { tools } = sets[key];
  const groups = groupByDependency(tools) as T[][];
  const [s, stepRef] = useStepper(groups.length + 1, 1500);
  const { jump } = s;
  useEffect(() => jump(0), [key, jump]);

  const seq = tools.reduce((a, t) => a + t.ms, 0);
  const par = groups.reduce((a, g) => a + Math.max(...g.map((t) => t.ms)), 0);
  const maxMs = Math.max(...tools.map((t) => t.ms));

  return (
    <div ref={stepRef} className="rounded-3xl border border-foreground/10 bg-white p-4 sm:p-6">
      <Segmented
        options={Object.entries(sets).map(([id, v]) => ({ id, label: v.label }))}
        value={key}
        onChange={setKey}
        label="Tool batch"
      />
      <div className="mt-4">
        <Controls playing={s.playing} onToggle={s.toggle} onNext={s.next} onReset={s.reset}
          label={s.i === 0 ? "Model returned its tool_use blocks" : `Running group ${s.i} of ${groups.length}`} />
      </div>

      <ol className="mt-6 grid gap-4 md:grid-flow-col md:auto-cols-fr" aria-label="Execution groups">
        {groups.map((g, gi) => {
          const running = s.i === gi + 1;
          const finished = s.i > gi + 1;
          return (
            <li key={gi} className={`rounded-2xl border p-3 transition-colors duration-500 ${running ? "border-foreground bg-amber-50" : finished ? "border-foreground/20 bg-foreground/[0.04]" : "border-foreground/10"}`}>
              <p className="text-xs text-foreground/70">
                Group {gi + 1} {g.length > 1 ? `· ${g.length} in parallel` : "· waits for the previous group"}
              </p>
              <ul className="mt-3 space-y-2">
                {g.map((t) => (
                  <li key={t.id} className="text-xs">
                    <div className="flex justify-between gap-2">
                      <span><code>{t.name}</code> <span className="text-foreground/70">{t.note}</span></span>
                      <span className="tabular-nums text-foreground/70">{t.ms} ms</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-foreground/8">
                      <div
                        className="h-full rounded-full bg-foreground"
                        style={{
                          width: running || finished ? `${(t.ms / maxMs) * 100}%` : "0%",
                          transition: `width ${t.ms * 1.2}ms linear`,
                        }}
                      />
                    </div>
                    {t.dependsOn && (
                      <p className="mt-1 text-[11px] text-foreground/70">input references {t.dependsOn.join(", ")}</p>
                    )}
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>

      <dl className="mt-5 grid grid-cols-2 gap-3 text-sm sm:max-w-md">
        <div className="rounded-xl bg-foreground/[0.035] p-3"><dt className="text-xs text-foreground/70">One at a time</dt><dd className="text-lg font-medium tabular-nums">{seq} ms</dd></div>
        <div className="rounded-xl bg-foreground/[0.035] p-3"><dt className="text-xs text-foreground/70">With grouping</dt><dd className="text-lg font-medium tabular-nums">{par} ms</dd></div>
      </dl>
      <p className="mt-3 text-xs leading-5 text-foreground/70">
        Grouping follows <code>groupToolUsesByDependency</code>: a call waits only if its input contains another call&apos;s
        tool_use id. Durations here are illustrative.
      </p>
    </div>
  );
}
