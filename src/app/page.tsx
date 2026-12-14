import WaterBackground from "@/components/WaterBackground";
import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Highlights from "@/components/Highlights";
import Skills from "@/components/Skills";
import Experience from "@/components/Experience";
import Workflow from "@/components/Workflow";
import Connect from "@/components/Connect";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <>
      <WaterBackground />
      <SmoothScroll />
      <Header />
      <Hero />
      <About />
      <Highlights />
      <Skills />
      <Experience />
      <Workflow />
      <Connect />
      <Footer />
    </>
  );
}
