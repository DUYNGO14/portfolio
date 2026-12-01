"use client";

import { useEffect, useRef, useState } from "react";
import {
  CONTAINERS,
  ContainerId,
  PALETTE,
  RESTING_DROPS,
  SIZES,
} from "@/lib/depot-data";
import { CONTAINER_CARDS, Locale } from "@/lib/portfolio-data";

interface CssDepotFallbackProps {
  activeId: ContainerId | null;
  locale: Locale;
  onPick: (id: ContainerId) => void;
  onInspect: (id: ContainerId, chipIndex?: number) => void;
}

interface ViewportLayout {
  vw: number;
  vh: number;
  k: number;
  tx: number;
  ty: number;
  railScreenY: number;
  isPortrait: boolean;
}

type CranePhase =
  | "idle"
  | "travel"
  | "lower"
  | "hoist"
  | "open"
  | "closing"
  | "return"
  | "retract";

export function CssDepotFallback({
  activeId,
  locale,
  onPick,
  onInspect,
}: CssDepotFallbackProps) {
  const [layout, setLayout] = useState<ViewportLayout>({
    vw: 1440,
    vh: 900,
    k: 1,
    tx: 0,
    ty: 0,
    railScreenY: 73,
    isPortrait: false,
  });

  const [displayId, setDisplayId] = useState<ContainerId | null>(null);
  const [phase, setPhase] = useState<CranePhase>("idle");
  const [trolleyX, setTrolleyX] = useState<number>(720);
  const [cableLen, setCableLen] = useState<number>(92);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    for (const t of timersRef.current) window.clearTimeout(t);
    timersRef.current = [];
  };

  const schedule = (ms: number, fn: () => void) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  useEffect(() => {
    const update = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const isPortrait = vw / vh < 1.05;
      const k = !isPortrait ? Math.min(vw / 1440, vh / 900) : vw / 980;
      const n = !isPortrait
        ? Math.max(0.62, k)
        : Math.min(1, Math.max(0.62, vw / 560));
      const railScreenY = Math.max(73 * k, 73 * n);
      const tx = !isPortrait ? (vw - 1440 * k) / 2 : vw / 2 - 768 * k;

      let ty = vh - 900 * k;
      if (isPortrait) {
        const wordEl = document.getElementById("word");
        const wordTop = wordEl
          ? wordEl.getBoundingClientRect().top
          : vh - 34 * n - vw * 0.14;
        // Lift the container pile slightly higher on tall mobile screens
        ty = Math.min(wordTop - 755 * k, vh * 0.52);
      }

      setLayout({ vw, vh, k, tx, ty, railScreenY, isPortrait });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const { vw, vh, k, tx, ty, railScreenY, isPortrait } = layout;
  const railDesignY = (railScreenY - ty) / k;
  const trolleyScale = Math.max(0.68, k);

  // Distance in screen px from rail center to container top roof when hoisted
  const HOIST_ROOF_OFFSET_PX = isPortrait ? 44 : 52;

  const computeGrabCableLen = (posY: number, boxH: number) => {
    const homeTopScreen = (posY - boxH / 2 - railDesignY) * k;
    return Math.max(16, (homeTopScreen - 36 * trolleyScale) / trolleyScale);
  };

  const getHangMetrics = (id: ContainerId) => {
    const def = CONTAINERS.find((c) => c.id === id)!;
    const { L, H } = SIZES[def.size];
    const maxW = isPortrait ? (vw * 0.88) / k : Math.min(600 / k, 540);
    const maxH = isPortrait
      ? Math.min(340 / k, Math.max(190 / k, (vh * 0.34) / k))
      : Math.min(250 / k, (vh * 0.4) / k);
    const targetW = isPortrait ? maxW : Math.max(L, Math.min(maxW, 430));
    const targetH = isPortrait ? maxH : Math.max(H, Math.min(maxH, 200));
    const sx = Math.min(maxW / L, Math.max(1, targetW / L));
    const sy = Math.min(maxH / H, Math.max(1, targetH / H));
    const s = Math.min(sx, sy);
    const boxW = L * s;
    const boxH = H * s;
    const hangX = isPortrait ? 768 : 720;
    const hangY = railDesignY + HOIST_ROOF_OFFSET_PX / k + boxH / 2;
    return { s, boxW, boxH, hangX, hangY };
  };

  // Drive crane sequence whenever activeId changes
  useEffect(() => {
    clearTimers();

    if (!activeId) {
      if (!displayId) return;
      const prevDef = CONTAINERS.find((c) => c.id === displayId);
      if (!prevDef) {
        setDisplayId(null);
        setPhase("idle");
        return;
      }

      // 1. Close doors
      setPhase("closing");
      schedule(320, () => {
        // 2. Carry container back to home pose with trolley/cable in lockstep
        setPhase("return");
        setTrolleyX(prevDef.pos[0]);
        const { H } = SIZES[prevDef.size];
        setCableLen(computeGrabCableLen(prevDef.pos[1], H));

        schedule(880, () => {
          // 3. Retract empty cable back to rest height
          setPhase("retract");
          setDisplayId(null);
          setCableLen(92);
          schedule(480, () => {
            setPhase("idle");
          });
        });
      });
      return;
    }

    const targetDef = CONTAINERS.find((c) => c.id === activeId)!;
    const { H } = SIZES[targetDef.size];

    const startPick = () => {
      setDisplayId(activeId);
      // 1. Trolley travels horizontally to container X
      setPhase("travel");
      setTrolleyX(targetDef.pos[0]);
      setCableLen(92);

      schedule(560, () => {
        // 2. Cable lowers onto container roof + brief grab pause
        setPhase("lower");
        setCableLen(computeGrabCableLen(targetDef.pos[1], H));

        schedule(620, () => {
          // 3. Hoist container + trolley + spreader together to top center
          setPhase("hoist");
          setTrolleyX(isPortrait ? 768 : 720);
          setCableLen(
            Math.max(8, (HOIST_ROOF_OFFSET_PX - 36 * trolleyScale) / trolleyScale)
          );

          schedule(860, () => {
            // 4. Doors swing open & card fades in
            setPhase("open");
          });
        });
      });
    };

    if (displayId && displayId !== activeId) {
      const prevDef = CONTAINERS.find((c) => c.id === displayId);
      setPhase("closing");
      schedule(300, () => {
        setPhase("return");
        if (prevDef) {
          const { H: prevH } = SIZES[prevDef.size];
          setTrolleyX(prevDef.pos[0]);
          setCableLen(computeGrabCableLen(prevDef.pos[1], prevH));
        }
        schedule(860, startPick);
      });
    } else {
      startPick();
    }

    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  const activeDef = displayId
    ? CONTAINERS.find((c) => c.id === displayId) ?? null
    : null;

  const isHoisted =
    phase === "hoist" || phase === "open" || phase === "closing";
  const isDoorsOpen = phase === "open";
  const showCard = phase === "open";

  let openBoxScreen: {
    left: number;
    top: number;
    width: number;
    height: number;
    cScale: number;
    isTight: boolean;
  } | null = null;

  if (activeDef && isHoisted) {
    const m = getHangMetrics(activeDef.id);
    const { D } = SIZES[activeDef.size];
    // Account for -D/2 back-wall perspective shrink inside 2400px perspective
    const backShrink = 2400 / (2400 + (D * k) / 2);
    const screenW = m.boxW * k * backShrink;
    const screenH = m.boxH * k * backShrink;
    const screenLeft = tx + m.hangX * k - screenW / 2;
    const screenTop = ty + m.hangY * k - screenH / 2;
    const innerW = Math.max(240, screenW - 16);
    const innerH = Math.max(120, screenH - 14);
    openBoxScreen = {
      left: screenLeft + 8,
      top: screenTop + 7,
      width: innerW,
      height: innerH,
      cScale: Math.min(1, innerH / 195, innerW / 460),
      isTight: innerH < 175,
    };
  }

  const dropsMap = new Map<ContainerId, { dy: number; rx: number; rz: number }>();
  if (displayId && isHoisted && RESTING_DROPS[displayId]) {
    for (const d of RESTING_DROPS[displayId]!) {
      dropsMap.set(d.id, {
        dy: d.dropY,
        rx: d.dRotX ?? 0,
        rz: d.dRotZ ?? 0,
      });
    }
  }

  const activeCard = activeDef ? CONTAINER_CARDS[activeDef.id][locale] : null;

  const isCarrying = phase === "hoist" || phase === "return";
  const craneTransition = isCarrying
    ? "0.85s cubic-bezier(0.22, 1, 0.36, 1)"
    : "0.52s cubic-bezier(0.22, 1, 0.36, 1)";

  return (
    <div className="css3d-viewport" aria-label="Interactive 3D container depot">
      {/* Overhead Rail + Trolley + Cable + Spreader (flush on container roof) */}
      <div
        className="css3d-rail"
        style={{ top: `${railScreenY}px` }}
        aria-hidden="true"
      >
        <div
          className="css3d-trolley"
          style={{
            left: `${tx + trolleyX * k}px`,
            transform: `translate(-50%, -8px) scale(${Math.max(0.68, k)})`,
            transition: `left ${craneTransition}`,
          }}
        >
          <div className="css3d-trolley-body">
            <span className="css3d-wheel css3d-wheel-l" />
            <span className="css3d-wheel css3d-wheel-r" />
          </div>
          <div className="css3d-hub" />
          <div
            className="css3d-cable"
            style={{
              height: `${cableLen}px`,
              transition: `height ${craneTransition}`,
            }}
          />
          <div
            className="css3d-spreader"
            style={{
              top: `${22 + cableLen}px`,
              transition: `top ${craneTransition}`,
            }}
          >
            <span className="css3d-spreader-knob" />
            <span className="css3d-spreader-bar" />
          </div>
        </div>
      </div>

      {/* 3D Perspective Stage */}
      <div
        className="css3d-world"
        style={{
          transform: `translate(${tx}px, ${ty}px) scale(${k})`,
        }}
      >
        {CONTAINERS.map((def) => {
          const { L, H, D } = SIZES[def.size];
          const boxHoisted = displayId === def.id && isHoisted;
          const boxDoorsOpen = displayId === def.id && isDoorsOpen;
          const drop = dropsMap.get(def.id);

          let x = def.pos[0];
          let y = def.pos[1] + (drop?.dy ?? 0);
          let z = def.pos[2];
          let rx = -(def.rot[0] + (drop?.rx ?? 0));
          let ry = def.rot[1];
          let rz = -(def.rot[2] + (drop?.rz ?? 0));
          let s = 1;

          if (boxHoisted) {
            const m = getHangMetrics(def.id);
            x = m.hangX;
            y = m.hangY;
            // z = 0 keeps the roof aligned exactly with the screen-space spreader
            z = 0;
            rx = 0;
            ry = 0;
            rz = 0;
            s = m.s;
          }

          return (
            <div
              key={def.id}
              className={`css3d-box-anchor ${boxHoisted ? "is-open" : ""}`}
              style={{
                width: `${L}px`,
                height: `${H}px`,
                marginLeft: `${-L / 2}px`,
                marginTop: `${-H / 2}px`,
                transform: `translate3d(${x}px, ${y}px, ${z}px) rotateX(${rx}rad) rotateY(${ry}rad) rotateZ(${rz}rad) scale3d(${s}, ${s}, ${s})`,
                zIndex: boxHoisted ? 40 : Math.round(20 + def.pos[2] * 0.1),
              }}
              onClick={() => onPick(def.id)}
              role="button"
              tabIndex={0}
              aria-label={def.menuLabel}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onPick(def.id);
                }
              }}
            >
              {/* Back wall */}
              <div
                className="css3d-face css3d-back"
                style={{
                  width: `${L}px`,
                  height: `${H}px`,
                  backgroundColor: boxDoorsOpen ? PALETTE.inside : def.color,
                  transform: `translateZ(${-D / 2}px)`,
                }}
              />

              {/* Roof */}
              <div
                className="css3d-face css3d-top"
                style={{
                  width: `${L}px`,
                  height: `${D}px`,
                  backgroundColor: def.color,
                  transform: `translateY(${-D / 2}px) rotateX(90deg)`,
                }}
              />

              {/* Floor */}
              <div
                className="css3d-face css3d-bottom"
                style={{
                  width: `${L}px`,
                  height: `${D}px`,
                  backgroundColor: boxDoorsOpen ? PALETTE.inside : def.color,
                  transform: `translateY(${H - D / 2}px) rotateX(-90deg)`,
                }}
              />

              {/* Left Wall */}
              <div
                className="css3d-face css3d-left"
                style={{
                  width: `${D}px`,
                  height: `${H}px`,
                  backgroundColor: def.color,
                  transform: `translateX(${-D / 2}px) rotateY(-90deg)`,
                }}
              />

              {/* Right Wall */}
              <div
                className="css3d-face css3d-right"
                style={{
                  width: `${D}px`,
                  height: `${H}px`,
                  backgroundColor: def.color,
                  transform: `translateX(${L - D / 2}px) rotateY(90deg)`,
                }}
              />

              {/* Left Door */}
              <div
                className="css3d-door css3d-door-left"
                style={{
                  width: `${L / 2}px`,
                  height: `${H}px`,
                  backgroundColor: def.color,
                  transform: `translateZ(${D / 2}px) rotateY(${boxDoorsOpen ? -122 : 0}deg)`,
                }}
              >
                {boxDoorsOpen && (
                  <>
                    <span className="css3d-rod css3d-rod-1" />
                    <span className="css3d-rod css3d-rod-2" />
                  </>
                )}
              </div>

              {/* Right Door */}
              <div
                className="css3d-door css3d-door-right"
                style={{
                  width: `${L / 2}px`,
                  height: `${H}px`,
                  left: `${L / 2}px`,
                  backgroundColor: def.color,
                  transform: `translateZ(${D / 2}px) rotateY(${boxDoorsOpen ? 122 : 0}deg)`,
                }}
              >
                {boxDoorsOpen && (
                  <>
                    <span className="css3d-rod css3d-rod-1" />
                    <span className="css3d-rod css3d-rod-2" />
                  </>
                )}
              </div>

              {/* Full-width Stencil Label overlay (2x supersampled for crisp text) */}
              <div
                className={`css3d-stencil ${def.size === "cube" ? "is-cube" : ""}`}
                style={{
                  width: `${L * 2}px`,
                  height: `${H * 2}px`,
                  color: def.ink,
                  opacity: boxDoorsOpen ? 0 : 1,
                  transform: `translateZ(${D / 2 + 2}px) scale(0.5)`,
                }}
              >
                {def.labelLines.map((line, i) => (
                  <span key={i}>{line}</span>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Crisp 2D Screen-Space Card Overlay (fits strictly inside container back wall) */}
      {activeDef && activeCard && openBoxScreen && showCard && (
        <div
          className={`css3d-overlay-card ${openBoxScreen.isTight ? "is-tight" : ""}`}
          style={{
            left: `${Math.max(12, openBoxScreen.left)}px`,
            top: `${openBoxScreen.top}px`,
            width: `${Math.min(vw - 24, openBoxScreen.width)}px`,
            height: `${openBoxScreen.height}px`,
            ["--cs" as string]: openBoxScreen.cScale,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="css3d-overlay-head">
            <span className="eb">{activeCard.eyebrow}</span>
            <button
              type="button"
              className="css3d-overlay-close"
              onClick={() => onPick(activeDef.id)}
              aria-label="Close container"
            >
              ✕
            </button>
          </div>
          <h2>
            {activeCard.titleLead} <em>{activeCard.titleAccent}</em>
          </h2>
          {activeCard.body && <p>{activeCard.body}</p>}
          {activeCard.chips && (
            <div className="chips">
              {activeCard.chips.map((chip, idx) => (
                <button
                  key={chip}
                  type="button"
                  className="chip chip-btn"
                  onClick={() => onInspect(activeDef.id, idx)}
                >
                  {chip}
                </button>
              ))}
            </div>
          )}
          <div className="card-actions">
            <button
              type="button"
              className="mail card-cta"
              onClick={() => onInspect(activeDef.id)}
            >
              {activeCard.ctaLabel}
            </button>
            {activeCard.mail && (
              <a className="mail mail-ghost" href={`mailto:${activeCard.mail}`}>
                {activeCard.mail}
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
