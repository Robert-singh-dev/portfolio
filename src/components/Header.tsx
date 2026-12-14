"use client";

import { useEffect, useRef, useState } from "react";
import { NAV_LINKS } from "@/data/portfolio";

export default function Header() {
  const headerRef = useRef<HTMLElement | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState<string>("");

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    const onDocumentClick = (e: MouseEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(e.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onDocumentClick);
    document.addEventListener("keydown", onKeyDown);

    const sections = Array.from(document.querySelectorAll("section[id]"));
    let observer: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window && sections.length) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            setActiveHref(`#${entry.target.id}`);
          });
        },
        { rootMargin: "-35% 0px -55% 0px" },
      );

      sections.forEach((sec) => observer?.observe(sec));
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onDocumentClick);
      document.removeEventListener("keydown", onKeyDown);
      observer?.disconnect();
    };
  }, []);

  const headerClass = [
    "site-header",
    isScrolled ? "is-scrolled" : "",
    isMenuOpen ? "is-menu-open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <header className={headerClass} id="siteHeader" ref={headerRef}>
      <div className="container">
        <div className="header-bar">
          <a className="header-logo" href="#top" aria-label="Robert Singh Home">
            <span className="white">Robert</span>
            <span className="muted">Singh</span>
          </a>

          <nav className="header-nav" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={activeHref === link.href ? "is-active" : undefined}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="header-actions">
            <a className="header-cta" href="#connect">
              Let&apos;s Connect <span aria-hidden="true">&#8599;</span>
            </a>
            <button
              type="button"
              className="header-toggle"
              id="headerToggle"
              aria-label="Toggle navigation menu"
              aria-expanded={isMenuOpen}
              aria-controls="mobileMenu"
              onClick={() => setIsMenuOpen((prev) => !prev)}
            >
              <span className="header-toggle-lines" aria-hidden="true">
                <span />
                <span />
              </span>
            </button>
          </div>
        </div>

        <div className="mobile-menu" id="mobileMenu" aria-hidden={!isMenuOpen}>
          <div className="mobile-menu-inner">
            <nav className="mobile-menu-panel" aria-label="Mobile navigation">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className={activeHref === link.href ? "is-active" : undefined}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.label}
                </a>
              ))}
              <a
                className="mobile-cta"
                href="#connect"
                onClick={() => setIsMenuOpen(false)}
              >
                Let&apos;s Connect &#8599;
              </a>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
