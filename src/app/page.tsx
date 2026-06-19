import { ProposalGenerator } from "@/components/generator/ProposalGenerator";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Pricing } from "@/components/landing/Pricing";
import { CTA } from "@/components/landing/CTA";

export default function Home() {
  return (
    <>
      <Hero />
      <ProposalGenerator />
      <Features />
      <HowItWorks />
      <Pricing />
      <CTA />
    </>
  );
}
