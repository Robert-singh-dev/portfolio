"use client";

import Link from "next/link";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { CASE_STUDY_POSTS } from "@/data/caseStudies";
import { animateBouncyEntrance } from "@/lib/gsapEntrances";

export default function CaseStudies() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const [slidesPerView, setSlidesPerView] = useState(2);
  const [slideIndex, setSlideIndex] = useState(0);

  const totalPosts = CASE_STUDY_POSTS.length;
  const maxIndex = Math.max(0, totalPosts - slidesPerView);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 960px)");
    const syncViewport = () => {
      const nextPerView = mq.matches ? 1 : 2;
      setSlidesPerView(nextPerView);
      setSlideIndex((prev) =>
        Math.min(prev, Math.max(0, totalPosts - nextPerView)),
      );
    };

    syncViewport();
    mq.addEventListener("change", syncViewport);
    return () => {
      mq.removeEventListener("change", syncViewport);
    };
  }, [totalPosts]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      animateBouncyEntrance(
        section.querySelector(".blog-slider"),
        [
          {
            el: section.querySelector(".blog-slider-viewport"),
            fromY: 38,
            rotation: 0,
            delay: 0,
          },
        ],
        { start: "top 80%", duration: 0.72, ease: "back.out(1.2)" },
      );
    }, section);

    return () => {
      ctx.revert();
    };
  }, []);

  const handlePrev = () => {
    setSlideIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const handleNext = () => {
    setSlideIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
    };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchStartRef.current || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = e.changedTouches[0].clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      if (dx < 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      handlePrev();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      handleNext();
    }
  };

  const rangeStart = String(slideIndex + 1).padStart(2, "0");
  const rangeEnd = String(
    Math.min(totalPosts, slideIndex + slidesPerView),
  ).padStart(2, "0");
  const totalLabel = String(totalPosts).padStart(2, "0");
  const statusLabel =
    slidesPerView > 1
      ? `${rangeStart}–${rangeEnd} / ${totalLabel}`
      : `${rangeStart} / ${totalLabel}`;

  const sliderStyle = {
    "--slide-index": slideIndex,
  } as CSSProperties;

  return (
    <section className="case-studies" id="case-studies" ref={sectionRef}>
      <div className="container">
        <div className="workflow-header">
          <h2 className="section-heading">
            <span className="white">Case</span>{" "}
            <span className="muted">Studies</span>
          </h2>
          <div className="blog-header-side">
            <p className="workflow-intro">
              Practical guides and architectural notes on custom WordPress
              themes, reusable section components, and security checks.
            </p>

            <div
              className="blog-slider-controls"
              aria-label="Case study slider controls"
            >
              <span className="blog-slider-counter" aria-live="polite">
                {statusLabel}
              </span>
              <div className="blog-slider-arrows">
                <button
                  type="button"
                  className="blog-slider-arrow"
                  onClick={handlePrev}
                  aria-label="Previous case study"
                >
                  <span className="sd-btn-label">
                    <span aria-hidden="true">&larr;</span>
                  </span>
                </button>
                <button
                  type="button"
                  className="blog-slider-arrow"
                  onClick={handleNext}
                  aria-label="Next case study"
                >
                  <span className="sd-btn-label">
                    <span aria-hidden="true">&rarr;</span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div
          className="blog-slider"
          style={sliderStyle}
          role="region"
          aria-roledescription="carousel"
          aria-label="Case Studies"
          onKeyDown={handleKeyDown}
        >
          <div
            className="blog-slider-viewport"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="blog-slider-track">
              {CASE_STUDY_POSTS.map((post, idx) => {
                const isVisibleSlide =
                  idx >= slideIndex && idx < slideIndex + slidesPerView;
                return (
                  <div
                    className="blog-slide"
                    key={post.slug}
                    aria-hidden={!isVisibleSlide}
                  >
                    <Link
                      href={`/case-studies/${post.slug}`}
                      className="wf-card blog-card"
                      tabIndex={isVisibleSlide ? 0 : -1}
                    >
                      <div className="wf-body">
                        <div className="wf-card-top">
                          <span className="wf-badge">{post.category}</span>
                          <span className="wf-index">
                            {post.index} &middot; {post.readTime}
                          </span>
                        </div>

                        <h3 className="blog-card-title">{post.title}</h3>
                        <p className="blog-card-excerpt">{post.excerpt}</p>
                      </div>

                      <div className="blog-card-footer">
                        <ul className="wf-tags">
                          {post.tags.map((tag) => (
                            <li key={tag}>{tag}</li>
                          ))}
                        </ul>

                        <span className="blog-read-more">
                          Read Article <span aria-hidden="true">&rarr;</span>
                        </span>
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="blog-slider-dots" role="tablist" aria-label="Slides">
            {Array.from({ length: maxIndex + 1 }).map((_, idx) => (
              <button
                key={`slide-dot-${idx}`}
                type="button"
                role="tab"
                aria-selected={idx === slideIndex}
                aria-label={`Show slide ${idx + 1}`}
                className={`blog-slider-dot${idx === slideIndex ? " is-active" : ""}`}
                onClick={() => setSlideIndex(idx)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
