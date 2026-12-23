"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const MODEL_URL = "/assets/code-icon.glb";

const GLASS_VERTEX_SHADER = `
  varying vec3 vNormalView;
  varying vec3 vViewPos;

  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewPos = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const GLASS_FRAGMENT_SHADER = `
  precision highp float;

  varying vec3 vNormalView;
  varying vec3 vViewPos;

  void main() {
    vec3 V = normalize(vViewPos);
    vec3 N = normalize(vNormalView) * (gl_FrontFacing ? 1.0 : -1.0);
    float ndv = clamp(dot(N, V), 0.0, 1.0);

    // Schlick Fresnel: flat center stays crystal-clear transparent, edges gleam cleanly
    float fresnel = pow(1.0 - ndv, 2.35);

    // Procedural studio reflection vector for sharp glass highlights
    vec3 R = reflect(-V, N);
    float studioBand = smoothstep(0.15, 0.92, R.y) * 0.55 + smoothstep(-0.85, -0.35, R.y) * 0.22;

    // Dual crisp specular highlights on bevels & rotating facets
    vec3 L1 = normalize(vec3(0.55, 0.72, 0.65));
    vec3 L2 = normalize(vec3(-0.68, -0.25, 0.68));
    vec3 L3 = normalize(vec3(0.0, 0.85, -0.45));

    float spec1 = pow(max(dot(R, L1), 0.0), 42.0) * 1.15;
    float spec2 = pow(max(dot(R, L2), 0.0), 28.0) * 0.75;
    float spec3 = pow(max(dot(R, L3), 0.0), 18.0) * 0.65;
    float broadSheen = pow(max(dot(R, L1), 0.0), 6.0) * 0.22;

    float specular = spec1 + spec2 + spec3;
    float faceWeight = gl_FrontFacing ? 1.0 : 0.45;

    vec3 glassTint = mix(vec3(0.76, 0.84, 0.96), vec3(0.98, 0.99, 1.0), clamp(fresnel * 0.75 + specular * 0.6, 0.0, 1.0));
    vec3 color = glassTint * (0.35 + studioBand + broadSheen) + vec3(1.0) * specular;

    float alpha = clamp((0.05 + fresnel * 0.68 + specular * 0.78 + studioBand * 0.14) * faceWeight, 0.03, 0.9);
    gl_FragColor = vec4(color, alpha);
  }
`;

/**
 * Loads `/assets/code-icon.glb` onto a transparent full-viewport Three.js canvas
 * with crisp Fresnel crystal-glass shading, Supercode-style scroll choreography,
 * and stationary-position continuous 3D spin during pinned Experience, Workflow, and Case Studies stops.
 */
export default function FloatingCodeModel() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();

    const CAMERA_FOV = 36;
    const CAMERA_Z = 6.2;
    const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.1, 30);
    camera.position.set(0, 0, CAMERA_Z);
    camera.lookAt(0, 0, 0);

    const pivotGroup = new THREE.Group();
    scene.add(pivotGroup);

    let glassShaderMaterial: THREE.ShaderMaterial | null = null;
    let loadedScene: THREE.Object3D | null = null;
    const halfVisibleH = CAMERA_Z * Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV * 0.5));
    let halfVisibleW = halfVisibleH;

    const scrollState = {
      xNorm: 0,
      yNorm: 0.56,
      zDepth: -0.25,
      scale: 0.76,
      rotY: -0.25,
      rotX: 0.12,
      rotZ: 0.0,
    };

    let rafId = 0;
    let isDisposed = false;
    let isPageVisible = !document.hidden;
    let lastWidth = 0;
    let lastHeight = 0;
    let lastTime = performance.now();
    let ambientTime = 0;
    let ambientSpinY = 0;
    let currentSpinSpeed = reducedMotion ? 0.2 : 0.36;

    // Pin-aware scroll tracking state (supports multiple pinned sections: Experience, Workflow & Case Studies)
    interface PinRange {
      start: number;
      end: number;
      len: number;
    }

    let pinRanges: PinRange[] = [];
    let totalPinLen = 0;
    let maxScroll = 1;
    let activeTotal = 1;
    let timeline: gsap.core.Timeline | null = null;
    let currentProgress = 0;
    let targetProgress = 0;
    let isAnySectionPinned = false;

    function findPinnedSectionRanges(): PinRange[] {
      return ScrollTrigger.getAll()
        .filter((st) => {
          if (!st.vars.pin || st.end <= st.start) return false;
          const trig = st.trigger as Element | null;
          return Boolean(
            trig &&
              (trig.classList.contains("exp-pin-stage") ||
                trig.classList.contains("wf-pin-stage") ||
                trig.classList.contains("cs-pin-stage")),
          );
        })
        .map((st) => ({
          start: st.start,
          end: st.end,
          len: st.end - st.start,
        }))
        .sort((a, b) => a.start - b.start);
    }

    function rawScrollToEffectiveProgress(rawScroll: number): number {
      let skipped = 0;
      for (const range of pinRanges) {
        if (rawScroll >= range.end) {
          skipped += range.len;
        } else if (rawScroll > range.start) {
          skipped += rawScroll - range.start;
          break;
        } else {
          break;
        }
      }
      const effectiveScroll = rawScroll - skipped;
      return Math.max(0, Math.min(1, effectiveScroll / activeTotal));
    }

    function getSectionScroll(selector: string, viewportOffsetRatio: number): number {
      const el = document.querySelector<HTMLElement>(selector);
      if (!el) return 0;
      const top = el.getBoundingClientRect().top + window.scrollY;
      return Math.max(0, Math.min(maxScroll, top - window.innerHeight * viewportOffsetRatio));
    }

    function rebuildTimeline() {
      pinRanges = findPinnedSectionRanges();
      totalPinLen = pinRanges.reduce((sum, r) => sum + r.len, 0);

      maxScroll = Math.max(1, ScrollTrigger.maxScroll(window));
      activeTotal = Math.max(1, maxScroll - totalPinLen);

      const expPin = ScrollTrigger.getAll().find((st) => {
        const trig = st.trigger as Element | null;
        return Boolean(st.vars.pin && trig?.classList.contains("exp-pin-stage"));
      });
      const wfPin = ScrollTrigger.getAll().find((st) => {
        const trig = st.trigger as Element | null;
        return Boolean(st.vars.pin && trig?.classList.contains("wf-pin-stage"));
      });
      const csPin = ScrollTrigger.getAll().find((st) => {
        const trig = st.trigger as Element | null;
        return Boolean(st.vars.pin && trig?.classList.contains("cs-pin-stage"));
      });

      const isCompact = window.innerWidth <= 768;
      const xSwing = isCompact ? 0.68 : 0.92;
      const heroScale = isCompact ? 0.56 : 0.76;
      const midScale = isCompact ? 0.82 : 1.18;
      const bigScale = isCompact ? 1.06 : 1.48;
      const maxScale = isCompact ? 1.22 : 1.72;

      const rawAbout = getSectionScroll("#about", 0.34);
      const rawHighlights = getSectionScroll("#highlights", 0.25);
      const rawSkills = getSectionScroll("#skills", 0.25);
      const rawExp =
        expPin && expPin.end > expPin.start
          ? expPin.start
          : getSectionScroll("#experience", 0.22);
      const rawWorkflow =
        wfPin && wfPin.end > wfPin.start
          ? wfPin.start
          : getSectionScroll("#workflow", 0.28);
      const rawCaseStudies =
        csPin && csPin.end > csPin.start
          ? csPin.start
          : getSectionScroll("#case-studies", 0.28);
      const rawConnect = getSectionScroll("#connect", 0.35);

      const rawTargets = [
        rawAbout,
        rawHighlights,
        rawSkills,
        rawExp,
        rawWorkflow,
        rawCaseStudies,
        rawConnect,
      ];

      // Convert raw section scroll offsets to monotonically increasing normalized progress [0..1]
      const stops: number[] = [];
      let prevT = 0.02;
      for (let i = 0; i < rawTargets.length; i++) {
        const minRoom = 0.03 * (rawTargets.length - 1 - i);
        const t = rawScrollToEffectiveProgress(rawTargets[i]);
        const clamped = Math.max(prevT + 0.02, Math.min(1 - minRoom, t));
        stops.push(clamped);
        prevT = clamped;
      }

      const [tAbout, tHighlights, tSkills, tExp, tWorkflow, tCaseStudies, tConnect] = stops;

      timeline?.kill();
      scrollState.xNorm = 0;
      scrollState.yNorm = 0.56;
      scrollState.zDepth = -0.25;
      scrollState.scale = heroScale;
      scrollState.rotY = -0.25;
      scrollState.rotX = 0.12;
      scrollState.rotZ = 0;

      const tl = gsap.timeline({ paused: true });

      const addStop = (
        fromT: number,
        toT: number,
        vars: gsap.TweenVars,
      ) => {
        tl.to(scrollState, { ...vars, ease: "sine.inOut", duration: Math.max(0.01, toT - fromT) }, fromT);
      };

      addStop(0, tAbout, {
        xNorm: xSwing * 0.84,
        yNorm: 0,
        zDepth: 1.55,
        scale: midScale * 1.12,
        rotY: 2.6,
        rotX: -0.26,
        rotZ: 0.14,
      });
      addStop(tAbout, tHighlights, {
        xNorm: 0,
        yNorm: 0,
        zDepth: 0.65,
        scale: midScale,
        rotY: 5.4,
        rotX: 0.28,
        rotZ: -0.1,
      });
      addStop(tHighlights, tSkills, {
        xNorm: -xSwing * 0.88,
        yNorm: 0,
        zDepth: 2.25,
        scale: bigScale * 1.04,
        rotY: 8.6,
        rotX: -0.34,
        rotZ: 0.18,
      });
      addStop(tSkills, tExp, {
        xNorm: xSwing * 0.84,
        yNorm: 0,
        zDepth: 2.55,
        scale: maxScale * 0.95,
        rotY: 11.4,
        rotX: 0.28,
        rotZ: 0.14,
      });
      addStop(tExp, tWorkflow, {
        xNorm: 0,
        yNorm: 0,
        zDepth: 1.0,
        scale: midScale * 1.12,
        rotY: 14.8,
        rotX: -0.22,
        rotZ: 0.0,
      });
      addStop(tWorkflow, tCaseStudies, {
        xNorm: -xSwing * 0.94,
        yNorm: 0,
        zDepth: 2.55,
        scale: bigScale * 1.12,
        rotY: 18.2,
        rotX: 0.32,
        rotZ: -0.18,
      });
      addStop(tCaseStudies, Math.max(tConnect, 1), {
        xNorm: 0,
        yNorm: 0,
        zDepth: 1.45,
        scale: midScale * 1.24,
        rotY: Math.PI * 6 + 1.2,
        rotX: 0.14,
        rotZ: 0.0,
      });

      timeline = tl;
      syncScrollTargets();
      currentProgress = targetProgress;
      timeline.progress(currentProgress);
    }

    function syncScrollTargets() {
      const y = window.scrollY;
      isAnySectionPinned = pinRanges.some((r) => y >= r.start && y <= r.end);
      targetProgress = rawScrollToEffectiveProgress(y);
    }

    function syncSize() {
      if (isDisposed) return;
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      if (w === lastWidth && h === lastHeight) return;
      lastWidth = w;
      lastHeight = h;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      halfVisibleW = halfVisibleH * camera.aspect;
    }

    function applyTransform() {
      const bobY = reducedMotion ? 0 : Math.sin(ambientTime * 1.35) * 0.045;
      const wobbleX = Math.sin(ambientTime * 0.85) * (reducedMotion ? 0.04 : 0.09);

      const zoomFactor = CAMERA_Z / Math.max(1.8, CAMERA_Z - scrollState.zDepth);
      const effectiveHalfW = halfVisibleW / zoomFactor;
      const maxX = Math.max(0.35, effectiveHalfW * 0.74);

      pivotGroup.position.set(
        scrollState.xNorm * maxX,
        scrollState.yNorm * halfVisibleH + bobY,
        scrollState.zDepth,
      );
      pivotGroup.scale.setScalar(scrollState.scale);
      pivotGroup.rotation.set(
        scrollState.rotX + wobbleX,
        scrollState.rotY + ambientSpinY,
        scrollState.rotZ,
      );
    }

    function renderOnce() {
      if (isDisposed) return;
      applyTransform();
      renderer.render(scene, camera);
    }

    function tick(now: number) {
      rafId = 0;
      if (isDisposed || !isPageVisible) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;

      syncScrollTargets();

      if (timeline) {
        const diff = targetProgress - currentProgress;
        if (Math.abs(diff) > 1e-5) {
          const lerpAlpha = 1 - Math.exp(-(isAnySectionPinned ? 18 : 9.5) * dt);
          currentProgress += diff * lerpAlpha;
        } else {
          currentProgress = targetProgress;
        }
        timeline.progress(currentProgress);
      }

      // Keep scroll choreography anchored while pinned, but rotate smoothly faster in place
      // during Experience, Workflow, and Case Studies stops
      const baseSpin = reducedMotion ? 0.2 : 0.36;
      const pinnedSpin = reducedMotion ? 0.42 : 0.88;
      const targetSpinSpeed = isAnySectionPinned ? pinnedSpin : baseSpin;
      currentSpinSpeed += (targetSpinSpeed - currentSpinSpeed) * Math.min(1, dt * 6);
      ambientTime += dt * (isAnySectionPinned ? 1.25 : 1.0);
      ambientSpinY += dt * currentSpinSpeed;

      applyTransform();
      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    }

    const loader = new GLTFLoader();
    loader.load(MODEL_URL, (gltf) => {
      if (isDisposed) return;
      const model = gltf.scene;

      glassShaderMaterial = new THREE.ShaderMaterial({
        vertexShader: GLASS_VERTEX_SHADER,
        fragmentShader: GLASS_FRAGMENT_SHADER,
        transparent: true,
        side: THREE.DoubleSide,
        depthWrite: false,
      });

      model.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          const oldMats = Array.isArray(obj.material) ? obj.material : [obj.material];
          oldMats.forEach((m) => m?.dispose());
          obj.material = glassShaderMaterial!;
        }
      });

      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);

      const maxDim = Math.max(size.x, size.y, size.z, 0.001);
      const normScale = 1.6 / maxDim;
      model.scale.setScalar(normScale);
      model.position.sub(center.multiplyScalar(normScale));

      loadedScene = model;
      pivotGroup.add(model);
      renderOnce();
    });

    gsap.registerPlugin(ScrollTrigger);

    const onScrollTriggerRefresh = () => {
      if (isDisposed) return;
      rebuildTimeline();
      renderOnce();
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };

    const onVisibilityChange = () => {
      isPageVisible = !document.hidden;
      if (!isPageVisible && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else if (isPageVisible && !rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    let resizeTimer: ReturnType<typeof setTimeout> | null = null;
    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (isDisposed) return;
        syncSize();
        rebuildTimeline();
        renderOnce();
      }, 180);
    };

    syncSize();
    rebuildTimeline();
    renderOnce();
    lastTime = performance.now();
    rafId = requestAnimationFrame(tick);

    const initRefreshTimer = setTimeout(() => {
      if (!isDisposed) {
        rebuildTimeline();
        renderOnce();
      }
    }, 350);

    ScrollTrigger.addEventListener("refresh", onScrollTriggerRefresh);
    motionQuery.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("resize", onResize);

    return () => {
      isDisposed = true;
      if (resizeTimer) clearTimeout(resizeTimer);
      clearTimeout(initRefreshTimer);
      if (rafId) cancelAnimationFrame(rafId);
      timeline?.kill();
      ScrollTrigger.removeEventListener("refresh", onScrollTriggerRefresh);
      motionQuery.removeEventListener("change", onMotionChange);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", onResize);

      if (loadedScene) {
        loadedScene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
          }
        });
      }
      glassShaderMaterial?.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvasRef} className="floating-code-canvas" aria-hidden="true" />;
}
