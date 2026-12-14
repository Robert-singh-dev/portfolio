import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export interface BouncyTarget {
  el: Element | null;
  fromX?: number;
  fromY?: number;
  rotation?: number;
  delay?: number;
}

export interface BouncyOptions {
  start?: string;
  duration?: number;
  ease?: string;
}

/**
 * Registers a one-shot ScrollTrigger directional entrance animation that clears
 * inline transform/opacity styles once settled so CSS hover effects work cleanly.
 */
export function animateBouncyEntrance(
  triggerEl: Element | null,
  items: BouncyTarget[],
  {
    start = "top 78%",
    duration = 1.05,
    ease = "bounce.out",
  }: BouncyOptions = {},
): void {
  if (!triggerEl || !items.length) return;

  gsap.registerPlugin(ScrollTrigger);

  const targets = items.filter(
    (item): item is BouncyTarget & { el: Element } => Boolean(item.el),
  );
  if (!targets.length) return;

  targets.forEach(({ el, fromX = 0, fromY = 0, rotation = 0 }) => {
    el.classList.add("is-entering");
    gsap.set(el, {
      x: fromX,
      y: fromY,
      rotation,
      opacity: 0,
    });
  });

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: triggerEl,
      start,
      once: true,
    },
    onComplete: () => {
      targets.forEach(({ el }) => {
        el.classList.remove("is-entering");
        gsap.set(el, { clearProps: "transform,opacity" });
      });
    },
  });

  targets.forEach(({ el, delay = 0 }) => {
    tl.to(
      el,
      {
        opacity: 1,
        duration: 0.24,
        ease: "power2.out",
      },
      delay,
    );
    tl.to(
      el,
      {
        x: 0,
        y: 0,
        rotation: 0,
        duration,
        ease,
      },
      delay,
    );
  });
}
