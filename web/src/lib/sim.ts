// Pure mirrors of the real agent logic (src/tool-loop.ts, src/github/confidence.ts,
// src/react-agent.ts, src/reflection/retry.ts). The landing page animates these.

export type Tool = { id: string; name: string; dependsOn?: string[] };

// Mirrors groupToolUsesByDependency: tools whose input references another tool_use id
// wait for a later group; independent tools share a group and run in parallel.
export function groupByDependency(tools: Tool[]): Tool[][] {
  const done = new Set<string>();
  const remaining = [...tools];
  const groups: Tool[][] = [];
  while (remaining.length > 0) {
    const ready = remaining.filter((t) => (t.dependsOn ?? []).every((id) => done.has(id)));
    if (ready.length === 0) {
      const next = remaining.shift()!;
      groups.push([next]);
      done.add(next.id);
      continue;
    }
    groups.push(ready);
    for (const t of ready) {
      done.add(t.id);
      remaining.splice(remaining.indexOf(t), 1);
    }
  }
  return groups;
}

export type Factors = {
  verificationPassed: boolean;
  testsPassed: boolean;
  agentCompleted: boolean;
  hasChanges: boolean;
  judgeScore: number | null;
};

// Mirrors evaluateFixConfidence weights and the high-confidence gate.
export function confidence(f: Factors, threshold = 0.7): { score: number; high: boolean } {
  let score = 0;
  if (f.verificationPassed) score += 0.35;
  if (f.testsPassed) score += 0.25;
  if (f.agentCompleted) score += 0.15;
  if (f.hasChanges) score += 0.1;
  if (f.judgeScore !== null) score += 0.15 * f.judgeScore;
  else if (f.verificationPassed && f.testsPassed) score += 0.1;
  score = Math.min(1, score);
  const high = score >= threshold && f.verificationPassed && f.hasChanges && f.agentCompleted;
  return { score, high };
}

export type LoopScenario = "happy" | "retry" | "iterations" | "budget";

export const loopStates = [
  { id: "context", label: "Build context", detail: "Issue, repo tree, RAG chunks and past episodes go into the system prompt." },
  { id: "guard", label: "Guardrail check", detail: "Before each call: iteration cap, token budget and cost budget." },
  { id: "llm", label: "Call the LLM", detail: "Messages API call with the tool schemas attached." },
  { id: "decide", label: "stop_reason?", detail: "tool_use means keep going; anything else ends the loop." },
  { id: "tools", label: "Execute tools", detail: "Grouped by dependency; each group runs in parallel." },
  { id: "append", label: "Append results", detail: "tool_result blocks go back into the message history." },
  { id: "done", label: "Done", detail: "The agent finished: completed is true." },
  { id: "partial", label: "Partial result", detail: "A limit was hit: completed is false, with a reason." },
] as const;

export type LoopStateId = (typeof loopStates)[number]["id"];
export type LoopStep = { state: LoopStateId; note: string };

const cycle = (n: number, toolNote: string): LoopStep[] => [
  { state: "guard", note: `Iteration ${n}: limits are fine, continue.` },
  { state: "llm", note: "The model reasons about what to do next." },
  { state: "decide", note: "stop_reason = tool_use." },
  { state: "tools", note: toolNote },
  { state: "append", note: "Results are appended to the history." },
];

export function loopTrace(s: LoopScenario): LoopStep[] {
  const start: LoopStep[] = [{ state: "context", note: "Issue text, repo tree and retrieved code are injected." }];
  const finish: LoopStep[] = [
    { state: "guard", note: "Limits are fine, continue." },
    { state: "llm", note: "The model has what it needs." },
    { state: "decide", note: "stop_reason = end_turn, so the loop ends." },
    { state: "done", note: "completed = true. Verification and the confidence gate come next." },
  ];
  if (s === "happy") {
    return [
      ...start,
      ...cycle(1, "read_file and list_files are independent, so they run in parallel."),
      ...cycle(2, "run_command applies the edit to the local checkout."),
      ...cycle(3, "run_command runs the tests: they pass."),
      ...finish,
    ];
  }
  if (s === "retry") {
    return [
      ...start,
      ...cycle(1, "run_command fails: attempt 1 of 3 for this exact input."),
      ...cycle(2, "Same call, same input, fails again: attempt 2."),
      ...cycle(3, "Same call fails a third time: attempt 3."),
      { state: "guard", note: "Iteration 4: limits are fine, continue." },
      { state: "llm", note: "The model tries the identical call again." },
      { state: "decide", note: "stop_reason = tool_use." },
      { state: "tools", note: "Retry blocked: same input failed 3 times. The model is told to change approach." },
      { state: "append", note: "The blocked message is returned as the tool_result." },
      ...cycle(5, "A different command succeeds."),
      ...finish,
    ];
  }
  if (s === "iterations") {
    return [
      ...start,
      ...cycle(1, "Reads a file."),
      ...cycle(2, "Reads another file."),
      ...cycle(3, "Runs a command."),
      { state: "guard", note: "Iteration 21 would exceed REACT_MAX_ITERATIONS (default 20)." },
      { state: "partial", note: "Stops with stopReason = max_iterations. A partial result is returned." },
    ];
  }
  return [
    ...start,
    ...cycle(1, "Reads a file."),
    ...cycle(2, "Reads another file."),
    { state: "guard", note: "Cost so far exceeds REACT_MAX_COST_BUDGET." },
    { state: "partial", note: "Stops with stopReason = max_cost_budget. A partial result is returned." },
  ];
}
