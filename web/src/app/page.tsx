import { Nav } from "@/components/nav";
import { Hero } from "@/components/hero";
import { StackStrip } from "@/components/stack-strip";
import { Features } from "@/components/features";
import { Weeks } from "@/components/weeks";
import { Reliability } from "@/components/reliability";
import { Evaluation } from "@/components/evaluation";
import { DiagramsSection } from "@/components/diagrams-section";
import { Closing } from "@/components/closing";
import { Footer } from "@/components/footer";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <StackStrip />
        <Features />
        <DiagramsSection />
        <Weeks />
        <Reliability />
        <Evaluation />
        <Closing />
      </main>
      <Footer />
    </>
  );
}
