export default function Hero() {
  return (
    <section className="hero">
      <div className="container">
        <div className="hero-inner">
          <span className="eyebrow eyebrow-left">Frontend</span>
          <span className="eyebrow eyebrow-right">Developer</span>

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
      </div>
    </section>
  );
}
