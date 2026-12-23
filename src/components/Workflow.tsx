"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { animateBouncyEntrance } from "@/lib/gsapEntrances";

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.02c-3.34.73-4.04-1.61-4.04-1.61a3.18 3.18 0 0 0-1.33-1.76c-1.09-.74.08-.73.08-.73a2.52 2.52 0 0 1 1.84 1.24 2.56 2.56 0 0 0 3.5 1 2.56 2.56 0 0 1 .76-1.61c-2.67-.3-5.47-1.33-5.47-5.93a4.64 4.64 0 0 1 1.24-3.22 4.31 4.31 0 0 1 .12-3.18s1-.32 3.3 1.23a11.38 11.38 0 0 1 6 0c2.3-1.55 3.3-1.23 3.3-1.23a4.31 4.31 0 0 1 .12 3.18 4.64 4.64 0 0 1 1.24 3.22c0 4.61-2.8 5.62-5.48 5.92a2.87 2.87 0 0 1 .82 2.23v3.3c0 .32.22.7.83.58A12 12 0 0 0 12 .5Z" />
    </svg>
  );
}

export default function Workflow() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const wfCards = Array.from(
        section.querySelectorAll<HTMLElement>(".wf-card"),
      );
      const subtleUxEase = { duration: 0.72, ease: "back.out(1.2)" };

      if (wfCards.length >= 2) {
        animateBouncyEntrance(
          section.querySelector(".workflow-grid"),
          [
            { el: wfCards[0], fromX: -44, rotation: -1.4, delay: 0 },
            { el: wfCards[1], fromX: 44, rotation: 1.4, delay: 0.06 },
          ],
          { start: "top 76%", ...subtleUxEase },
        );
      }
      if (wfCards[2]) {
        animateBouncyEntrance(
          wfCards[2],
          [{ el: wfCards[2], fromY: -36, rotation: 0.9, delay: 0 }],
          { start: "top 80%", ...subtleUxEase },
        );
      }

      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }, section);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <section className="workflow" id="workflow" ref={sectionRef}>
      <div className="container">
        <div className="workflow-header">
          <h2 className="section-heading">
            <span className="white">Workflow</span>{" "}
            <span className="muted">Solutions</span>
          </h2>
          <p className="workflow-intro">
            Open-source starters, ACF scaffolding tools, and production
            WordPress-to-Next.js migrations built to streamline agency delivery.
          </p>
        </div>

        <div className="workflow-grid">
          {/* Solution 1: Headless Web Starter */}
          <article className="wf-card">
            <div className="wf-body">
              <div className="wf-card-top">
                <span className="wf-badge">Starter Architecture</span>
                <span className="wf-index">01</span>
              </div>

              <h3 className="wf-title">Headless Web Starter</h3>
              <p className="wf-desc">
                A reusable starter kit for launching decoupled web projects
                faster&mdash;connecting a WordPress CMS backend with a modern
                React and Next.js frontend out of the box.
              </p>

              <ul className="wf-points">
                <li>Standardized folder structure for rapid project kickoff</li>
                <li>Pre-configured decoupled API data-fetching patterns</li>
                <li>Built for maintainable, page-builder-free delivery</li>
              </ul>
            </div>

            <div className="wf-footer">
              <ul className="wf-tags">
                <li>Next.js</li>
                <li>React</li>
                <li>Headless WP</li>
                <li>REST API</li>
              </ul>

              <div className="wf-actions">
                <a
                  className="wf-link"
                  href="https://github.com/Robert-singh-dev/headless-web-starter"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="sd-btn-label">
                    <GitHubIcon />
                    GitHub <span aria-hidden="true">&#8599;</span>
                  </span>
                </a>
              </div>
            </div>
          </article>

          {/* Solution 2: ACF Component Generator */}
          <article className="wf-card">
            <div className="wf-body">
              <div className="wf-card-top">
                <span className="wf-badge">Developer Tooling</span>
                <span className="wf-index">02</span>
              </div>

              <h3 className="wf-title">ACF Component Generator</h3>
              <p className="wf-desc">
                A workflow automation tool designed to eliminate repetitive
                boilerplate when building modular ACF Flexible Content sections
                in custom WordPress themes.
              </p>

              <ul className="wf-points">
                <li>
                  Generates consistent PHP, CSS, and JS module scaffolding
                </li>
                <li>Enforces clean naming and reusable section architecture</li>
                <li>Cuts manual setup time across multi-section builds</li>
              </ul>
            </div>

            <div className="wf-footer">
              <ul className="wf-tags">
                <li>WordPress</li>
                <li>ACF Flexible</li>
                <li>PHP</li>
                <li>Automation</li>
              </ul>

              <div className="wf-actions">
                <a
                  className="wf-link"
                  href="https://github.com/Robert-singh-dev/acf-component-generator"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="sd-btn-label">
                    <GitHubIcon />
                    GitHub <span aria-hidden="true">&#8599;</span>
                  </span>
                </a>
              </div>
            </div>
          </article>

          {/* Featured Build: Complete WordPress -> Next.js Conversion */}
          <article className="wf-card wf-card--featured">
            <div className="wf-featured-main">
              <div className="wf-card-top">
                <span className="wf-badge">
                  Featured Build &middot; Full Migration
                </span>
                <span className="wf-index">03</span>
              </div>

              <div className="wf-body">
                <h3 className="wf-featured-title">
                  Honeycomb Frontend &mdash;{" "}
                  <span className="muted">Complete WordPress to Next.js</span>
                </h3>
                <p className="wf-desc">
                  Converted a full traditional WordPress agency website into a
                  decoupled Next.js frontend&mdash;preserving WordPress and ACF
                  Flexible Content for editorial control while upgrading the
                  presentation layer to modular React components, optimized
                  media delivery, and fast edge hosting.
                </p>
              </div>

              <div className="wf-footer">
                <ul className="wf-tags">
                  <li>Next.js</li>
                  <li>TypeScript</li>
                  <li>React</li>
                  <li>Headless WP</li>
                  <li>ACF</li>
                  <li>Vercel</li>
                </ul>

                <div className="wf-actions">
                  <a
                    className="wf-link"
                    href="https://github.com/Robert-singh-dev/honeycomb-frontend"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="sd-btn-label">
                      <GitHubIcon />
                      View Repository <span aria-hidden="true">&#8599;</span>
                    </span>
                  </a>
                </div>
              </div>
            </div>

            <div className="wf-arch" aria-label="Headless migration architecture">
              <span className="wf-arch-label">Migration Pipeline</span>

              <div className="wf-arch-step">
                <div>
                  <strong>WordPress + ACF Backend</strong>
                  <span>Flexible content layouts, menus &amp; CPTs</span>
                </div>
                <span className="wf-arch-chip">CMS</span>
              </div>

              <span className="wf-arch-arrow" aria-hidden="true">
                &#8595;
              </span>

              <div className="wf-arch-step">
                <div>
                  <strong>Decoupled API Layer</strong>
                  <span>Structured JSON content &amp; dynamic routing</span>
                </div>
                <span className="wf-arch-chip">REST</span>
              </div>

              <span className="wf-arch-arrow" aria-hidden="true">
                &#8595;
              </span>

              <div className="wf-arch-step wf-arch-step--highlight">
                <div>
                  <strong>Next.js Frontend</strong>
                  <span>TypeScript components, next/image &amp; edge deploy</span>
                </div>
                <span className="wf-arch-chip">Frontend</span>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
