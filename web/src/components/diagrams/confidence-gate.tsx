"use client";

import { useState } from "react";
import { confidence, type Factors } from "@/lib/sim";

const toggles: { key: keyof Omit<Factors, "judgeScore">; label: string; hard: boolean; weight: string }[] = [
  { key: "verificationPassed", label: "Verification passed", hard: true, weight: "+0.35" },
  { key: "testsPassed", label: "Tests passed", hard: false, weight: "+0.25" },
  { key: "agentCompleted", label: "Agent completed", hard: true, weight: "+0.15" },
  { key: "hasChanges", label: "Files were changed", hard: true, weight: "+0.10" },
];

export function ConfidenceGate() {
  const [f, setF] = useState<Factors>({ verificationPassed: true, testsPassed: true, agentCompleted: true, hasChanges: true, judgeScore: null });
  const [threshold, setThreshold] = useState(0.7);
  const { score, high } = confidence(f, threshold);
  const blockers = toggles.filter((t) => t.hard && !f[t.key]).map((t) => t.label);
  const belowThreshold = score < threshold;

  return (
    <div className="grid gap-6 rounded-3xl card-rose tone-rose p-4 sm:p-6 lg:grid-cols-2">
      <div>
        <fieldset>
          <legend className="text-sm font-medium">What happened in the run</legend>
          <div className="mt-3 space-y-2">
            {toggles.map((t) => (
              <label key={t.key} className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-foreground/10 bg-white/60 px-3 py-2.5 text-sm has-[:checked]:bg-white">
                <span className="flex items-center gap-3">
                  <input type="checkbox" className="size-4 accent-(--accent)" checked={f[t.key]} onChange={(e) => setF({ ...f, [t.key]: e.target.checked })} />
                  {t.label}
                  {t.hard && <span className="rounded bg-(--accent)/12 px-1.5 text-(--accent) py-0.5 text-[11px]">required</span>}
                </span>
                <span className="text-xs tabular-nums text-foreground/70">{t.weight}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-5 space-y-4 text-sm">
          <label className="block">
            <span className="flex justify-between"><span>LLM judge score</span><span className="tabular-nums text-foreground/70">{f.judgeScore === null ? "off" : f.judgeScore.toFixed(2)}</span></span>
            <input type="range" min={-0.05} max={1} step={0.05} value={f.judgeScore ?? -0.05} className="mt-2 w-full accent-(--accent)"
              onChange={(e) => { const v = Number(e.target.value); setF({ ...f, judgeScore: v < 0 ? null : v }); }} />
          </label>
          <label className="block">
            <span className="flex justify-between"><span>Confidence threshold</span><span className="tabular-nums text-foreground/70">{threshold.toFixed(2)}</span></span>
            <input type="range" min={0.5} max={1} step={0.05} value={threshold} className="mt-2 w-full accent-(--accent)"
              onChange={(e) => setThreshold(Number(e.target.value))} />
          </label>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-5">
        <div>
          <p className="text-sm font-medium">Confidence score</p>
          <div className="relative mt-3 h-4 rounded-full bg-white" role="meter" aria-valuemin={0} aria-valuemax={1} aria-valuenow={Number(score.toFixed(2))} aria-label="Confidence score">
            <div className={`h-full rounded-full transition-all duration-500 ${high ? "bg-emerald-500" : "bg-rose-400"}`} style={{ width: `${score * 100}%` }} />
            <div className="absolute -top-1 h-6 w-0.5 bg-foreground transition-all" style={{ left: `${threshold * 100}%` }} aria-hidden />
          </div>
          <p className="mt-2 flex justify-between text-xs text-foreground/70"><span className="tabular-nums">score {score.toFixed(2)}</span><span>threshold marker</span></p>
        </div>

        <div key={String(high)} className={`fade-in rounded-2xl p-5 ${high ? "bg-emerald-100" : "bg-rose-100"}`} aria-live="polite">
          <p className="text-xs text-foreground/70">Outcome</p>
          <p className="mt-1 text-xl font-medium">{high ? "Open a draft pull request" : "Comment on the issue instead"}</p>
          <p className="mt-2 text-sm leading-6 text-foreground/80">
            {high
              ? "Score is at or above the threshold and every required check passed. A human still reviews and merges: it is always a draft."
              : [blockers.length ? `Required but not met: ${blockers.join(", ")}.` : "", belowThreshold ? "Score is below the threshold." : ""].filter(Boolean).join(" ") +
                " The agent posts what it found instead of a PR."}
          </p>
        </div>
      </div>
    </div>
  );
}
