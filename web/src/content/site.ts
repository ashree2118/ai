export type Step = { id: string; title: string; blurb: string };
export type Week = { n: number; title: string; summary: string };

const repoUrl = "https://github.com/ashree2118/ai";

export const site = {
  repoUrl,
  archUrl: `${repoUrl}/blob/main/ARCHITECTURE.md`,
  hero: {
    pill: "Built from scratch, no agent framework",
    headline: ["The coding agent built", "for what ships."] as [string, string],
    sub: "An autonomous agent that reads a GitHub issue, finds the relevant code, plans a fix, verifies it, and opens a draft pull request. Every layer is hand-built around the Anthropic API, with no agent framework.",
    issuePrompt: "Fix: login crashes when the email field is empty",
    chips: ["Retrieve files", "Plan the fix", "Run the tests", "Open a draft PR"],
  },
  pipeline: [
    { id: "issue", title: "Read the issue", blurb: "Triggered by the agent-fix label on a GitHub issue." },
    { id: "retrieve", title: "Retrieve code", blurb: "RAG over the repo: AST-aware chunks in pgvector." },
    { id: "act", title: "Plan and act", blurb: "A ReAct loop of reasoning, tool calls and observations." },
    { id: "verify", title: "Verify", blurb: "Checks the diff, blocked files, typecheck and build before any PR." },
    { id: "test", title: "Run the tests", blurb: "The repo's test suite runs, optionally inside a Docker sandbox." },
    { id: "pr", title: "Open a draft PR", blurb: "High confidence opens a draft PR; low confidence comments." },
    { id: "eval", title: "Evaluate", blurb: "A benchmark scores agent changes in CI." },
  ] satisfies Step[],
  weeks: [
    { n: 1, title: "LLM fundamentals", summary: "Tokens, the messages array, streaming and system prompts, with no SDK magic." },
    { n: 2, title: "Tool use", summary: "The full tool_use loop, JSON Schema, parallel calls and a GitHub toolkit." },
    { n: 3, title: "RAG", summary: "Embeddings, code-aware chunking, pgvector search and retrieval metrics." },
    { n: 4, title: "The agent loop", summary: "ReAct, context injection, iteration and cost limits, a real-issue run." },
    { n: 5, title: "Memory", summary: "Scratchpad, episodic memory, context windows and an MCP tool server." },
    { n: 6, title: "Reliability", summary: "Verification, human checkpoints, retry with reflection, Docker sandbox." },
    { n: 7, title: "Evaluation", summary: "A 20-issue golden dataset, metrics, regression tracking, failure analysis." },
    { n: 8, title: "Production", summary: "Langfuse tracing, cost per run, a GitHub Action and an architecture doc." },
  ] satisfies Week[],
  guardrails: [
    { id: "hitl", title: "Human approval", blurb: "Optional checkpoints: a person approves the plan and the PR before it opens." },
    { id: "retry", title: "Retry with reflection", blurb: "Failures feed back to the model; identical failing calls are blocked." },
    { id: "sandbox", title: "Docker sandbox", blurb: "When enabled, tests run with the network off and a read-only root." },
    { id: "budget", title: "Iteration and cost caps", blurb: "An iteration cap is on by default; token and cost caps are configurable." },
    { id: "ground", title: "Hallucination checks", blurb: "Claimed files and diffs are verified before any PR." },
  ] satisfies Step[],
  evalSteps: [
    { id: "dataset", title: "Golden dataset", blurb: "20 issues from the project's own fix history: 15 to tune on, 5 held out." },
    { id: "metrics", title: "Metrics", blurb: "File accuracy, test pass rate and an LLM-judged PR score." },
    { id: "regression", title: "Regression tracking", blurb: "Every change is compared against the previous run." },
    { id: "failures", title: "Failure analysis", blurb: "Each failure is categorised so the biggest cause gets fixed first." },
  ] satisfies Step[],
  stack: [
    "Anthropic API",
    "TypeScript",
    "PostgreSQL + pgvector",
    "Docker",
    "MCP",
    "Langfuse",
    "GitHub Actions",
    "OpenAI embeddings",
  ],
  resultsCommands: [
    "npm run build",
    "npm run eval-cli -- dataset",
    "npm run eval-cli -- benchmark --split test --skip-retrieval",
    "npm run eval-cli -- failures",
  ],
};

export function validateSite(s: typeof site): string[] {
  const problems: string[] = [];
  const stepLists = { pipeline: s.pipeline, guardrails: s.guardrails, evalSteps: s.evalSteps };
  for (const [name, list] of Object.entries(stepLists)) {
    if (!Array.isArray(list) || list.length === 0) problems.push(`${name} is empty`);
    (list ?? []).forEach((item, i) => {
      for (const key of ["id", "title", "blurb"] as const)
        if (typeof item?.[key] !== "string" || !item[key].trim())
          problems.push(`${name}[${i}].${key} missing`);
    });
  }
  if (!s.weeks?.length) problems.push("weeks is empty");
  s.weeks?.forEach((w, i) => {
    for (const key of ["title", "summary"] as const)
      if (typeof w?.[key] !== "string" || !w[key].trim()) problems.push(`weeks[${i}].${key} missing`);
  });
  for (const name of ["stack", "resultsCommands"] as const)
    if (!s[name]?.length) problems.push(`${name} is empty`);
  return problems;
}
