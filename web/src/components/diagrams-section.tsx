import { ConfidenceGate } from "@/components/diagrams/confidence-gate";
import { FlowPlayer } from "@/components/diagrams/flow-player";
import { LoopMachine } from "@/components/diagrams/loop-machine";
import { ParallelTools } from "@/components/diagrams/parallel-tools";
import { evalSteps, indexSteps, querySteps, runSteps } from "@/content/diagrams";

function Block({ id, tone, kicker, title, text, children }: { id: string; tone: string; kicker: string; title: string; text: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className={`tone-${tone} scroll-mt-8 py-12`}>
      <p className="inline-block rounded-full bg-(--accent)/12 px-3 py-1 text-xs font-medium text-(--accent)">{kicker}</p>
      <h3 id={`${id}-h`} className="mt-2 text-2xl font-light tracking-tight sm:text-3xl">{title}</h3>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-foreground/75">{text}</p>
      <div className="mt-6">{children}</div>
    </section>
  );
}

export function DiagramsSection() {
  return (
    <div id="how" className="mx-auto max-w-6xl px-6 py-16">
      <div className="text-center">
        <h2 className="text-3xl font-light tracking-tight sm:text-5xl">Watch it work.</h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-foreground/75">
          Six diagrams of how a run actually executes. Click any step, press play, or break things on
          purpose. Each one mirrors the real code.
        </p>
      </div>

      <Block id="flow" tone="orange" kicker="1 · End to end" title="From a label to a pull request"
        text="One issue, seven stages. Click a step to see the module behind it and the data it handles.">
        <FlowPlayer steps={runSteps} label="Agent run stages" tone="orange" />
      </Block>

      <Block id="loop" tone="lavender" kicker="2 · Inside the agent" title="The ReAct loop as a state machine"
        text="The same loop under four conditions. The guardrail check runs before every model call, which is where limits and runaway behaviour get caught.">
        <LoopMachine />
      </Block>

      <Block id="tools" tone="mint" kicker="3 · Tool execution" title="Parallel where it is safe, ordered where it is not"
        text="When the model returns several tool calls at once, they are grouped by dependency. Independent calls run together; a call that depends on another waits.">
        <ParallelTools />
      </Block>

      <Block id="gate" tone="rose" kicker="4 · The decision" title="Draft PR or issue comment?"
        text="The confidence gate turns a run into one of two outcomes. Flip the checks and move the threshold to see exactly when it opens a PR.">
        <ConfidenceGate />
      </Block>

      <Block id="retrieval" tone="lavender" kicker="5 · Retrieval" title="How the agent finds the right code"
        text="Indexing happens ahead of time; the query path runs at the start of every run. Both land in the same vector space.">
        <div className="space-y-6">
          <div>
            <p className="mb-3 text-sm font-medium">Index time</p>
            <FlowPlayer steps={indexSteps} label="Indexing stages" tone="lavender" />
          </div>
          <div>
            <p className="mb-3 text-sm font-medium">Query time</p>
            <FlowPlayer steps={querySteps} label="Query stages" tone="lavender" />
          </div>
        </div>
      </Block>

      <Block id="evalloop" tone="sun" kicker="6 · The feedback loop" title="How the agent gets better"
        text="Instead of tweaking a prompt after every failure, each change goes round this loop and is judged by numbers.">
        <FlowPlayer steps={evalSteps} label="Evaluation loop" tone="sun" />
      </Block>
    </div>
  );
}
