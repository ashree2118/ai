import { Nav } from "@/components/nav";
import { Hero } from "@/components/hero";
import { StackStrip } from "@/components/stack-strip";
import { Features } from "@/components/features";

export default function Home() {
  return (
    <main>
      <Nav />
      <Hero />
      <StackStrip />
      <Features />
    </main>
  );
}
