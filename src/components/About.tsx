"use client";

import { Fragment, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

function renderWords(text: string) {
  return text.split(/(\s+)/).map((part, idx) => {
    if (!part) return null;
    if (/^\s+$/.test(part)) {
      return <Fragment key={`ws-${idx}`}>{part}</Fragment>;
    }
    return (
      <span key={`w-${idx}`} className="about-word">
        {part}
      </span>
    );
  });
}

export default function About() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    const content = contentRef.current;
    if (!section || !heading || !content) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const words = section.querySelectorAll<HTMLElement>(".about-word");
      if (!words.length) return;

      gsap.set(words, { opacity: 0.38 });

      gsap.to(words, {
        opacity: 1,
        ease: "none",
        duration: 0.25,
        stagger: 0.04,
        scrollTrigger: {
          trigger: heading,
          start: "top 88%",
          endTrigger: content,
          end: "bottom 72%",
          scrub: 0.45,
          invalidateOnRefresh: true,
        },
      });
    }, section);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <section className="about" id="about" ref={sectionRef}>
      <div className="container">
        <h2 className="section-heading" ref={headingRef}>
          <span className="white">{renderWords("About")}</span>{" "}
          <span className="muted">{renderWords("Me")}</span>
        </h2>

        <div className="about-content" ref={contentRef}>
          <p>
            {renderWords("I'm Robert, a Bangalore-based ")}
            <span className="highlight">{renderWords("Web Developer")}</span>
            {renderWords(" with ")}
            <span className="highlight">
              <span className="accent-inline">{renderWords("3+ years")}</span>
              {renderWords(" of experience")}
            </span>
            {renderWords(", currently working at ")}
            <span className="highlight accent-underline">
              {renderWords("Honeycomb")}
            </span>
            {renderWords(
              ". My core focus is building custom WordPress themes from scratch without relying on page builders, along with developing modern headless CMS architectures.",
            )}
          </p>
          <p>
            {renderWords("I particularly enjoy working with decoupled ")}
            <span className="highlight accent-underline">
              {renderWords("React/Next.js")}
            </span>
            {renderWords(
              " frontends integrated with headless CMS backends, optimizing developer workflows, and establishing scalable, maintainable coding solutions.",
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
