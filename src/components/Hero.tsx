import { RESUME_URL } from "@/data/portfolio";

export default function Hero() {
  return (
    <section className="hero">
      <div className="container">
        <div className="hero-inner">
          <div className="hero-top-meta">
            <span className="hero-status-pill">
              <span className="hero-status-dot" aria-hidden="true" />
              Bengaluru &middot; <span className="accent-inline">3+</span> Yrs Exp
            </span>
            <span className="hero-stack-meta">
              WordPress <span className="accent-inline">&times;</span> Next.js
            </span>
          </div>

          <p className="hero-role" aria-label="Frontend Developer">
            <span className="hero-role-primary">Frontend</span>
            <span className="hero-role-secondary">Developer</span>
          </p>

          <div className="hero-portrait-stage">
            <h1 className="hero-name" aria-label="Robert Singh">
              <span className="first-name">Robert</span>
              <span className="last-name">Singh</span>
            </h1>

            <div className="hero-image-wrap">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/robert-profile.png"
                alt="Robert Singh portrait"
                width={476}
                height={499}
              />
            </div>
          </div>

          <div className="hero-bottom-meta">
            <p className="hero-intro">
              Building custom WordPress themes without page builders and
              decoupled React &amp; Next.js frontends.
            </p>
            <div className="hero-actions">
              <a
                className="hero-cta hero-cta--primary"
                href={RESUME_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="sd-btn-label">
                  Resume <span aria-hidden="true">&#8599;</span>
                </span>
              </a>
              <a className="hero-cta hero-cta--ghost" href="#about">
                <span className="sd-btn-label">
                  Explore <span aria-hidden="true">&#8595;</span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
