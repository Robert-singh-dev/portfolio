"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const WATER_FRAGMENT_SHADER = `
  precision highp float;
  uniform sampler2D uRipple;
  varying vec2 vUv;

  void main() {
    vec3 sampleVal = texture2D(uRipple, vUv).rgb;
    vec2 ripGrad = (sampleVal.rg * 2.0 - 1.0) * 1.15;
    float crest = sampleVal.b;

    float waveEnergy = length(ripGrad) + crest * 0.85;
    float activity = smoothstep(0.012, 0.16, waveEnergy);

    if (activity <= 0.0001) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
      return;
    }

    vec3 n = normalize(vec3(ripGrad, 1.0));
    vec3 r = reflect(vec3(0.0, 0.0, -1.0), n);

    // Silky dark-glass water reflections without harsh sparkle stipple
    float skyGlow = smoothstep(-0.25, 0.85, r.y) * 0.20;
    vec3 keyDir = normalize(vec3(-0.32, 0.58, 0.75));
    float spec = pow(max(dot(r, keyDir), 0.0), 10.0) * 0.24;
    float fresnel = pow(1.0 - max(n.z, 0.0), 1.6) * 0.28;
    float caustic = crest * 0.14;

    vec3 col = vec3(0.92, 0.96, 1.0) * (skyGlow + spec + fresnel + caustic) * activity;

    // Gentle full-viewport edge vignette into #000000
    vec2 edge = min(vUv, 1.0 - vUv);
    col *= smoothstep(0.0, 0.06, min(edge.x, edge.y));

    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
  }
`;

/**
 * Full-page WebGL water backdrop that renders pure #000000 at rest and
 * wakes an isotropic 2D wave solver exclusively when the pointer moves.
 */
export default function WaterBackground() {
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
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const orthoCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadGeo = new THREE.PlaneGeometry(2, 2);

    const waterUniforms = {
      uRipple: { value: null as THREE.DataTexture | null },
    };

    const waterScene = new THREE.Scene();
    const waterMat = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: WATER_FRAGMENT_SHADER,
      uniforms: waterUniforms,
      depthTest: false,
      depthWrite: false,
    });
    const quadMesh = new THREE.Mesh(quadGeo, waterMat);
    waterScene.add(quadMesh);

    let simWidth = 240;
    let simHeight = 135;
    let currWave = new Float32Array(simWidth * simHeight);
    let prevWave = new Float32Array(simWidth * simHeight);
    let texBytes = new Uint8Array(simWidth * simHeight * 4);
    let rippleTex: THREE.DataTexture | null = null;

    let canvasWidth = 1;
    let canvasHeight = 1;
    let aspect = 1.6;
    const activeDpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const pointerTarget = {
      x: 0.5,
      y: 0.5,
      initialized: false,
      inside: false,
    };
    const pointerCurr = { x: 0.5, y: 0.5 };
    const lastWavePos = { x: 0.5, y: 0.5, initialized: false };
    let pendingEntryImpulse = 0;
    let hasNewMove = false;
    let activeWaveEnergy = 0;

    let isPageVisible = !document.hidden;
    let rafId = 0;
    let lastTime = performance.now();
    const fixedStep = 1 / 60;
    let simAccum = 0;
    let resizeTimer: ReturnType<typeof setTimeout> | null = null;

    function resetTextureBytes() {
      for (let i = 0; i < texBytes.length; i += 4) {
        texBytes[i] = 128;
        texBytes[i + 1] = 128;
        texBytes[i + 2] = 0;
        texBytes[i + 3] = 255;
      }
    }

    function allocateSimulation(nextW: number, nextH: number) {
      simWidth = nextW;
      simHeight = nextH;
      const total = simWidth * simHeight;
      currWave = new Float32Array(total);
      prevWave = new Float32Array(total);
      texBytes = new Uint8Array(total * 4);
      resetTextureBytes();

      if (rippleTex) rippleTex.dispose();
      rippleTex = new THREE.DataTexture(
        texBytes,
        simWidth,
        simHeight,
        THREE.RGBAFormat,
        THREE.UnsignedByteType,
      );
      rippleTex.minFilter = THREE.LinearFilter;
      rippleTex.magFilter = THREE.LinearFilter;
      rippleTex.wrapS = THREE.ClampToEdgeWrapping;
      rippleTex.wrapT = THREE.ClampToEdgeWrapping;
      rippleTex.needsUpdate = true;

      waterUniforms.uRipple.value = rippleTex;
      activeWaveEnergy = 0;
    }

    function clearAllWaves() {
      currWave.fill(0);
      prevWave.fill(0);
      resetTextureBytes();
      if (rippleTex) rippleTex.needsUpdate = true;
      activeWaveEnergy = 0;
    }

    function renderWaterFrame() {
      renderer.setRenderTarget(null);
      renderer.render(waterScene, orthoCam);
    }

    function updateSize() {
      canvasWidth = Math.max(1, window.innerWidth);
      canvasHeight = Math.max(1, window.innerHeight);
      aspect = canvasWidth / canvasHeight;

      renderer.setPixelRatio(activeDpr);
      renderer.setSize(canvasWidth, canvasHeight, false);

      const nextSimW = 240;
      const nextSimH = Math.max(72, Math.round(nextSimW / aspect));
      if (!rippleTex || nextSimH !== simHeight) {
        allocateSimulation(nextSimW, nextSimH);
      }
      renderWaterFrame();
    }

    function startLoop() {
      if (rafId || !isPageVisible) return;
      lastTime = performance.now();
      simAccum = fixedStep;
      rafId = requestAnimationFrame(tick);
    }

    function stopLoop() {
      if (!rafId) return;
      cancelAnimationFrame(rafId);
      rafId = 0;
    }

    function injectWake(
      ax: number,
      ay: number,
      bx: number,
      by: number,
      strength: number,
    ) {
      const radius = 0.048;
      const minX = Math.max(
        1,
        Math.floor((Math.min(ax, bx) - radius / aspect) * simWidth),
      );
      const maxX = Math.min(
        simWidth - 2,
        Math.ceil((Math.max(ax, bx) + radius / aspect) * simWidth),
      );
      const minY = Math.max(
        1,
        Math.floor((Math.min(ay, by) - radius) * simHeight),
      );
      const maxY = Math.min(
        simHeight - 2,
        Math.ceil((Math.max(ay, by) + radius) * simHeight),
      );

      const aUvX = (ax - 0.5) * aspect;
      const aUvY = ay - 0.5;
      const bUvX = (bx - 0.5) * aspect;
      const bUvY = by - 0.5;
      const baX = bUvX - aUvX;
      const baY = bUvY - aUvY;
      const baLenSq = baX * baX + baY * baY;

      for (let y = minY; y <= maxY; y++) {
        const uvY = (y + 0.5) / simHeight - 0.5;
        const rowOffset = y * simWidth;
        for (let x = minX; x <= maxX; x++) {
          const uvX = ((x + 0.5) / simWidth - 0.5) * aspect;
          const paX = uvX - aUvX;
          const paY = uvY - aUvY;
          const proj =
            baLenSq > 1e-8
              ? Math.max(0, Math.min(1, (paX * baX + paY * baY) / baLenSq))
              : 0;
          const dx = paX - baX * proj;
          const dy = paY - baY * proj;
          const distNorm = Math.hypot(dx, dy) / radius;
          if (distNorm < 1) {
            const w = Math.exp(-4.2 * distNorm * distNorm);
            const idx = rowOffset + x;
            currWave[idx] = Math.max(
              -1,
              Math.min(1, currWave[idx] + w * strength),
            );
          }
        }
      }
    }

    function stepWave() {
      const w = simWidth;
      const h = simHeight;
      const damping = 0.968;
      const edgeFadeWidth = 6;

      for (let y = 1; y < h - 1; y++) {
        const row = y * w;
        const edgeY = Math.min(y, h - 1 - y) / edgeFadeWidth;
        const maskY = edgeY < 1 ? edgeY : 1;
        for (let x = 1; x < w - 1; x++) {
          const i = row + x;
          const c = currWave[i];
          const p = prevWave[i];
          const lap =
            0.2 *
              (currWave[i - 1] +
                currWave[i + 1] +
                currWave[i - w] +
                currWave[i + w]) +
            0.05 *
              (currWave[i - w - 1] +
                currWave[i - w + 1] +
                currWave[i + w - 1] +
                currWave[i + w + 1]) -
            c;

          // Sub-Nyquist wave speed prevents checkerboard stippling
          let next = (2 * c - p + 1.02 * lap) * damping;
          const edgeX = Math.min(x, w - 1 - x) / edgeFadeWidth;
          if (edgeX < 1 || maskY < 1) {
            next *= Math.min(edgeX < 1 ? edgeX : 1, maskY);
          }
          prevWave[i] = next > 1 ? 1 : next < -1 ? -1 : next;
        }
      }

      const tmp = currWave;
      currWave = prevWave;
      prevWave = tmp;
    }

    function packWaveTexture() {
      const w = simWidth;
      const h = simHeight;
      let maxE = 0;

      for (let y = 1; y < h - 1; y++) {
        const row = y * w;
        for (let x = 1; x < w - 1; x++) {
          const i = row + x;
          const dx = (currWave[i - 1] - currWave[i + 1]) * 0.5;
          const dy = (currWave[i - w] - currWave[i + w]) * 0.5;
          const val = currWave[i];

          const e = Math.abs(val) + Math.abs(dx) + Math.abs(dy);
          if (e > maxE) maxE = e;

          const nx = dx * 1.85 * 0.5 + 0.5;
          const ny = dy * 1.85 * 0.5 + 0.5;
          const cz = Math.abs(val) * 1.65;

          const off = i * 4;
          texBytes[off] = nx <= 0 ? 0 : nx >= 1 ? 255 : (nx * 255 + 0.5) | 0;
          texBytes[off + 1] =
            ny <= 0 ? 0 : ny >= 1 ? 255 : (ny * 255 + 0.5) | 0;
          texBytes[off + 2] = cz >= 1 ? 255 : (cz * 255 + 0.5) | 0;
        }
      }

      activeWaveEnergy = maxE;
      if (rippleTex) rippleTex.needsUpdate = true;
    }

    let lastClientX: number | null = null;
    let lastClientY: number | null = null;

    function updatePointer(clientX: number, clientY: number) {
      if (clientX === lastClientX && clientY === lastClientY) return;
      lastClientX = clientX;
      lastClientY = clientY;

      if (canvasWidth <= 0 || canvasHeight <= 0) return;

      const nx = clientX / canvasWidth;
      const ny = 1.0 - clientY / canvasHeight;
      const inBounds = nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1;

      pointerTarget.inside = inBounds;
      if (!inBounds) return;

      pointerTarget.x = nx;
      pointerTarget.y = ny;

      if (!pointerTarget.initialized) {
        pointerTarget.initialized = true;
        pointerCurr.x = nx;
        pointerCurr.y = ny;
        lastWavePos.x = nx;
        lastWavePos.y = ny;
        lastWavePos.initialized = true;
        pendingEntryImpulse = 0.16;
      }

      hasNewMove = true;
      activeWaveEnergy = Math.max(activeWaveEnergy, 0.5);
      if (!rafId) {
        const motionScale = reducedMotion ? 0.7 : 1.0;
        injectWake(
          pointerCurr.x,
          pointerCurr.y,
          nx,
          ny,
          0.16 * motionScale,
        );
        packWaveTexture();
        renderWaterFrame();
      }
      startLoop();
    }

    function tick(now: number) {
      rafId = 0;
      if (!isPageVisible) return;

      const rawDt = Math.max(0, (now - lastTime) * 0.001);
      lastTime = now;
      const dt = Math.min(rawDt, 0.05);

      if (pointerTarget.initialized) {
        const alpha = Math.max(0.45, 1 - Math.exp(-36 * dt));
        pointerCurr.x += (pointerTarget.x - pointerCurr.x) * alpha;
        pointerCurr.y += (pointerTarget.y - pointerCurr.y) * alpha;
      }

      simAccum = Math.min(simAccum + dt, fixedStep * 4);
      let substeps = 0;
      while (simAccum >= fixedStep && substeps < 4) {
        if (
          substeps === 0 &&
          (hasNewMove || pendingEntryImpulse > 0) &&
          pointerTarget.initialized &&
          lastWavePos.initialized &&
          pointerTarget.inside
        ) {
          const ax = lastWavePos.x;
          const ay = lastWavePos.y;
          const bx = pointerCurr.x;
          const by = pointerCurr.y;
          const dist = Math.hypot((bx - ax) * aspect, by - ay);
          const motionScale = reducedMotion ? 0.7 : 1.0;
          if (dist > 0.0003) {
            const force =
              Math.min(Math.max(7.5 * dist, 0.11), 0.24) * motionScale;
            injectWake(ax, ay, bx, by, force);
          } else if (pendingEntryImpulse > 0) {
            injectWake(bx, by, bx, by, pendingEntryImpulse * motionScale);
          }
          pendingEntryImpulse = 0;
          lastWavePos.x = bx;
          lastWavePos.y = by;
          if (
            Math.hypot(
              pointerTarget.x - pointerCurr.x,
              pointerTarget.y - pointerCurr.y,
            ) < 0.0005
          ) {
            hasNewMove = false;
          }
        }

        stepWave();
        simAccum -= fixedStep;
        substeps += 1;
      }

      packWaveTexture();
      renderWaterFrame();

      if (activeWaveEnergy > 0.0025 || hasNewMove) {
        rafId = requestAnimationFrame(tick);
      } else {
        clearAllWaves();
        renderWaterFrame();
      }
    }

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };
    const onPointerMove = (e: PointerEvent | MouseEvent) => {
      updatePointer(e.clientX, e.clientY);
    };
    const onVisibilityChange = () => {
      isPageVisible = !document.hidden;
      if (!isPageVisible) stopLoop();
      else if (activeWaveEnergy > 0.0025 || hasNewMove) startLoop();
    };
    const onResize = () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(updateSize, 80);
    };
    const onContextLost = (e: Event) => {
      e.preventDefault();
      stopLoop();
    };
    const onContextRestored = () => {
      allocateSimulation(simWidth, simHeight);
      renderWaterFrame();
    };

    if (motionQuery.addEventListener) {
      motionQuery.addEventListener("change", onMotionChange);
    }
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("mousemove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("resize", onResize);
    canvas.addEventListener("webglcontextlost", onContextLost);
    canvas.addEventListener("webglcontextrestored", onContextRestored);

    updateSize();

    return () => {
      stopLoop();
      if (resizeTimer) clearTimeout(resizeTimer);
      if (motionQuery.removeEventListener) {
        motionQuery.removeEventListener("change", onMotionChange);
      }
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("mousemove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);

      if (rippleTex) rippleTex.dispose();
      quadGeo.dispose();
      waterMat.dispose();
      waterScene.remove(quadMesh);
      renderer.dispose();
    };
  }, []);

  return <canvas className="water-bg" id="waterBgCanvas" ref={canvasRef} aria-hidden="true" />;
}
