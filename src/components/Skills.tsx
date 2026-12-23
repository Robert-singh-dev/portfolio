"use client";

import { useEffect, useRef, useState } from "react";
import Matter from "matter-js";
import {
  SKILL_CATEGORIES,
  SKILLS,
  type SkillCategory,
} from "@/data/portfolio";

interface MutableMouse extends Matter.Mouse {
  mousedownPosition: Matter.Vector;
  mouseupPosition: Matter.Vector;
  button: number;
  sourceEvents: Record<string, Event | null>;
}

interface CardItem {
  el: HTMLElement;
  body: Matter.Body;
  category: SkillCategory;
  inWorld: boolean;
}

export default function Skills() {
  const skillsBoxRef = useRef<HTMLDivElement | null>(null);
  const arenaRef = useRef<HTMLDivElement | null>(null);

  const [activeCategory, setActiveCategory] = useState<SkillCategory | null>(
    null,
  );
  const [pinnedCategory, setPinnedCategory] = useState<SkillCategory | null>(
    null,
  );
  const suppressedHoverRef = useRef<SkillCategory | null>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const setSkillFilterRef = useRef<((next: SkillCategory | null) => void) | null>(
    null,
  );

  // Sync selected/hovered category filter with Matter.js simulation
  useEffect(() => {
    setSkillFilterRef.current?.(activeCategory);
  }, [activeCategory]);

  // Clear pending hover timeout on unmount
  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const skillsBox = skillsBoxRef.current;
    const arena = arenaRef.current;
    if (!skillsBox || !arena) return;

    const cardElements = Array.from(
      arena.querySelectorAll<HTMLElement>(".skill-body"),
    );
    let activeFilter: SkillCategory | null = activeCategory;

    const {
      Engine,
      Bodies,
      Body,
      Composite,
      Common,
      Mouse,
      MouseConstraint,
      Query,
      Events,
    } = Matter;

    const engine = Engine.create({
      gravity: { x: 0, y: 0.95, scale: 0.001 },
    });
    const world = engine.world;

    const dummyMouseEl = document.createElement("div");
    const mouse = Mouse.create(dummyMouseEl) as MutableMouse;
    const constraintOptions: Matter.IConstraintDefinition & {
      angularStiffness?: number;
    } = {
      stiffness: 0.2,
      angularStiffness: 0.25,
      render: { visible: false },
    };

    const mouseConstraint = MouseConstraint.create(engine, {
      mouse,
      constraint: constraintOptions as Matter.IConstraintDefinition,
    });
    Composite.add(world, mouseConstraint);

    const WALL_THICKNESS = 100;
    const MAX_SPEED = 28;
    const FIXED_STEP_MS = 1000 / 60;

    let boxWidth = 0;
    let boxHeight = 0;
    let spawnWidth = 0;
    let cardSize = 84;
    let walls: Matter.Body[] = [];
    let topWall: Matter.Body | null = null;
    let topWallAdded = false;
    let activeSpawnFrames = 0;
    let cardItems: CardItem[] = [];
    let hasSpawned = false;
    let isVisible = false;
    let calmFrames = 0;
    let rafId: number | null = null;
    let lastTickTime = 0;
    let simAccumulator = 0;
    let activePointerId: number | null = null;
    let activeTouchId: number | null = null;

    function computeCardSize(width: number) {
      if (width <= 640) {
        return Math.round(Math.max(46, Math.min(54, width / 6.8)));
      }
      return Math.round(Math.max(52, Math.min(60, width / 8.8)));
    }

    function buildSideAndFloorWalls(width: number, height: number) {
      const wallOpts = {
        isStatic: true,
        restitution: 0.42,
        friction: 0.3,
        label: "wall",
      };
      const t = WALL_THICKNESS;
      return [
        Bodies.rectangle(
          width / 2,
          height + t / 2,
          width + t * 2,
          t,
          wallOpts,
        ),
        Bodies.rectangle(-t / 2, height / 2, t, height + t * 2, wallOpts),
        Bodies.rectangle(
          width + t / 2,
          height / 2,
          t,
          height + t * 2,
          wallOpts,
        ),
      ];
    }

    function buildTopWall(width: number) {
      const t = WALL_THICKNESS;
      return Bodies.rectangle(width / 2, -t / 2, width + t * 2, t, {
        isStatic: true,
        restitution: 0.42,
        friction: 0.3,
        label: "wall-top",
      });
    }

    function rebuildWalls(width: number, height: number) {
      if (walls.length) {
        Composite.remove(world, walls);
        walls = [];
      }
      if (topWall) {
        Composite.remove(world, topWall);
        topWall = null;
      }
      walls = buildSideAndFloorWalls(width, height);
      Composite.add(world, walls);
      if (topWallAdded) {
        topWall = buildTopWall(width);
        Composite.add(world, topWall);
      }
    }

    function createCardBodies(width: number, size: number): CardItem[] {
      const radius = width <= 640 ? 11 : 14;
      const cols = Math.max(
        4,
        Math.min(8, Math.floor((width - 24) / (size + 10))),
      );
      const marginX = Math.max(size * 0.65, 36);
      const spanX = Math.max(40, width - marginX * 2);
      const colStep = cols > 1 ? spanX / (cols - 1) : 0;

      return cardElements.map((el, i) => {
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;

        const col = i % cols;
        const row = Math.floor(i / cols);
        const xBase = cols > 1 ? marginX + col * colStep : width / 2;
        const x = Math.max(
          size * 0.55,
          Math.min(width - size * 0.55, xBase + Common.random(-10, 10)),
        );
        const y =
          -size * 0.2 - row * (size * 0.72) + Common.random(-6, 6);

        const body = Bodies.rectangle(x, y, size, size, {
          chamfer: { radius },
          restitution: 0.42,
          friction: 0.28,
          frictionAir: 0.012,
          density: 0.0022,
          angle: Common.random(-0.3, 0.3),
        });

        Body.setVelocity(body, {
          x: Common.random(-0.5, 0.5),
          y: Common.random(1.8, 3.2),
        });

        el.style.transform = `translate3d(${(x - size / 2).toFixed(2)}px, ${(y - size / 2).toFixed(2)}px, 0) rotate(${body.angle.toFixed(4)}rad)`;
        return {
          el,
          body,
          category: (el.dataset.category as SkillCategory) || "frontend",
          inWorld: false,
        };
      });
    }

    function isItemVisible(item: CardItem) {
      return !activeFilter || item.category === activeFilter;
    }

    function spawnCardsIfNeeded() {
      if (hasSpawned || boxWidth < 20 || boxHeight < 20) return;
      hasSpawned = true;
      spawnWidth = boxWidth;
      cardSize = computeCardSize(boxWidth);
      topWallAdded = false;
      activeSpawnFrames = 0;
      calmFrames = 0;

      rebuildWalls(boxWidth, boxHeight);
      cardItems = createCardBodies(boxWidth, cardSize);

      const toAdd: Matter.Body[] = [];
      cardItems.forEach((item) => {
        const visible = isItemVisible(item);
        item.el.classList.toggle("is-filtered-out", !visible);
        if (visible) {
          item.inWorld = true;
          toAdd.push(item.body);
        }
      });
      if (toAdd.length) {
        Composite.add(world, toAdd);
      }
    }

    function setSkillFilter(nextCategory: SkillCategory | null) {
      if (nextCategory === activeFilter) return;
      activeFilter = nextCategory;

      if (!hasSpawned) {
        cardElements.forEach((el) => {
          const hidden = Boolean(
            activeFilter && el.dataset.category !== activeFilter,
          );
          el.classList.toggle("is-filtered-out", hidden);
        });
        return;
      }

      if (activePointerId !== null || activeTouchId !== null) {
        endDrag(null, null);
      }

      const toRemove: Matter.Body[] = [];
      const toAdd: CardItem[] = [];

      cardItems.forEach((item) => {
        const visible = isItemVisible(item);
        item.el.classList.toggle("is-filtered-out", !visible);
        if (!visible && item.inWorld) {
          item.inWorld = false;
          toRemove.push(item.body);
        } else if (visible && !item.inWorld) {
          toAdd.push(item);
        }
      });

      if (toRemove.length) {
        Composite.remove(world, toRemove);
      }

      const marginX = Math.max(cardSize * 0.65, 36);
      const spanX = Math.max(40, boxWidth - marginX * 2);
      const startY = Math.max(cardSize * 0.72, 68);

      const stalledInWorld = cardItems.filter(
        (item) => item.inWorld && item.body.position.y < cardSize * 0.55,
      );
      if (stalledInWorld.length) {
        stalledInWorld.forEach((item, idx) => {
          const x = Math.max(
            cardSize * 0.55,
            Math.min(
              boxWidth - cardSize * 0.55,
              item.body.position.x || boxWidth / 2,
            ),
          );
          const y = Math.min(
            boxHeight - cardSize * 0.6,
            startY + (idx % 2) * (cardSize * 0.42) + Common.random(-6, 6),
          );
          Body.setPosition(item.body, { x, y });
          Body.setVelocity(item.body, {
            x: Common.random(-1.0, 1.0),
            y: Common.random(1.2, 2.5),
          });
        });
      }

      if (toAdd.length) {
        const count = toAdd.length;

        toAdd.forEach((item, idx) => {
          const frac = count > 1 ? idx / (count - 1) : 0.5;
          const x = Math.max(
            cardSize * 0.55,
            Math.min(
              boxWidth - cardSize * 0.55,
              marginX + frac * spanX + Common.random(-10, 10),
            ),
          );
          const y = Math.min(
            boxHeight - cardSize * 0.6,
            startY + (idx % 2) * (cardSize * 0.42) + Common.random(-6, 6),
          );
          Body.setPosition(item.body, { x, y });
          Body.setVelocity(item.body, {
            x: Common.random(-1.1, 1.1),
            y: Common.random(1.2, 2.8),
          });
          Body.setAngularVelocity(item.body, 0);
          Body.setAngle(item.body, Common.random(-0.22, 0.22));
          item.inWorld = true;
        });

        Composite.add(
          world,
          toAdd.map((item) => item.body),
        );
      }

      syncDomTransforms();
      wakeSimulation();
    }

    setSkillFilterRef.current = setSkillFilter;

    function syncBoxSize() {
      if (!skillsBox) return;
      const rect = skillsBox.getBoundingClientRect();
      const nextW = Math.max(1, Math.round(rect.width));
      const nextH = Math.max(1, Math.round(rect.height));
      if (nextW === boxWidth && nextH === boxHeight) return;

      const prevW = boxWidth;
      const prevH = boxHeight;
      boxWidth = nextW;
      boxHeight = nextH;

      if (!hasSpawned) {
        cardSize = computeCardSize(boxWidth);
        for (const el of cardElements) {
          el.style.transform = `translate3d(0px, -${cardSize * 3}px, 0)`;
        }
        return;
      }

      const nextCardSize = computeCardSize(boxWidth);
      if (
        Math.abs(nextCardSize - cardSize) >= 4 ||
        Math.abs(boxWidth - spawnWidth) > 120
      ) {
        const activeBodies = cardItems
          .filter((item) => item.inWorld)
          .map((item) => item.body);
        if (activeBodies.length) {
          Composite.remove(world, activeBodies);
        }
        hasSpawned = false;
        spawnCardsIfNeeded();
        isVisible = rect.bottom > 0 && rect.top < window.innerHeight;
        if (isVisible) {
          wakeSimulation();
        } else {
          syncDomTransforms();
        }
        return;
      }

      rebuildWalls(boxWidth, boxHeight);
      const widthChanged = prevW !== boxWidth;
      const heightShrank = boxHeight < prevH;
      const ratioX = prevW > 0 ? boxWidth / prevW : 1;
      const pad = cardSize * 0.55;

      if (widthChanged || heightShrank) {
        for (const item of cardItems) {
          if (!item.inWorld) continue;
          const { body } = item;
          const nextX = widthChanged
            ? Math.max(
                pad,
                Math.min(boxWidth - pad, body.position.x * ratioX),
              )
            : body.position.x;
          const nextY = Math.max(
            pad,
            Math.min(boxHeight - pad, body.position.y),
          );
          if (widthChanged || Math.abs(nextY - body.position.y) > 0.5) {
            Body.setPosition(body, { x: nextX, y: nextY });
            if (widthChanged) {
              Body.setVelocity(body, { x: 0, y: 0 });
            } else if (body.velocity.y > 0) {
              Body.setVelocity(body, { x: body.velocity.x, y: 0 });
            }
          }
        }
      }
      wakeSimulation();
    }

    function syncDomTransforms() {
      const half = cardSize / 2;
      for (const item of cardItems) {
        if (!item.inWorld) continue;
        const { body, el } = item;
        const x = body.position.x - half;
        const y = body.position.y - half;
        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${body.angle.toFixed(4)}rad)`;
      }
    }

    function areBodiesAtRest() {
      for (const item of cardItems) {
        if (!item.inWorld) continue;
        const { body } = item;
        if (
          Math.abs(body.velocity.x) > 0.08 ||
          Math.abs(body.velocity.y) > 0.08 ||
          Math.abs(body.angularVelocity) > 0.008
        ) {
          return false;
        }
      }
      return true;
    }

    function tick(now: number) {
      rafId = null;
      if (!isVisible || document.hidden) {
        stopSimulation();
        return;
      }

      const rawDt = Math.max(0, now - lastTickTime);
      lastTickTime = now;
      const clampedDt = Math.min(rawDt, FIXED_STEP_MS * 4);
      simAccumulator = Math.min(
        simAccumulator + clampedDt,
        FIXED_STEP_MS * 4,
      );

      let substeps = 0;
      while (simAccumulator >= FIXED_STEP_MS && substeps < 4) {
        Engine.update(engine, FIXED_STEP_MS);
        simAccumulator -= FIXED_STEP_MS;
        substeps += 1;
      }

      syncDomTransforms();

      const isDraggingNow =
        activePointerId !== null || activeTouchId !== null;
      if (!topWallAdded || isDraggingNow || !areBodiesAtRest()) {
        calmFrames = 0;
      } else {
        calmFrames += 1;
      }

      if (calmFrames < 24) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        stopSimulation();
      }
    }

    function wakeSimulation() {
      calmFrames = 0;
      if (!hasSpawned) {
        syncBoxSize();
        spawnCardsIfNeeded();
      }
      if (!isVisible || document.hidden) return;
      if (rafId === null) {
        lastTickTime = performance.now();
        simAccumulator = FIXED_STEP_MS;
        rafId = window.requestAnimationFrame(tick);
      }
    }

    function stopSimulation() {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    const onBeforeUpdate = () => {
      const activeItems = cardItems.filter((item) => item.inWorld);
      if (!activeItems.length) return;

      if (!topWallAdded) {
        activeSpawnFrames += 1;
        const thresholdY = cardSize * 0.55;
        const allInside = activeItems.every(
          ({ body }) => body.position.y >= thresholdY,
        );
        const timedOut = activeSpawnFrames >= 105;
        if (allInside || timedOut) {
          topWallAdded = true;
          topWall = buildTopWall(boxWidth);
          Composite.add(world, topWall);
        }
      }

      const pad = cardSize * 0.5;
      for (const { body } of activeItems) {
        const vx = body.velocity.x;
        const vy = body.velocity.y;
        const speedSq = vx * vx + vy * vy;
        if (speedSq > MAX_SPEED * MAX_SPEED) {
          const scale = MAX_SPEED / Math.sqrt(speedSq);
          Body.setVelocity(body, { x: vx * scale, y: vy * scale });
        }

        if (
          body.position.x < -20 ||
          body.position.x > boxWidth + 20 ||
          (topWallAdded && body.position.y < pad) ||
          body.position.y > boxHeight + 20
        ) {
          Body.setPosition(body, {
            x: Math.max(pad, Math.min(boxWidth - pad, body.position.x)),
            y: Math.max(pad, Math.min(boxHeight - pad, body.position.y)),
          });
          Body.setVelocity(body, { x: 0, y: 0 });
        }
      }
    };

    Events.on(engine, "beforeUpdate", onBeforeUpdate);

    function getLocalCoords(clientX: number, clientY: number) {
      const rect = skillsBox!.getBoundingClientRect();
      return {
        x: clientX - rect.left,
        y: clientY - rect.top,
      };
    }

    function setMousePosition(pos: Matter.Vector) {
      mouse.position.x = pos.x;
      mouse.position.y = pos.y;
    }

    function findCardHitPos(
      pos: Matter.Vector,
      target: EventTarget | null,
    ): Matter.Vector | null {
      const activeItems = cardItems.filter((item) => item.inWorld);
      const bodies = activeItems.map((item) => item.body);
      if (Query.point(bodies, pos).length) return pos;
      const targetEl = target as Element | null;
      const cardEl = targetEl?.closest?.(".skill-body") as HTMLElement | null;
      if (!cardEl) return null;
      const matched = activeItems.find((item) => item.el === cardEl);
      return matched ? { ...matched.body.position } : null;
    }

    function beginDrag(pos: Matter.Vector, sourceEvent: Event) {
      setMousePosition(pos);
      mouse.mousedownPosition.x = pos.x;
      mouse.mousedownPosition.y = pos.y;
      mouse.button = 0;
      mouse.sourceEvents.mousedown = sourceEvent;
      skillsBox!.classList.add("is-dragging");
      wakeSimulation();
    }

    function endDrag(pos: Matter.Vector | null, sourceEvent: Event | null) {
      if (pos) {
        setMousePosition(pos);
        mouse.mouseupPosition.x = pos.x;
        mouse.mouseupPosition.y = pos.y;
      }
      mouse.button = -1;
      mouse.sourceEvents.mouseup = sourceEvent;
      activePointerId = null;
      activeTouchId = null;
      skillsBox!.classList.remove("is-dragging");
      wakeSimulation();
    }

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch" || e.button !== 0) return;
      const rawPos = getLocalCoords(e.clientX, e.clientY);
      const hitPos = findCardHitPos(rawPos, e.target);
      if (!hitPos) return;

      e.preventDefault();
      activePointerId = e.pointerId;
      beginDrag(hitPos, e);
    };

    const onWindowPointerMove = (e: PointerEvent) => {
      if (activePointerId === null || e.pointerId !== activePointerId) {
        return;
      }
      const pos = getLocalCoords(e.clientX, e.clientY);
      setMousePosition(pos);
      mouse.sourceEvents.mousemove = e;
      calmFrames = 0;
    };

    const handlePointerRelease = (e: PointerEvent) => {
      if (activePointerId === null || e.pointerId !== activePointerId) {
        return;
      }
      const pos = getLocalCoords(e.clientX, e.clientY);
      endDrag(pos, e);
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1 || activeTouchId !== null) return;
      const touch = e.touches[0];
      const rawPos = getLocalCoords(touch.clientX, touch.clientY);
      const hitPos = findCardHitPos(rawPos, e.target);
      if (!hitPos) return;

      e.preventDefault();
      activeTouchId = touch.identifier;
      beginDrag(hitPos, e);
    };

    const onWindowTouchMove = (e: TouchEvent) => {
      if (activeTouchId === null) return;
      for (const touch of Array.from(e.changedTouches)) {
        if (touch.identifier === activeTouchId) {
          e.preventDefault();
          const pos = getLocalCoords(touch.clientX, touch.clientY);
          setMousePosition(pos);
          mouse.sourceEvents.mousemove = e;
          calmFrames = 0;
          break;
        }
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (activeTouchId === null) return;
      for (const touch of Array.from(e.changedTouches)) {
        if (touch.identifier === activeTouchId) {
          const pos = getLocalCoords(touch.clientX, touch.clientY);
          endDrag(pos, e);
          break;
        }
      }
    };

    const onWindowBlur = () => {
      if (activePointerId !== null || activeTouchId !== null) {
        endDrag(null, null);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopSimulation();
      } else if (isVisible) {
        wakeSimulation();
      }
    };

    const onWindowResize = () => {
      syncBoxSize();
    };

    if (document.fonts?.ready) {
      document.fonts.ready.then(syncBoxSize);
    }

    skillsBox.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onWindowPointerMove);
    window.addEventListener("pointerup", handlePointerRelease);
    window.addEventListener("pointercancel", handlePointerRelease);
    skillsBox.addEventListener("touchstart", onTouchStart, { passive: false });
    window.addEventListener("touchmove", onWindowTouchMove, { passive: false });
    window.addEventListener("touchend", handleTouchEnd);
    window.addEventListener("touchcancel", handleTouchEnd);
    window.addEventListener("blur", onWindowBlur);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("resize", onWindowResize);

    let resizeObserver: ResizeObserver | null = null;
    if ("ResizeObserver" in window) {
      resizeObserver = new ResizeObserver(() => {
        syncBoxSize();
      });
      resizeObserver.observe(skillsBox);
    }

    let io: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              isVisible = true;
              wakeSimulation();
            } else {
              isVisible = false;
              stopSimulation();
            }
          }
        },
        { threshold: 0.15 },
      );
      io.observe(skillsBox);
    } else {
      isVisible = true;
      wakeSimulation();
    }

    return () => {
      setSkillFilterRef.current = null;
      stopSimulation();
      Events.off(engine, "beforeUpdate", onBeforeUpdate);
      Composite.clear(world, false, true);
      Engine.clear(engine);
      resizeObserver?.disconnect();
      io?.disconnect();

      skillsBox.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onWindowPointerMove);
      window.removeEventListener("pointerup", handlePointerRelease);
      window.removeEventListener("pointercancel", handlePointerRelease);
      skillsBox.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onWindowTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("touchcancel", handleTouchEnd);
      window.removeEventListener("blur", onWindowBlur);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("resize", onWindowResize);

      for (const el of cardElements) {
        el.style.transform = "";
        el.style.width = "";
        el.style.height = "";
      }
      skillsBox.classList.remove("is-dragging");
    };
  }, []);

  const handleTabPointerEnter = (
    e: React.PointerEvent<HTMLButtonElement>,
    cat: SkillCategory,
  ) => {
    if (e.pointerType === "touch") return;
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    if (suppressedHoverRef.current === cat) return;
    suppressedHoverRef.current = null;
    setActiveCategory(cat);
  };

  const handleTabClick = (cat: SkillCategory) => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    if (pinnedCategory === cat) {
      setPinnedCategory(null);
      suppressedHoverRef.current = cat;
      setActiveCategory(null);
    } else {
      setPinnedCategory(cat);
      suppressedHoverRef.current = null;
      setActiveCategory(cat);
    }
  };

  const handleClearFilter = () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    setPinnedCategory(null);
    suppressedHoverRef.current = null;
    setActiveCategory(null);
  };

  const handleExplorerPointerLeave = (
    e: React.PointerEvent<HTMLDivElement>,
  ) => {
    if (e.pointerType === "touch") return;
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      suppressedHoverRef.current = null;
      setActiveCategory(pinnedCategory);
    }, 120);
  };

  const handleExplorerKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && (pinnedCategory || activeCategory)) {
      handleClearFilter();
    }
  };

  return (
    <section className="skills" id="skills">
      <div className="container">
        <div className="skills-layout">
          <div className="skills-stage">
            <div className="skills-box" id="skillsBox" ref={skillsBoxRef}>
              <h2 className="section-heading skills-box-heading">
                <span className="white">Skills</span>
              </h2>
              <div
                className="skills-arena"
                id="skillsArena"
                ref={arenaRef}
                aria-label="Technical skills"
              >
                {SKILLS.map((skill) => {
                  const isFilteredOut = Boolean(
                    activeCategory && skill.category !== activeCategory,
                  );
                  return (
                    <div
                      key={skill.key}
                      className={`skill-body${isFilteredOut ? " is-filtered-out" : ""}`}
                      data-skill={skill.key}
                      data-category={skill.category}
                    >
                      <div className="skill-card" title={skill.name} tabIndex={0}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={skill.src}
                          alt={skill.name}
                          loading="lazy"
                          className={skill.cls}
                        />
                        <span className="skill-label">{skill.name}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div
            className="skills-explorer"
            id="skillsExplorer"
            onPointerLeave={handleExplorerPointerLeave}
            onKeyDown={handleExplorerKeyDown}
          >
            <div
              className="skills-tabs"
              role="group"
              aria-label="Filter skills by category"
            >
              {SKILL_CATEGORIES.map((category) => {
                const isActive = activeCategory === category.id;
                const isPinned = pinnedCategory === category.id;
                const [countNum, ...countRest] = category.countLabel.split(" ");
                return (
                  <button
                    key={category.id}
                    type="button"
                    className={`skills-tab${isActive ? " is-active" : ""}${isPinned ? " is-pinned" : ""}`}
                    data-category={category.id}
                    aria-pressed={isPinned}
                    aria-controls={category.panelId}
                    onPointerEnter={(e) =>
                      handleTabPointerEnter(e, category.id)
                    }
                    onClick={() => handleTabClick(category.id)}
                  >
                    <span className="skills-tab-top">
                      <span className="skills-tab-index">{category.index}</span>
                      <span className="skills-tab-count">
                        {countNum}
                        {countRest.length > 0 && (
                          <span className="skills-tab-count-unit">
                            {" "}
                            {countRest.join(" ")}
                          </span>
                        )}
                      </span>
                    </span>
                    <span className="skills-tab-title">{category.title}</span>
                  </button>
                );
              })}
            </div>

            <div
              className="skills-detail-card"
              role="region"
              aria-label="Skill category details"
              aria-live="polite"
            >
              <div className="skills-detail-stage">
                <div
                  className={`skills-detail-panel${activeCategory === null ? " is-active" : ""}`}
                  id="skillsPanelAll"
                  aria-hidden={activeCategory !== null}
                >
                  <div className="skills-detail-head">
                    <span className="skills-detail-kicker">
                      <span className="skills-detail-idx">00</span>
                      <span className="skills-detail-title">Full Stack</span>
                    </span>
                    <div className="skills-detail-actions">
                      <span className="skills-detail-badge">
                        {SKILLS.length} Skills
                      </span>
                    </div>
                  </div>
                  <p className="skills-detail-desc">
                    End-to-end capabilities spanning semantic frontend
                    interfaces, custom WordPress &amp; Node.js backends, and
                    cloud deployment. Hover or select a category above to filter
                    and inspect.
                  </p>
                  <ul className="skills-detail-tags">
                    {SKILL_CATEGORIES.map((category) => (
                      <li key={category.id}>
                        {category.title} &middot; {category.tags.length}
                      </li>
                    ))}
                  </ul>
                </div>

                {SKILL_CATEGORIES.map((category) => {
                  const isActive = activeCategory === category.id;
                  const isPinned = pinnedCategory === category.id;
                  return (
                    <div
                      key={category.id}
                      className={`skills-detail-panel${isActive ? " is-active" : ""}`}
                      id={category.panelId}
                      aria-hidden={!isActive}
                    >
                      <div className="skills-detail-head">
                        <span className="skills-detail-kicker">
                          <span className="skills-detail-idx">
                            {category.index}
                          </span>
                          <span className="skills-detail-title">
                            {category.title}
                          </span>
                        </span>
                        <div className="skills-detail-actions">
                          <button
                            type="button"
                            className={`skills-reset-btn${isPinned ? " is-visible" : ""}`}
                            onClick={handleClearFilter}
                            tabIndex={isActive && isPinned ? 0 : -1}
                            aria-hidden={!(isActive && isPinned)}
                          >
                            <span className="sd-btn-label">
                              All ({SKILLS.length}) &times;
                            </span>
                          </button>
                          <span className="skills-detail-badge">
                            {category.countLabel}
                          </span>
                        </div>
                      </div>
                      <p className="skills-detail-desc">
                        {category.description}
                      </p>
                      <ul className="skills-detail-tags">
                        {category.tags.map((tag) => (
                          <li key={tag}>{tag}</li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
