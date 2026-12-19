import type { FlowStep } from "@/components/diagrams/flow-player";

export const runSteps: FlowStep[] = [
  {
    id: "label", title: "Issue labelled", module: ".github/workflows/agent-fix.yml",
    body: ["A person adds the agent-fix label to a GitHub issue.", "The workflow only fires for that exact label, so nothing else triggers it."],
    code: "on:\n  issues:\n    types: [labeled]\njobs:\n  agent-fix:\n    if: github.event.label.name == 'agent-fix'",
  },
  {
    id: "action", title: "Action starts", module: "github-agent-fix-cli.ts",
    body: ["The runner checks out the repo, runs npm ci and builds.", "It passes the issue number and tokens in from repository secrets."],
    code: "- run: npm ci\n- run: npm run build\n- run: node dist/github-agent-fix-cli.js",
  },
  {
    id: "context", title: "Build context", module: "context/gather.ts",
    body: ["Fetches the issue text and the repo tree (depth 2).", "Pulls matching code chunks from pgvector and similar past episodes, when a database is configured.", "ContextBuilder assembles the system prompt every turn."],
    chips: ["issue", "repo tree", "RAG chunks", "past episodes"],
  },
  {
    id: "loop", title: "ReAct loop", module: "react-agent.ts",
    body: ["The model reasons, calls a tool, reads the result, and repeats until it stops asking for tools.", "Only workspace tools are exposed here: list_files, read_file, run_command. The agent cannot open a PR itself."],
    code: '{ "type": "tool_use",\n  "name": "read_file",\n  "input": { "path": "src/auth.ts" } }',
  },
  {
    id: "verify", title: "Verify", module: "verification/runner.ts",
    body: ["Checks the modified files and blocked paths, then the git diff.", "Runs typecheck/build and the repo's tests (inside Docker when the sandbox is enabled)."],
    chips: ["modified files", "git diff", "typecheck", "tests"],
  },
  {
    id: "gate", title: "Confidence gate", module: "github/confidence.ts",
    body: ["Scores the run from verification, tests, completion, changes and an optional LLM judge.", "High needs score ≥ 0.7 and verification passed, files changed and the agent completed. Try it live below."],
  },
  {
    id: "out", title: "Draft PR or comment", module: "github/git-publish.ts",
    body: ["High confidence: commit, push and open a draft pull request. Never auto-merged.", "Low confidence: post an issue comment explaining what it found."],
    chips: ["draft PR", "issue comment"],
  },
];

export const indexSteps: FlowStep[] = [
  { id: "files", title: "Repo files", module: "rag-cli.ts index", body: ["Source files are read from the repository."] },
  {
    id: "chunk", title: "AST chunking", module: "chunker/chunker.ts",
    body: ["Parsed with the TypeScript compiler API, so functions and classes are never split mid-body.", "Every chunk keeps its file path and enclosing class name."],
    code: '{ file_path: "src/auth.ts",\n  class_name: "Session",\n  symbol: "refresh",\n  kind: "method" }',
  },
  { id: "embed", title: "Embed", module: "embeddings/client.ts", body: ["Each chunk becomes a 1536-dimension vector with text-embedding-3-small."] },
  {
    id: "store", title: "Store in pgvector", module: "rag/schema.sql",
    body: ["Chunks and vectors live in PostgreSQL.", "An HNSW index with cosine distance keeps nearest-neighbour search fast."],
    code: "CREATE INDEX code_chunks_embedding_hnsw_idx\n  ON code_chunks\n  USING hnsw (embedding vector_cosine_ops);",
  },
];

export const querySteps: FlowStep[] = [
  { id: "issue", title: "Issue text", module: "context/gather.ts", body: ["The issue description is the search query."] },
  { id: "qembed", title: "Embed query", module: "embeddings/client.ts", body: ["The same model turns the query into a vector, so both live in one space."] },
  {
    id: "search", title: "Nearest chunks", module: "rag/store.ts",
    body: ["Cosine distance finds the top-k closest chunks."],
    code: "SELECT ..., 1 - (embedding <=> $1::vector) AS similarity\nFROM code_chunks\nORDER BY embedding <=> $1::vector\nLIMIT $2",
  },
  { id: "inject", title: "Inject into prompt", module: "context/builder.ts", body: ["Retrieved chunks join the issue and repo tree in the system prompt, so the agent starts with the right files."] },
];

export const evalSteps: FlowStep[] = [
  { id: "run", title: "Run benchmark", module: "eval/benchmark.ts", body: ["Run the agent over the held-out split of the 20-issue dataset."], code: "npm run eval-cli -- benchmark --split test" },
  { id: "score", title: "Score each issue", module: "eval/agent-runner.ts", body: ["Deterministic checks first: file precision and recall, test pass.", "Then an LLM judge scores the diff against a rubric for PR acceptance."] },
  {
    id: "classify", title: "Classify failures", module: "eval/failure-analysis.ts",
    body: ["Every failed issue gets a category, so the biggest cause is visible."],
    chips: ["termination", "context", "tool", "test", "edit", "planning", "memory", "retrieval"],
  },
  { id: "fix", title: "Fix the dominant one", module: "eval/regression.ts", body: ["Change one thing aimed at the most common category, not a prompt tweak per failure."] },
  { id: "compare", title: "Re-run and compare", module: "eval/regression.ts", body: ["The new run is stored and compared with the previous one.", "Metric regressions make the command exit non-zero, which fails CI."] },
];
