"use client";

import { useEffect } from "react";
import { loopStates, loopTrace, type LoopScenario, type LoopStateId } from "@/lib/sim";
import { Controls, Segmented } from "./controls";
import { useStepper } from "./use-stepper";
import { useState } from "react";

const W = 120;
const H = 52;
const pos: Record<LoopStateId, [number, number]> = {
  context: [0, 130], guard: [150, 130], llm: [300, 130], decide: [450, 130], done: [640, 130],
  tools: [450, 10], append: [150, 10], partial: [150, 250],
};
const edges: Record<string, { d: string; label?: [string, number, number] }> = {
  "context>guard": { d: "M120,156 L150,156" },
  "guard>llm": { d: "M270,156 L300,156" },
  "llm>decide": { d: "M420,156 L450,156" },
  "decide>done": { d: "M570,156 L640,156", label: ["end_turn", 605, 146] },
  "decide>tools": { d: "M510,130 L510,62", label: ["tool_use", 548, 100] },
  "tools>append": { d: "M450,36 L270,36" },
  "append>guard": { d: "M210,62 L210,130" },
  "guard>partial": { d: "M210,182 L210,250", label: ["limit hit", 250, 220] },
};

const scenarios: { id: LoopScenario; label: string }[] = [
  { id: "happy", label: "Happy path" },
  { id: "retry", label: "Same call keeps failing" },
  { id: "iterations", label: "Hits iteration cap" },
  { id: "budget", label: "Cost budget exceeded" },
];

export function LoopMachine() {
  const [scenario, setScenario] = useState<LoopScenario>("happy");
  const trace = loopTrace(scenario);
  const [s, stepRef] = useStepper(trace.length, 1800);
  const { jump } = s;
  useEffect(() => jump(0), [scenario, jump]);

  const step = trace[Math.min(s.i, trace.length - 1)];
  const prev = s.i > 0 ? trace[s.i - 1].state : null;
  const activeEdge = prev ? `${prev}>${step.state}` : null;
  const visited = new Set(trace.slice(0, s.i + 1).map((t) => t.state));
  const calls = trace.slice(0, s.i + 1).filter((t) => t.state === "llm").length;
  const meta = loopStates.find((m) => m.id === step.state)!;
  const terminal = step.state === "done" || step.state === "partial";

  return (
    <div ref={stepRef} className="rounded-3xl card-lavender tone-lavender p-4 sm:p-6">
      <Segmented options={scenarios} value={scenario} onChange={setScenario} label="Scenario" />
      <div className="mt-4">
        <Controls playing={s.playing} onToggle={s.toggle} onNext={s.next} onReset={s.reset} label={`Step ${s.i + 1} of ${trace.length}`} />
      </div>

      <svg viewBox="-4 0 768 310" role="img" aria-label="Agent loop state diagram" className="mt-6 hidden w-full md:block">
        <defs>
          <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
          </marker>
        </defs>
        {Object.entries(edges).map(([key, e]) => {
          const active = key === activeEdge;
          return (
            <g key={key} className={active ? "text-(--accent)" : "text-foreground/30"}>
              <path d={e.d} fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 1.5} markerEnd="url(#arr)"
                className={active ? "edge-flow" : ""} />
              {e.label && (
                <text x={e.label[1]} y={e.label[2]} textAnchor="middle" fontSize="11" className="fill-foreground/70">{e.label[0]}</text>
              )}
            </g>
          );
        })}
        {loopStates.map((m) => {
          const [x, y] = pos[m.id];
          const active = m.id === step.state;
          const seen = visited.has(m.id);
          const tone = m.id === "partial" ? "#fecaca" : m.id === "done" ? "#bbf7d0" : "#fde68a";
          return (
            <g key={m.id} style={{ transition: "all .4s" }}>
              <rect x={x} y={y} width={W} height={H} rx={12}
                fill={active ? (m.id === "partial" || m.id === "done" ? tone : "var(--accent)") : seen ? "color-mix(in oklch, var(--accent) 14%, white)" : "#ffffff"}
                stroke={active ? "var(--accent)" : "#c9c9d6"} strokeWidth={active ? 2 : 1} />
              <text x={x + W / 2} y={y + H / 2 + 4} textAnchor="middle" fontSize="12.5" fontWeight={active ? 600 : 400}
                fill={active && m.id !== "partial" && m.id !== "done" ? "#ffffff" : "#171717"}>{m.label}</text>
            </g>
          );
        })}
      </svg>

      <ol className="mt-5 flex flex-wrap gap-1.5 md:hidden" aria-label="States visited so far">
        {trace.slice(0, s.i + 1).map((t, n) => (
          <li key={n} className={`rounded-full px-2.5 py-1 text-xs ${n === s.i ? "bg-(--accent) text-white" : "bg-white/80"}`}>
            {loopStates.find((m) => m.id === t.state)!.label}
          </li>
        ))}
      </ol>

      <div key={`${scenario}-${s.i}`} className="fade-in mt-5 grid gap-3 rounded-2xl bg-white/70 p-4 backdrop-blur sm:grid-cols-[1fr_auto] sm:items-start">
        <div>
          <h3 className="text-base font-medium">{meta.label}</h3>
          <p className="mt-1 text-sm leading-6 text-foreground/75">{meta.detail}</p>
          <p className="mt-2 text-sm leading-6 text-foreground">{step.note}</p>
        </div>
        <dl className="flex gap-4 text-xs sm:flex-col sm:gap-2 sm:text-right">
          <div><dt className="text-foreground/70">LLM calls</dt><dd className="text-lg font-medium tabular-nums">{calls}</dd></div>
          <div><dt className="text-foreground/70">Status</dt><dd className="font-medium">{terminal ? (step.state === "done" ? "completed" : "partial") : "running"}</dd></div>
        </dl>
      </div>
    </div>
  );
}
