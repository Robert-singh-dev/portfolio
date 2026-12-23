"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { animateBouncyEntrance } from "@/lib/gsapEntrances";

export default function Highlights() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const grid = section.querySelector(".bento-grid");
      animateBouncyEntrance(
        grid,
        [
          {
            el: section.querySelector(".stat-card--left"),
            fromX: -140,
            rotation: -3,
            delay: 0,
          },
          {
            el: section.querySelector(".stat-card--right"),
            fromX: 140,
            rotation: 3,
            delay: 0,
          },
          {
            el: section.querySelector(".bento-stack"),
            fromY: -120,
            rotation: 1.5,
            delay: 0.08,
          },
          {
            el: section.querySelector(".bento-banner"),
            fromY: -120,
            rotation: -1.5,
            delay: 0.2,
          },
        ],
        { start: "top 78%" },
      );

      const counters = Array.from(
        section.querySelectorAll<HTMLElement>(".stat-number[data-target]"),
      );
      counters.forEach((el, idx) => {
        const targetVal = Number(el.dataset.target || "0");
        const suffix = el.dataset.suffix || "";
        const counter = { value: 0 };
        el.textContent = `0${suffix}`;

        gsap.to(counter, {
          value: targetVal,
          duration: 1.45,
          delay: idx * 0.14,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = `${Math.round(counter.value)}${suffix}`;
          },
          scrollTrigger: {
            trigger: grid ?? el,
            start: "top 86%",
            once: true,
          },
        });
      });
    }, section);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <section className="highlights" id="highlights" ref={sectionRef}>
      <div className="container">
        <h2 className="section-heading">
          <span className="white">Key</span>{" "}
          <span className="muted">Highlights</span>
        </h2>

        <div className="bento-grid">
          <div className="bento-card stat-card stat-card--left">
            <div className="stat-number" data-target="25" data-suffix="+">
              25+
            </div>
            <p className="stat-label">Websites collaborated on and contributed</p>
          </div>

          <div className="bento-center">
            <div className="bento-card bento-banner">
              <p>
                Design <span className="accent-inline">to</span> Development
              </p>
            </div>
            <div className="bento-card bento-stack">
              <h3>
                WordPress <span className="accent-inline">&times;</span> Next.js
              </h3>
              <p>
                Combining flexible CMS architecture with modern frontend
                technologies.
              </p>
            </div>
          </div>

          <div className="bento-card stat-card stat-card--right">
            <div className="stat-number" data-target="10" data-suffix="+">
              10+
            </div>
            <p className="stat-label">
              Websites independently handled and delivered
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
