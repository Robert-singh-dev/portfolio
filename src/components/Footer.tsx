"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Footer() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <span>&copy; 2026 Robert Singh</span>
        <div className="footer-links">
          {isHome ? (
            <a className="footer-top-link" href="#case-studies">
              Case Studies
            </a>
          ) : (
            <Link className="footer-top-link" href="/#case-studies">
              Case Studies
            </Link>
          )}
          <a className="footer-top-link" href="#top">
            Back to top &#8593;
          </a>
        </div>
      </div>
    </footer>
  );
}
