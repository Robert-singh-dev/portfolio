"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EXPERIENCE_ITEMS, RESUME_URL } from "@/data/portfolio";

export default function Experience() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinStageRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const lineWrapRef = useRef<HTMLDivElement | null>(null);
  const lineFillRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const pinStage = pinStageRef.current;
    const viewport = viewportRef.current;
    const timeline = timelineRef.current;
    const lineWrap = lineWrapRef.current;
    const lineFill = lineFillRef.current;
    if (
      !section ||
      !pinStage ||
      !viewport ||
      !timeline ||
      !lineWrap ||
      !lineFill
    ) {
      return;
    }

    const items = Array.from(timeline.querySelectorAll<HTMLElement>(".exp-item"));
    if (!items.length) return;

    const dots = items.map((item) => item.querySelector<HTMLElement>(".exp-dot"));

    let startY = 0;
    let totalHeight = 1;
    let maxShift = 0;
    let thresholds: number[] = [];
    let ctx: gsap.Context | null = null;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;

    function measure() {
      if (!timeline || !lineWrap || !viewport) return;
      const timelineRect = timeline.getBoundingClientRect();
      const dotCenters = dots.map((dot) => {
        if (!dot) return 0;
        const rect = dot.getBoundingClientRect();
        return rect.top - timelineRect.top + rect.height / 2;
      });

      startY = dotCenters[0];
      const endY = dotCenters[dotCenters.length - 1];
      totalHeight = Math.max(1, endY - startY);

      lineWrap.style.top = `${startY}px`;
      lineWrap.style.height = `${totalHeight}px`;

      thresholds = dotCenters.map(
        (centerY) => (centerY - startY) / totalHeight,
      );
      maxShift = Math.max(0, timeline.scrollHeight - viewport.clientHeight);
    }

    function applyProgress(progress: number, shouldTranslate: boolean) {
      if (!lineFill || !viewport || !timeline) return;
      const clamped = Math.max(0, Math.min(1, progress));
      lineFill.style.transform = `scaleY(${clamped})`;

      if (shouldTranslate) {
        const tipY = startY + clamped * totalHeight;
        const anchorY = viewport.clientHeight * 0.44;
        const rawShift = Math.max(0, tipY - anchorY);
        const endShift = maxShift * Math.pow(clamped, 1.35);
        const shiftY = Math.min(maxShift, Math.max(rawShift, endShift));
        timeline.style.transform = `translate3d(0,${-shiftY}px,0)`;
      } else {
        timeline.style.transform = "";
      }

      thresholds.forEach((threshold, index) => {
        const reached = index === 0 || clamped >= threshold - 0.002;
        items[index].classList.toggle("is-reached", reached);
      });
    }

    function init() {
      if (!section || !pinStage || !timeline) return;
      gsap.registerPlugin(ScrollTrigger);

      if (ctx) {
        ctx.revert();
        ctx = null;
      }

      const isMobile = window.innerWidth <= 960;
      timeline.style.transform = isMobile ? "" : "translate3d(0,0,0)";
      measure();

      const proxy = { p: 0 };
      const pinDistance = Math.max(1150, items.length * 420);

      ctx = gsap.context(() => {
        applyProgress(0, !isMobile);

        gsap.to(proxy, {
          p: 1,
          ease: "none",
          onUpdate: () => {
            applyProgress(proxy.p, !isMobile);
          },
          scrollTrigger: isMobile
            ? {
                trigger: timeline,
                start: "top 75%",
                end: "bottom 75%",
                scrub: true,
                invalidateOnRefresh: true,
                onRefreshInit: () => {
                  timeline.style.transform = "";
                  measure();
                },
                onRefresh: () => {
                  applyProgress(proxy.p, false);
                },
              }
            : {
                trigger: pinStage,
                start: "top top",
                end: `+=${pinDistance}`,
                pin: true,
                pinSpacing: true,
                scrub: true,
                anticipatePin: 1,
                invalidateOnRefresh: true,
                onRefreshInit: () => {
                  timeline.style.transform = "translate3d(0,0,0)";
                  measure();
                },
                onRefresh: () => {
                  applyProgress(proxy.p, true);
                },
              },
        });
      }, section);

      window.__lenis?.resize();
    }

    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        init();
        ScrollTrigger.refresh();
      }, 160);
    };

    const onLoad = () => {
      init();
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };

    window.addEventListener("load", onLoad);
    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);

    init();

    return () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      window.removeEventListener("load", onLoad);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
      ctx?.revert();
    };
  }, []);

  return (
    <section className="experience" id="experience" ref={sectionRef}>
      <div className="exp-pin-stage" ref={pinStageRef}>
        <div className="container">
        <h2 className="section-heading">
          <span className="white">Professional</span>{" "}
          <span className="muted">Experience</span>
        </h2>

        <div className="exp-panel">
          <div className="exp-layout">
            <div className="exp-left">
              <span className="exp-pill">2023 &mdash; Present</span>
              <h3 className="exp-headline">
                Building Custom WordPress &amp;{" "}
                <span className="muted">Headless Web Experiences</span>
              </h3>
              <p className="exp-subtext">
                From UI prototyping in Figma to modular ACF themes, decoupled
                Next.js frontends, and interactive motion systems.
              </p>
              <a
                className="exp-resume-link"
                href={RESUME_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="sd-btn-label">
                  View Resume <span aria-hidden="true">&#8599;</span>
                </span>
              </a>
            </div>

            <div className="exp-right">
              <div className="exp-viewport" ref={viewportRef}>
                <div className="exp-timeline" ref={timelineRef}>
                  <div
                    className="exp-line-wrap"
                    ref={lineWrapRef}
                    aria-hidden="true"
                  >
                    <div className="exp-line-fill" ref={lineFillRef} />
                    <div className="exp-line-tail" />
                  </div>

                  {EXPERIENCE_ITEMS.map((item) => (
                    <article
                      key={item.step}
                      className={`exp-item${item.step === 0 ? " is-reached" : ""}`}
                      data-step={item.step}
                    >
                      <span className="exp-dot" aria-hidden="true" />
                      <div className="exp-text">
                        <span className="exp-period">{item.period}</span>
                        <h4 className="exp-role">{item.role}</h4>
                        <div className="exp-company">{item.company}</div>
                        <p className="exp-desc">{item.description}</p>
                      </div>
                      <div className="exp-meta-card">
                        <span className="exp-meta-label">Core Stack</span>
                        <ul className="exp-tags">
                          {item.stack.map((tech) => (
                            <li key={tech}>{tech}</li>
                          ))}
                        </ul>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
}
