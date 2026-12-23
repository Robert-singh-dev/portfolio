"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV_LINKS } from "@/data/portfolio";

export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isCaseStudies = pathname.startsWith("/case-stud");

  const headerRef = useRef<HTMLElement | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState<string>("");

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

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

    let observer: IntersectionObserver | null = null;
    if (isHome) {
      const sections = Array.from(document.querySelectorAll("section[id]"));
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
    } else {
      setActiveHref("");
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onDocumentClick);
      document.removeEventListener("keydown", onKeyDown);
      observer?.disconnect();
    };
  }, [isHome]);

  const headerClass = [
    "site-header",
    isScrolled ? "is-scrolled" : "",
    isMenuOpen ? "is-menu-open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const resolveHref = (href: string) => {
    if (!href.startsWith("#")) return href;
    return isHome ? href : `/${href}`;
  };

  const isLinkActive = (href: string) => {
    if (href === "#case-studies" && isCaseStudies) return true;
    return isHome && activeHref === href;
  };

  const renderNavLink = (
    link: { href: string; label: string },
    onClick?: () => void,
  ) => {
    const resolved = resolveHref(link.href);
    const activeClass = isLinkActive(link.href) ? "is-active" : undefined;

    if (resolved.startsWith("#")) {
      return (
        <a
          key={link.href}
          href={resolved}
          className={activeClass}
          onClick={onClick}
        >
          {link.label}
        </a>
      );
    }

    return (
      <Link
        key={link.href}
        href={resolved}
        className={activeClass}
        onClick={onClick}
      >
        {link.label}
      </Link>
    );
  };

  return (
    <header className={headerClass} id="siteHeader" ref={headerRef}>
      <div className="container">
        <div className="header-bar">
          {isHome ? (
            <a className="header-logo" href="#top" aria-label="Robert Singh Home">
              <span className="white">Robert</span>
              <span className="muted">Singh</span>
            </a>
          ) : (
            <Link className="header-logo" href="/" aria-label="Robert Singh Home">
              <span className="white">Robert</span>
              <span className="muted">Singh</span>
            </Link>
          )}

          <nav className="header-nav" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => renderNavLink(link))}
          </nav>

          <div className="header-actions">
            {isHome ? (
              <a className="header-cta" href="#connect">
                <span className="sd-btn-label">
                  Let&apos;s Connect <span aria-hidden="true">&#8599;</span>
                </span>
              </a>
            ) : (
              <Link className="header-cta" href="/#connect">
                <span className="sd-btn-label">
                  Let&apos;s Connect <span aria-hidden="true">&#8599;</span>
                </span>
              </Link>
            )}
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
              {NAV_LINKS.map((link) =>
                renderNavLink(link, () => setIsMenuOpen(false)),
              )}
              {isHome ? (
                <a
                  className="mobile-cta"
                  href="#connect"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <span className="sd-btn-label">
                    Let&apos;s Connect &#8599;
                  </span>
                </a>
              ) : (
                <Link
                  className="mobile-cta"
                  href="/#connect"
                  onClick={() => setIsMenuOpen(false)}
                >
                  <span className="sd-btn-label">
                    Let&apos;s Connect &#8599;
                  </span>
                </Link>
              )}
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
