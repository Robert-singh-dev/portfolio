import Hero from "@/components/Hero";
import About from "@/components/About";
import Highlights from "@/components/Highlights";
import Skills from "@/components/Skills";
import Experience from "@/components/Experience";
import Workflow from "@/components/Workflow";
import CaseStudies from "@/components/CaseStudies";
import Connect from "@/components/Connect";

import FloatingCodeModel from "@/components/FloatingCodeModel";

export default function HomePage() {
  return (
    <>
      <FloatingCodeModel />
      <Hero />
      <About />
      <Highlights />
      <Skills />
      <Experience />
      <Workflow />
      <CaseStudies />
      <Connect />
    </>
  );
}
