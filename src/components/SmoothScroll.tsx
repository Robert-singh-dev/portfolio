"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

declare global {
  interface Window {
    __lenis?: Lenis | null;
  }
}

/**
 * Coordinates Lenis smooth scrolling, GSAP ScrollTrigger ticks, document resize
 * observation, and smooth anchor navigation across the application.
 */
export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const SCROLL_CONFIG = {
      lerp: prefersReducedMotion ? 0.075 : 0.05,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.25,
      syncTouch: true,
      syncTouchLerp: 0.075,
      anchorDuration: 1.55,
    };

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      lerp: SCROLL_CONFIG.lerp,
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: SCROLL_CONFIG.wheelMultiplier,
      touchMultiplier: SCROLL_CONFIG.touchMultiplier,
      syncTouch: SCROLL_CONFIG.syncTouch,
      syncTouchLerp: SCROLL_CONFIG.syncTouchLerp,
      autoRaf: false,
    });

    window.__lenis = lenis;

    const onLenisScroll = () => ScrollTrigger.update();
    const onScrollTriggerRefresh = () => lenis.resize();
    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    lenis.on("scroll", onLenisScroll);
    ScrollTrigger.addEventListener("refresh", onScrollTriggerRefresh);
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    let resizeObserver: ResizeObserver | null = null;
    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(() => {
        lenis.resize();
      });
      resizeObserver.observe(document.body);
    }

    const handleAnchorClick = (e: MouseEvent) => {
      const targetEl = e.target as Element | null;
      const anchor = targetEl?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;

      const target = document.querySelector<HTMLElement>(href);
      if (!target) return;

      e.preventDefault();
      const offset = href === "#top" || href === "#experience" ? 0 : -72;

      lenis.scrollTo(target, {
        offset,
        duration: SCROLL_CONFIG.anchorDuration,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      });
    };

    document.addEventListener("click", handleAnchorClick);

    const syncDimensions = () => {
      ScrollTrigger.refresh();
      lenis.resize();
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(syncDimensions);
    }
    window.addEventListener("load", syncDimensions);

    return () => {
      document.removeEventListener("click", handleAnchorClick);
      window.removeEventListener("load", syncDimensions);
      resizeObserver?.disconnect();
      ScrollTrigger.removeEventListener("refresh", onScrollTriggerRefresh);
      lenis.off("scroll", onLenisScroll);
      gsap.ticker.remove(onTick);
      lenis.destroy();
      if (window.__lenis === lenis) {
        window.__lenis = null;
      }
    };
  }, []);

  useEffect(() => {
    const lenis = window.__lenis;
    const hash = window.location.hash;

    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
      lenis?.resize();

      if (hash) {
        const target = document.querySelector<HTMLElement>(hash);
        if (target && lenis) {
          const offset = hash === "#top" || hash === "#experience" ? 0 : -72;
          lenis.scrollTo(target, { offset, immediate: true });
        }
      } else if (lenis) {
        lenis.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo(0, 0);
      }
    }, 80);

    return () => clearTimeout(timer);
  }, [pathname]);

  return null;
}
