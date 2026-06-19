import { ProposalGenerator } from "@/components/generator/ProposalGenerator";
import { RevealOnScroll } from "@/components/common/RevealOnScroll";
import { About } from "@/components/landing/About";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Pricing } from "@/components/landing/Pricing";

export default function Home() {
  return (
    <>
      <Hero />
      <RevealOnScroll>
        <ProposalGenerator />
      </RevealOnScroll>
      <RevealOnScroll delay={80}>
        <Features />
      </RevealOnScroll>
      <RevealOnScroll delay={120}>
        <HowItWorks />
      </RevealOnScroll>
      <RevealOnScroll delay={160}>
        <Pricing />
      </RevealOnScroll>
      <RevealOnScroll delay={200}>
        <About />
      </RevealOnScroll>
    </>
  );
}
