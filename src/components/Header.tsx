"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { NAV_LINKS, RESUME_URL } from "@/data/portfolio";

export default function Header() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isCaseStudies = pathname.startsWith("/case-stud");

  const headerRef = useRef<HTMLElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeHref, setActiveHref] = useState<string>("");

  const closeMenuAndUnlock = () => {
    window.__lenis?.start();
    document.documentElement.style.overflow = "";
    setIsMenuOpen(false);
  };

  useEffect(() => {
    closeMenuAndUnlock();
  }, [pathname]);

  useEffect(() => {
    if (isMenuOpen) {
      window.__lenis?.stop();
      document.documentElement.style.overflow = "hidden";
    } else {
      window.__lenis?.start();
      document.documentElement.style.overflow = "";
    }

    return () => {
      window.__lenis?.start();
      document.documentElement.style.overflow = "";
    };
  }, [isMenuOpen]);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };

    const onDocumentClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !headerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        closeMenuAndUnlock();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenuAndUnlock();
    };

    const onResize = () => {
      if (window.innerWidth > 1024) {
        closeMenuAndUnlock();
      }
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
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
      window.removeEventListener("resize", onResize);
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

  const renderMobileNavLink = (
    link: { href: string; label: string },
    index: number,
  ) => {
    const resolved = resolveHref(link.href);
    const activeClass = isLinkActive(link.href)
      ? "mobile-nav-link is-active"
      : "mobile-nav-link";
    const style = { "--item-idx": index } as CSSProperties;
    const itemNum = String(index + 1).padStart(2, "0");

    const inner = (
      <>
        <span className="mobile-nav-left">
          <span className="mobile-nav-num">{itemNum}</span>
          <span className="mobile-nav-text">{link.label}</span>
        </span>
        <span className="mobile-nav-arrow" aria-hidden="true">
          &#8599;
        </span>
      </>
    );

    if (resolved.startsWith("#")) {
      return (
        <a
          key={link.href}
          href={resolved}
          className={activeClass}
          style={style}
          onClick={closeMenuAndUnlock}
        >
          {inner}
        </a>
      );
    }

    return (
      <Link
        key={link.href}
        href={resolved}
        className={activeClass}
        style={style}
        onClick={closeMenuAndUnlock}
      >
        {inner}
      </Link>
    );
  };

  return (
    <>
      <header className={headerClass} id="siteHeader" ref={headerRef}>
        <div className="container">
          <div className="header-bar">
            {isHome ? (
              <a
                className="header-logo"
                href="#top"
                aria-label="Robert Singh Home"
                onClick={isMenuOpen ? closeMenuAndUnlock : undefined}
              >
                <span className="white">Robert</span>
                <span className="muted">Singh</span>
              </a>
            ) : (
              <Link
                className="header-logo"
                href="/"
                aria-label="Robert Singh Home"
                onClick={isMenuOpen ? closeMenuAndUnlock : undefined}
              >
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
                aria-label={
                  isMenuOpen ? "Close navigation menu" : "Open navigation menu"
                }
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
        </div>
      </header>

      <div
        className={`mobile-menu${isMenuOpen ? " is-open" : ""}`}
        id="mobileMenu"
        ref={menuRef}
        aria-hidden={!isMenuOpen}
      >
        <div className="mobile-menu-inner">
          <div className="mobile-menu-kicker">
            <span>Navigation</span>
            <span>0{NAV_LINKS.length} Sections</span>
          </div>

          <nav className="mobile-menu-panel" aria-label="Mobile navigation">
            {NAV_LINKS.map((link, idx) => renderMobileNavLink(link, idx))}
          </nav>

          <div className="mobile-menu-footer">
            {isHome ? (
              <a
                className="mobile-cta"
                href="#connect"
                onClick={closeMenuAndUnlock}
              >
                <span className="sd-btn-label">
                  Let&apos;s Connect <span aria-hidden="true">&#8599;</span>
                </span>
              </a>
            ) : (
              <Link
                className="mobile-cta"
                href="/#connect"
                onClick={closeMenuAndUnlock}
              >
                <span className="sd-btn-label">
                  Let&apos;s Connect <span aria-hidden="true">&#8599;</span>
                </span>
              </Link>
            )}

            <div className="mobile-menu-meta">
              <span className="mobile-menu-loc">Bengaluru &middot; India</span>
              <div className="mobile-menu-socials">
                <a
                  href="https://github.com/Robert-singh-dev"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
                <a
                  href="https://www.linkedin.com/in/robert-singh-w/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn
                </a>
                <a
                  href={RESUME_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Resume
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
