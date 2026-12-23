"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  CONTACT_EMAIL,
  RESUME_URL,
  WEB3FORMS_ACCESS_KEY,
} from "@/data/portfolio";
import { animateBouncyEntrance } from "@/lib/gsapEntrances";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORM_ENDPOINT = "https://api.web3forms.com/submit";

type InquiryType = "Project / General" | "HR / Hiring";

interface FieldErrors {
  name?: boolean;
  email?: boolean;
  mobile?: boolean;
  company?: boolean;
  message?: boolean;
}

export default function Connect() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [inquiryType, setInquiryType] =
    useState<InquiryType>("Project / General");
  const [company, setCompany] = useState("");
  const [message, setMessage] = useState("");
  const [botcheck, setBotcheck] = useState(false);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
  }>({ type: null, message: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  const isHR = inquiryType === "HR / Hiring";

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const subtleUxEase = { duration: 0.72, ease: "back.out(1.2)" };
      animateBouncyEntrance(
        section.querySelector(".connect-grid"),
        [
          {
            el: section.querySelector(".connect-info"),
            fromX: -44,
            rotation: -1.2,
            delay: 0,
          },
          {
            el: section.querySelector(".connect-form-card"),
            fromX: 44,
            rotation: 1.2,
            delay: 0.08,
          },
        ],
        { start: "top 78%", ...subtleUxEase },
      );

      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }, section);

    return () => {
      ctx.revert();
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      window.location.href = `mailto:${CONTACT_EMAIL}`;
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus({ type: null, message: "" });

    if (botcheck) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMobile = mobile.trim();
    const mobileDigits = trimmedMobile.replace(/\D/g, "");
    const trimmedCompany = company.trim();
    const trimmedMessage = message.trim();

    const nextErrors: FieldErrors = {
      name: trimmedName.length < 2,
      email: !EMAIL_PATTERN.test(trimmedEmail),
      mobile: mobileDigits.length < 10 || mobileDigits.length > 15,
      company: isHR && trimmedCompany.length < 2,
      message: trimmedMessage.length < 10,
    };

    setErrors(nextErrors);

    if (
      nextErrors.name ||
      nextErrors.email ||
      nextErrors.mobile ||
      nextErrors.company ||
      nextErrors.message
    ) {
      setStatus({
        type: "error",
        message: "Please fill out all required fields properly.",
      });
      return;
    }

    setIsSubmitting(true);

    const payload: Record<string, string> = {
      access_key: WEB3FORMS_ACCESS_KEY,
      from_name: "Robert Singh Portfolio",
      subject: isHR
        ? `Hiring Inquiry (${trimmedCompany}) — from ${trimmedName}`
        : `Portfolio Inquiry — from ${trimmedName}`,
      name: trimmedName,
      email: trimmedEmail,
      mobile: trimmedMobile,
      inquiry_type: inquiryType,
      message: trimmedMessage,
    };

    if (isHR) {
      payload.company = trimmedCompany;
    }

    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json()) as {
        success?: boolean;
        message?: string;
      };

      if (response.ok && result.success) {
        setName("");
        setEmail("");
        setMobile("");
        setInquiryType("Project / General");
        setCompany("");
        setMessage("");
        setErrors({});
        setStatus({
          type: "success",
          message:
            "Message sent. Thanks for reaching out — I'll reply shortly.",
        });
      } else {
        setStatus({
          type: "error",
          message:
            result.message ||
            "Something went wrong. Please email robertsingh.dev@gmail.com directly.",
        });
      }
    } catch {
      setStatus({
        type: "error",
        message:
          "Network error. Please check your connection or email robertsingh.dev@gmail.com directly.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="connect" id="connect" ref={sectionRef}>
      <div className="container">
        <h2 className="section-heading">
          <span className="white">Let&apos;s</span>{" "}
          <span className="muted">Connect</span>
        </h2>

        <div className="connect-grid">
          {/* Left Column: Direct Details */}
          <div className="connect-info">
            <span className="connect-status">Open to Opportunities</span>

            <h3 className="connect-lead">
              Have a project, role, or idea in mind?{" "}
              <span className="muted">Let&apos;s build it cleanly.</span>
            </h3>

            <p className="connect-copy">
              Whether you need a custom WordPress theme without page builders, a
              decoupled Next.js frontend, or a developer to join your team, drop
              a message and I&apos;ll get back to you within 24 hours.
            </p>

            <div className="connect-details">
              <div className="connect-detail-card">
                <div>
                  <span className="connect-detail-label">Email</span>
                  <a
                    className="connect-detail-value"
                    href={`mailto:${CONTACT_EMAIL}`}
                  >
                    {CONTACT_EMAIL}
                  </a>
                </div>
                <button
                  type="button"
                  className="copy-btn"
                  id="copyEmailBtn"
                  data-email={CONTACT_EMAIL}
                  onClick={handleCopyEmail}
                >
                  <span className="sd-btn-label">
                    {copied ? "Copied" : "Copy"}
                  </span>
                </button>
              </div>

              <div className="connect-detail-card">
                <div>
                  <span className="connect-detail-label">Location</span>
                  <span className="connect-detail-value">Bengaluru, India</span>
                </div>
              </div>
            </div>

            <div className="connect-socials">
              <a
                className="connect-social-link"
                href="https://github.com/Robert-singh-dev"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="sd-btn-label">
                  GitHub <span aria-hidden="true">&#8599;</span>
                </span>
              </a>
              <a
                className="connect-social-link"
                href="https://www.linkedin.com/in/robert-singh-w/"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="sd-btn-label">
                  LinkedIn <span aria-hidden="true">&#8599;</span>
                </span>
              </a>
              <a
                className="connect-social-link"
                href={RESUME_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="sd-btn-label">
                  Resume <span aria-hidden="true">&#8599;</span>
                </span>
              </a>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="connect-form-card">
            <form
              className="connect-form"
              id="contactForm"
              action={FORM_ENDPOINT}
              method="POST"
              onSubmit={handleSubmit}
              noValidate
            >
              {/* Honeypot Spam Field */}
              <input
                type="checkbox"
                name="botcheck"
                className="hp-field"
                tabIndex={-1}
                autoComplete="off"
                checked={botcheck}
                onChange={(e) => setBotcheck(e.target.checked)}
              />

              {/* Row 1: Name & Email */}
              <div className="form-row">
                <div className={`form-field${errors.name ? " has-error" : ""}`}>
                  <label htmlFor="contactName">Name *</label>
                  <input
                    id="contactName"
                    name="name"
                    type="text"
                    placeholder="Your name"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setErrors((prev) => ({ ...prev, name: false }));
                    }}
                  />
                  <span className="field-error">Please enter your name.</span>
                </div>

                <div
                  className={`form-field${errors.email ? " has-error" : ""}`}
                >
                  <label htmlFor="contactEmail">Email *</label>
                  <input
                    id="contactEmail"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrors((prev) => ({ ...prev, email: false }));
                    }}
                  />
                  <span className="field-error">
                    Please enter a valid email.
                  </span>
                </div>
              </div>

              {/* Row 2: Mobile Number & Role Toggle */}
              <div className="form-row">
                <div
                  className={`form-field${errors.mobile ? " has-error" : ""}`}
                >
                  <label htmlFor="contactMobile">Mobile Number *</label>
                  <input
                    id="contactMobile"
                    name="mobile"
                    type="tel"
                    inputMode="tel"
                    placeholder="+91 98765 43210"
                    autoComplete="tel"
                    maxLength={16}
                    required
                    value={mobile}
                    onChange={(e) => {
                      setMobile(e.target.value.replace(/[^\d+\s-]/g, ""));
                      setErrors((prev) => ({ ...prev, mobile: false }));
                    }}
                  />
                  <span className="field-error">
                    Please enter a valid mobile number (10+ digits).
                  </span>
                </div>

                <div className="form-field">
                  <label>Reaching Out As</label>
                  <div
                    className="role-toggle"
                    role="radiogroup"
                    aria-label="Reaching out as"
                  >
                    <label className="role-option">
                      <input
                        type="radio"
                        name="inquiry_type"
                        value="Project / General"
                        checked={inquiryType === "Project / General"}
                        onChange={() => {
                          setInquiryType("Project / General");
                          setErrors((prev) => ({ ...prev, company: false }));
                        }}
                      />
                      <span>General</span>
                    </label>
                    <label className="role-option">
                      <input
                        type="radio"
                        name="inquiry_type"
                        value="HR / Hiring"
                        checked={inquiryType === "HR / Hiring"}
                        onChange={() => setInquiryType("HR / Hiring")}
                      />
                      <span>HR / Hiring</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Conditional Field: Shown only when HR / Hiring is selected */}
              <div
                className={`company-field-wrap${isHR ? " is-visible" : ""}`}
                id="companyFieldWrap"
                aria-hidden={!isHR}
              >
                <div className="company-field-inner">
                  <div
                    className={`form-field${errors.company ? " has-error" : ""}`}
                  >
                    <label htmlFor="contactCompany">Company Name *</label>
                    <input
                      id="contactCompany"
                      name="company"
                      type="text"
                      placeholder="Your company or agency name"
                      autoComplete="organization"
                      disabled={!isHR}
                      required={isHR}
                      value={company}
                      onChange={(e) => {
                        setCompany(e.target.value);
                        setErrors((prev) => ({ ...prev, company: false }));
                      }}
                    />
                    <span className="field-error">
                      Please enter your company name.
                    </span>
                  </div>
                </div>
              </div>

              {/* Message */}
              <div
                className={`form-field${errors.message ? " has-error" : ""}`}
              >
                <label htmlFor="contactMessage">Message *</label>
                <textarea
                  id="contactMessage"
                  name="message"
                  placeholder="Tell me about the role, project, or timeline..."
                  required
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    setErrors((prev) => ({ ...prev, message: false }));
                  }}
                />
                <span className="field-error">
                  Please enter a short message.
                </span>
              </div>

              <div
                className={`form-status${
                  status.type === "success"
                    ? " is-success"
                    : status.type === "error"
                      ? " is-error"
                      : ""
                }`}
                id="formStatus"
                role="status"
                aria-live="polite"
              >
                {status.message}
              </div>

              <div className="form-actions">
                <span className="form-note">
                  Direct delivery &mdash; no spam.
                </span>
                <button
                  type="submit"
                  className="submit-btn"
                  id="submitBtn"
                  disabled={isSubmitting}
                >
                  <span className="sd-btn-label">
                    {isSubmitting ? (
                      "Sending..."
                    ) : (
                      <>
                        Send Message <span aria-hidden="true">&#8599;</span>
                      </>
                    )}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
