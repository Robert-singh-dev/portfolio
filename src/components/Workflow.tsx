"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { animateBouncyEntrance } from "@/lib/gsapEntrances";

interface WorkflowBuild {
  id: string;
  index: string;
  kicker: string;
  title: string;
  subtitle: string;
  description: string;
  metaLeft: string;
  metaRight: string;
  tags: string[];
  repoUrl: string;
  repoLabel: string;
}

const WORKFLOW_BUILDS: WorkflowBuild[] = [
  {
    id: "headless-web-starter",
    index: "01",
    kicker: "Starter Kit",
    title: "Headless Web Starter",
    subtitle: "WordPress CMS + Next.js App Router",
    description:
      "A decoupled starter kit with pre-configured WordPress REST API fetching, clean folder structure, and zero page-builder overhead.",
    metaLeft: "Starter",
    metaRight: "WP + Next.js",
    tags: ["Next.js", "React", "Headless WP", "REST API"],
    repoUrl: "https://github.com/Robert-singh-dev/headless-web-starter",
    repoLabel: "GitHub",
  },
  {
    id: "acf-component-generator",
    index: "02",
    kicker: "Dev Tooling",
    title: "ACF Component Generator",
    subtitle: "Modular WordPress Scaffolding",
    description:
      "Workflow automation that scaffolds consistent PHP, CSS, and JS files for ACF Flexible Content sections so custom themes stay clean at scale.",
    metaLeft: "Tooling",
    metaRight: "ACF Modules",
    tags: ["WordPress", "ACF Flexible", "PHP", "Automation"],
    repoUrl: "https://github.com/Robert-singh-dev/acf-component-generator",
    repoLabel: "GitHub",
  },
  {
    id: "honeycomb-frontend",
    index: "03",
    kicker: "Full Migration",
    title: "Honeycomb Frontend",
    subtitle: "WordPress to Decoupled Next.js",
    description:
      "Converted a traditional agency WordPress build into a decoupled Next.js frontend—keeping ACF editorial flexibility while upgrading to TypeScript, next/image, and Vercel.",
    metaLeft: "Production",
    metaRight: "Edge Deploy",
    tags: ["Next.js", "TypeScript", "React", "Headless WP", "ACF", "Vercel"],
    repoUrl: "https://github.com/Robert-singh-dev/honeycomb-frontend",
    repoLabel: "View Repository",
  },
];

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.02c-3.34.73-4.04-1.61-4.04-1.61a3.18 3.18 0 0 0-1.33-1.76c-1.09-.74.08-.73.08-.73a2.52 2.52 0 0 1 1.84 1.24 2.56 2.56 0 0 0 3.5 1 2.56 2.56 0 0 1 .76-1.61c-2.67-.3-5.47-1.33-5.47-5.93a4.64 4.64 0 0 1 1.24-3.22 4.31 4.31 0 0 1 .12-3.18s1-.32 3.3 1.23a11.38 11.38 0 0 1 6 0c2.3-1.55 3.3-1.23 3.3-1.23a4.31 4.31 0 0 1 .12 3.18 4.64 4.64 0 0 1 1.24 3.22c0 4.61-2.8 5.62-5.48 5.92a2.87 2.87 0 0 1 .82 2.23v3.3c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z" />
    </svg>
  );
}

export default function Workflow() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinStageRef = useRef<HTMLDivElement | null>(null);
  const deckRef = useRef<HTMLDivElement | null>(null);
  const pinTriggerRef = useRef<ScrollTrigger | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isDesktopMode, setIsDesktopMode] = useState(false);

  const total = WORKFLOW_BUILDS.length;

  useEffect(() => {
    const section = sectionRef.current;
    const pinStage = pinStageRef.current;
    const deck = deckRef.current;
    if (!section || !pinStage || !deck) return;

    const cards = Array.from(deck.querySelectorAll<HTMLElement>(".wf-deck-card"));
    if (cards.length < 3) return;

    let ctx: gsap.Context | null = null;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;

    function init() {
      if (!section || !pinStage || !deck) return;
      gsap.registerPlugin(ScrollTrigger);

      if (ctx) {
        ctx.revert();
        ctx = null;
      }
      pinTriggerRef.current = null;

      const isMobile = window.innerWidth <= 960;
      setIsDesktopMode(!isMobile);

      if (isMobile) {
        cards.forEach((card) => {
          gsap.set(card, { clearProps: "transform,opacity,zIndex" });
        });

        ctx = gsap.context(() => {
          animateBouncyEntrance(
            section.querySelector(".wf-stage"),
            [
              {
                el: section.querySelector(".wf-stage-left"),
                fromY: 28,
                rotation: 0,
                delay: 0,
              },
              {
                el: section.querySelector(".wf-deck-col"),
                fromY: 32,
                rotation: 0,
                delay: 0.06,
              },
            ],
            { start: "top 82%", duration: 0.68, ease: "back.out(1.2)" },
          );
        }, section);

        window.__lenis?.resize();
        return;
      }

      const pinDistance = 1400;

      ctx = gsap.context(() => {
        // Initial stacked pose: Card 0 in front, Card 1 & Card 2 peeking cleanly behind
        gsap.set(cards[0], { y: 0, scale: 1, opacity: 1, zIndex: 3 });
        gsap.set(cards[1], { y: -48, scale: 0.94, opacity: 0.92, zIndex: 2 });
        gsap.set(cards[2], { y: -92, scale: 0.88, opacity: 0.84, zIndex: 1 });
        setActiveIndex(0);

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: pinStage,
            start: "top top",
            end: `+=${pinDistance}`,
            pin: true,
            pinSpacing: true,
            scrub: 0.65,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              const nextIdx = p < 0.34 ? 0 : p < 0.82 ? 1 : 2;
              setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
            },
          },
        });

        pinTriggerRef.current = tl.scrollTrigger ?? null;

        // Phase 1 (0 -> 0.5): Peel Card 0 smoothly forward & tuck to back; Card 1 glides to front
        tl.to(
          cards[0],
          { y: 42, scale: 1.03, opacity: 0, duration: 0.3, ease: "power2.inOut" },
          0,
        )
          .to(
            cards[1],
            { y: 0, scale: 1, opacity: 1, duration: 0.38, ease: "power2.out" },
            0.04,
          )
          .to(
            cards[2],
            { y: -48, scale: 0.94, opacity: 0.92, duration: 0.38, ease: "power2.out" },
            0.04,
          )
          .set(cards[0], { zIndex: 1, y: -108, scale: 0.86 }, 0.32)
          .set(cards[1], { zIndex: 3 }, 0.32)
          .set(cards[2], { zIndex: 2 }, 0.32)
          .to(
            cards[0],
            { y: -92, scale: 0.88, opacity: 0.84, duration: 0.16, ease: "power2.out" },
            0.34,
          )

          // Phase 2 (0.5 -> 1.0): Peel Card 1 smoothly forward & tuck to back; Card 2 glides to front
          .to(
            cards[1],
            { y: 42, scale: 1.03, opacity: 0, duration: 0.3, ease: "power2.inOut" },
            0.5,
          )
          .to(
            cards[2],
            { y: 0, scale: 1, opacity: 1, duration: 0.38, ease: "power2.out" },
            0.54,
          )
          .to(
            cards[0],
            { y: -48, scale: 0.94, opacity: 0.92, duration: 0.38, ease: "power2.out" },
            0.54,
          )
          .set(cards[1], { zIndex: 1, y: -108, scale: 0.86 }, 0.82)
          .set(cards[2], { zIndex: 3 }, 0.82)
          .set(cards[0], { zIndex: 2 }, 0.82)
          .to(
            cards[1],
            { y: -92, scale: 0.88, opacity: 0.84, duration: 0.16, ease: "power2.out" },
            0.84,
          );
      }, section);

      window.__lenis?.resize();
    }

    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        init();
        ScrollTrigger.sort();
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
      pinTriggerRef.current = null;
      ctx?.revert();
    };
  }, []);

  const selectCard = (idx: number) => {
    const st = pinTriggerRef.current;
    if (isDesktopMode && st && st.end > st.start) {
      const targetProgress = idx === 0 ? 0 : idx === 1 ? 0.5 : 1;
      const targetY = st.start + targetProgress * (st.end - st.start);
      if (window.__lenis) {
        window.__lenis.scrollTo(targetY, { duration: 0.85 });
      } else {
        window.scrollTo({ top: targetY, behavior: "smooth" });
      }
      return;
    }
    setActiveIndex(idx);
  };

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (isDesktopMode || e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (isDesktopMode || !touchStartRef.current || e.changedTouches.length !== 1) {
      return;
    }
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
  };

  const handleDeckPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    card.style.setProperty("--mx", `${x.toFixed(1)}%`);
    card.style.setProperty("--my", `${y.toFixed(1)}%`);
  };

  return (
    <section className="workflow" id="workflow" ref={sectionRef}>
      <div className="wf-pin-stage" ref={pinStageRef}>
        <div className="container">
          <div className="wf-stage">
            {/* Left Column: Editorial Heading & Monochrome Card Index */}
            <div className="wf-stage-left">
              <h2 className="section-heading">
                <span className="white">Workflow</span>{" "}
                <span className="muted">Solutions</span>
              </h2>

              <p className="wf-stage-intro">
                Open-source starters, ACF scaffolding tools, and production
                WordPress-to-Next.js builds engineered to cut repetitive setup.
              </p>

              <div
                className="wf-selector"
                role="tablist"
                aria-label="Workflow solutions"
              >
                {WORKFLOW_BUILDS.map((item, idx) => {
                  const isSelected = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      aria-controls={`wf-card-${item.id}`}
                      className={`wf-selector-item${isSelected ? " is-active" : ""}`}
                      onClick={() => selectCard(idx)}
                    >
                      <span className="wf-selector-num">{item.index}</span>
                      <span className="wf-selector-meta">
                        <span className="wf-selector-title">{item.title}</span>
                        <span className="wf-selector-sub">{item.kicker}</span>
                      </span>
                      <span className="wf-selector-dot" aria-hidden="true" />
                    </button>
                  );
                })}
              </div>

              {/* Mobile-only arrows */}
              <div className="wf-deck-controls">
                <span className="wf-deck-counter">
                  {String(activeIndex + 1).padStart(2, "0")} /{" "}
                  {String(total).padStart(2, "0")}
                </span>
                <div className="wf-deck-arrows">
                  <button
                    type="button"
                    className="blog-slider-arrow"
                    onClick={handlePrev}
                    aria-label="Previous workflow card"
                  >
                    <span className="sd-btn-label">
                      <span aria-hidden="true">&larr;</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    className="blog-slider-arrow"
                    onClick={handleNext}
                    aria-label="Next workflow card"
                  >
                    <span className="sd-btn-label">
                      <span aria-hidden="true">&rarr;</span>
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Interactive Monochrome Stacked Card Deck */}
            <div
              className="wf-deck-col"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              <div className="wf-deck" ref={deckRef} aria-live="polite">
                {WORKFLOW_BUILDS.map((item, idx) => {
                  const slot = (idx - activeIndex + total) % total;
                  const isFront = idx === activeIndex;

                  return (
                    <article
                      key={item.id}
                      id={`wf-card-${item.id}`}
                      data-slot={isDesktopMode ? undefined : slot}
                      className={`wf-deck-card${isFront ? " is-front" : ""}`}
                      onClick={!isFront ? () => selectCard(idx) : undefined}
                      onPointerMove={isFront ? handleDeckPointerMove : undefined}
                      aria-hidden={!isFront}
                    >
                      <div className="wf-deck-header">
                        <span className="wf-deck-header-left">
                          <span className="wf-deck-idx">{item.index}</span>
                          <span className="wf-deck-kicker">{item.title}</span>
                        </span>
                        <span className="wf-deck-header-badge">
                          {item.kicker}
                        </span>
                      </div>

                      <div className="wf-deck-surface">
                        <div className="wf-deck-sheen" aria-hidden="true" />

                        <div className="wf-deck-body">
                          <div className="wf-deck-subline">
                            <span>{item.metaLeft}</span>
                            <span aria-hidden="true">&middot;</span>
                            <span>{item.metaRight}</span>
                          </div>

                          <h3 className="wf-deck-title">{item.title}</h3>
                          <p className="wf-deck-subtitle">{item.subtitle}</p>
                          <p className="wf-deck-desc">{item.description}</p>
                        </div>

                        <div className="wf-deck-footer">
                          <ul className="wf-tags">
                            {item.tags.map((tag) => (
                              <li key={tag}>{tag}</li>
                            ))}
                          </ul>

                          <a
                            className="wf-link"
                            href={item.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            tabIndex={isFront ? 0 : -1}
                          >
                            <span className="sd-btn-label">
                              <GitHubIcon />
                              {item.repoLabel}{" "}
                              <span aria-hidden="true">&#8599;</span>
                            </span>
                          </a>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
