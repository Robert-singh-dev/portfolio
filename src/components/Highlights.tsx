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
      animateBouncyEntrance(
        section.querySelector(".bento-grid"),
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
            <div className="stat-number">25+</div>
            <p className="stat-label">Websites collaborated on and contributed</p>
          </div>

          <div className="bento-center">
            <div className="bento-card bento-banner">
              <p>
                Design <span className="muted">to</span> Development
              </p>
            </div>
            <div className="bento-card bento-stack">
              <h3>WordPress &times; Next.js</h3>
              <p>
                Combining flexible CMS architecture with modern frontend
                technologies.
              </p>
            </div>
          </div>

          <div className="bento-card stat-card stat-card--right">
            <div className="stat-number">10+</div>
            <p className="stat-label">
              Websites independently handled and delivered
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
