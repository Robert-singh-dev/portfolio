import Link from "next/link";
import {
  CASE_STUDY_POSTS,
  type CaseStudyPost,
  type RichParagraph,
} from "@/data/caseStudies";

interface CaseStudyArticleProps {
  post: CaseStudyPost;
}

function renderRichContent(content: RichParagraph) {
  if (typeof content === "string") {
    return content;
  }

  return content.map((segment, idx) => {
    if (typeof segment === "string") {
      return segment;
    }
    if (segment.type === "code") {
      return (
        <code className="blog-inline-code" key={`code-${idx}`}>
          {segment.text}
        </code>
      );
    }
    return (
      <a
        key={`link-${idx}`}
        className="blog-inline-link"
        href={segment.href}
        target="_blank"
        rel="noopener noreferrer"
      >
        {segment.text}
      </a>
    );
  });
}

export default function CaseStudyArticle({ post }: CaseStudyArticleProps) {
  const currentIndex = CASE_STUDY_POSTS.findIndex(
    (item) => item.slug === post.slug,
  );
  const prevPost =
    currentIndex > 0
      ? CASE_STUDY_POSTS[currentIndex - 1]
      : CASE_STUDY_POSTS[CASE_STUDY_POSTS.length - 1];
  const nextPost =
    currentIndex < CASE_STUDY_POSTS.length - 1
      ? CASE_STUDY_POSTS[currentIndex + 1]
      : CASE_STUDY_POSTS[0];

  return (
    <main className="blog-post-page">
      <article className="blog-post-section">
        <div className="container">
          <div className="blog-post-container">
            <Link className="cs-breadcrumb-link" href="/#case-studies">
              <span aria-hidden="true">&larr;</span> Back to Case Studies
            </Link>

            <header className="blog-post-header">
              <div className="blog-post-meta">
                <span className="wf-badge">{post.category}</span>
                <span className="blog-meta-sep" aria-hidden="true">
                  &middot;
                </span>
                <span className="blog-meta-text">By Robert Singh</span>
                <span className="blog-meta-sep" aria-hidden="true">
                  &middot;
                </span>
                <span className="blog-meta-text">{post.readTime}</span>
              </div>

              <h1 className="blog-post-title">{post.title}</h1>
            </header>

            <div className="blog-post-body">
              <p className="blog-post-lead">{post.intro}</p>

              {post.sections.map((section) => (
                <section className="blog-post-block" key={section.heading}>
                  <h2 className="blog-post-h2">{section.heading}</h2>

                  {section.paragraphs?.map((paragraph, pIdx) => (
                    <p
                      className="blog-post-p"
                      key={`${section.heading}-p-${pIdx}`}
                    >
                      {renderRichContent(paragraph)}
                    </p>
                  ))}

                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="blog-post-bullets">
                      {section.bullets.map((bullet, bIdx) => (
                        <li key={`${section.heading}-b-${bIdx}`}>
                          {renderRichContent(bullet)}
                        </li>
                      ))}
                    </ul>
                  )}

                  {section.codeBlock && (
                    <div className="blog-code-block">
                      <span className="blog-code-label">
                        {section.codeBlock.label}
                      </span>
                      <pre className="blog-code-pre">
                        <code>{section.codeBlock.code}</code>
                      </pre>
                    </div>
                  )}
                </section>
              ))}

              {post.example && (
                <aside
                  className="blog-example-box"
                  aria-label={`${post.example.label}: ${post.example.title}`}
                >
                  <span className="blog-example-label">
                    {post.example.label}
                  </span>
                  <h3 className="blog-example-title">{post.example.title}</h3>
                  <p className="blog-example-text">
                    {post.example.description}
                  </p>
                  {post.example.linkUrl && (
                    <a
                      className="wf-link blog-example-link"
                      href={post.example.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span className="sd-btn-label">
                        {post.example.linkLabel || "View Project"}{" "}
                        <span aria-hidden="true">&#8599;</span>
                      </span>
                    </a>
                  )}
                </aside>
              )}

              <footer className="blog-post-tags-bar">
                <span className="blog-tags-label">Topics</span>
                <ul className="wf-tags">
                  {post.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </footer>
            </div>

            <nav
              className="cs-pager-grid blog-post-pager"
              aria-label="More case studies"
            >
              <Link
                className="bento-card cs-pager-card"
                href={`/case-studies/${prevPost.slug}`}
              >
                <span className="connect-detail-label">
                  &larr; Previous ({prevPost.index})
                </span>
                <span className="blog-pager-title">{prevPost.title}</span>
              </Link>

              <Link
                className="bento-card cs-pager-card cs-pager-card--next"
                href={`/case-studies/${nextPost.slug}`}
              >
                <span className="connect-detail-label">
                  Next ({nextPost.index}) &rarr;
                </span>
                <span className="blog-pager-title">{nextPost.title}</span>
              </Link>
            </nav>
          </div>
        </div>
      </article>
    </main>
  );
}
