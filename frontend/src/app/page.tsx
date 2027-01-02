import { Hero } from "@/components/hero";
import { About } from "@/components/sections/about";
import { Contact } from "@/components/sections/contact";
import { Experience } from "@/components/sections/experience";
import { Projects } from "@/components/sections/projects";
import { Research } from "@/components/sections/research";
import { Skills } from "@/components/sections/skills";

export default function Home() {
  return (
    <>
      <Hero />
      <Projects />
      <Research />
      <Experience />
      <About />
      <Skills />
      <Contact />
    </>
  );
}
