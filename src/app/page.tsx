"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CssDepotFallback } from "@/components/CssDepotFallback";
import { PortfolioDrawer } from "@/components/PortfolioDrawer";
import { CONTAINERS, ContainerId, MENU_ORDER } from "@/lib/depot-data";
import { createDepotScene, DepotController } from "@/lib/depot-scene";
import { Locale, PROFILE, UI_COPY } from "@/lib/portfolio-data";

export default function HomePage() {
  const stageRef = useRef<HTMLElement | null>(null);
  const wordWrapRef = useRef<HTMLDivElement | null>(null);
  const wordSpanRef = useRef<HTMLSpanElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardRef = useRef<HTMLElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<DepotController | null>(null);

  const [locale, setLocale] = useState<Locale>("vi");
  const [activeContainer, setActiveContainer] = useState<ContainerId | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<ContainerId>("work");
  const [selectedProjectIndex, setSelectedProjectIndex] = useState<number | null>(null);
  const [webglFallback, setWebglFallback] = useState(false);

  const drawerOpenRef = useRef(drawerOpen);
  drawerOpenRef.current = drawerOpen;

  const openDrawer = useCallback((id: ContainerId, chipIndex?: number) => {
    setDrawerTab(id);
    if (id === "work" && typeof chipIndex === "number") {
      setSelectedProjectIndex(chipIndex);
    } else if (id !== "work") {
      setSelectedProjectIndex(null);
    }
    setDrawerOpen(true);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const wordWrap = wordWrapRef.current;
    const wordSpan = wordSpanRef.current;
    const canvas = canvasRef.current;
    const card = cardRef.current;
    const pill = pillRef.current;
    if (!stage || !wordWrap || !wordSpan || !canvas || !card || !pill) return;

    let active = true;
    let ctrl: DepotController | null = null;

    createDepotScene({
      stage,
      wordWrap,
      wordSpan,
      canvas,
      card,
      pill,
      initialLocale: "vi",
      onInspect: (id, chipIndex) => {
        openDrawer(id, chipIndex);
      },
      onActiveChange: (id) => {
        setActiveContainer(id);
      },
      onWebGLError: () => {
        setWebglFallback(true);
      },
      isModalOpen: () => drawerOpenRef.current,
    })
      .then((c) => {
        if (!active) {
          c.destroy();
          return;
        }
        ctrl = c;
        controllerRef.current = c;
      })
      .catch(() => {
        if (active) {
          setWebglFallback(true);
          document.documentElement.classList.add("ready");
        }
      });

    return () => {
      active = false;
      ctrl?.destroy();
      controllerRef.current = null;
    };
  }, [openDrawer]);

  useEffect(() => {
    document.documentElement.lang = locale;
    controllerRef.current?.setLocale(locale);
  }, [locale]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      const num = Number(e.key);
      if (num >= 1 && num <= MENU_ORDER.length && !drawerOpenRef.current) {
        const id = MENU_ORDER[num - 1];
        controllerRef.current?.pick(id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const pick = (id: ContainerId) => {
    if (webglFallback) {
      setActiveContainer((prev) => (prev === id ? null : id));
      return;
    }
    controllerRef.current?.pick(id);
  };

  const resetYard = () => {
    setDrawerOpen(false);
    if (webglFallback) {
      setActiveContainer(null);
      return;
    }
    controllerRef.current?.close();
  };

  const toggleLocale = () => {
    setLocale((prev) => (prev === "vi" ? "en" : "vi"));
  };

  return (
    <main className="stage" ref={stageRef}>
      {/* 1. Giant cream word */}
      <div className="word rv" ref={wordWrapRef} aria-hidden="true">
        <span id="word" ref={wordSpanRef}>
          PROJECTS
        </span>
      </div>

      {/* 2. Transparent WebGL canvas */}
      <canvas id="gl" ref={canvasRef} aria-label="Interactive 3D container depot" />

      {/* 2b. CSS 3D Container Yard fallback when WebGL is disabled */}
      {webglFallback && (
        <CssDepotFallback
          activeId={activeContainer}
          locale={locale}
          onPick={pick}
          onInspect={openDrawer}
        />
      )}

      {/* 3. Content card projected inside the open container */}
      <section className="card" ref={cardRef} aria-live="polite" />

      {/* 4. Top navigation */}
      <header className="nav">
        <button type="button" className="logo rv" onClick={resetYard}>
          {PROFILE.brand}
        </button>

        <nav className="links-wrap" aria-label="Primary">
          <div className="links rv">
            <button
              type="button"
              className={activeContainer === "about" ? "is-active" : ""}
              onClick={() => pick("about")}
            >
              {UI_COPY.nav.about[locale]}
            </button>
            <button
              type="button"
              className={activeContainer === "do" ? "is-active" : ""}
              onClick={() => pick("do")}
            >
              {UI_COPY.nav.do[locale]}
            </button>
            <button
              type="button"
              className={activeContainer === "work" ? "is-active" : ""}
              onClick={() => pick("work")}
            >
              {UI_COPY.nav.work[locale]}
            </button>
            <button
              type="button"
              className={activeContainer === "process" ? "is-active" : ""}
              onClick={() => pick("process")}
            >
              {UI_COPY.nav.process[locale]}
            </button>
            <button
              type="button"
              className={activeContainer === "kit" ? "is-active" : ""}
              onClick={() => pick("kit")}
            >
              {UI_COPY.nav.stack[locale]}
            </button>
            <button
              type="button"
              className={activeContainer === "archive" ? "is-active" : ""}
              onClick={() => pick("archive")}
            >
              {UI_COPY.nav.archive[locale]}
            </button>
            <button
              type="button"
              className={activeContainer === "hello" ? "is-active" : ""}
              onClick={() => pick("hello")}
            >
              {UI_COPY.nav.contact[locale]}
            </button>
          </div>
        </nav>

        <div className="nav-right rv">
          <button
            type="button"
            className="lang-toggle"
            onClick={toggleLocale}
            aria-label="Switch language"
          >
            <span className={locale === "vi" ? "is-on" : ""}>VI</span>
            <span className="lang-sep">/</span>
            <span className={locale === "en" ? "is-on" : ""}>EN</span>
          </button>

          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => openDrawer(activeContainer ?? "work")}
          >
            {UI_COPY.nav.manifest[locale]}
          </button>

          <button
            type="button"
            className="talk"
            onClick={() => openDrawer("hello")}
          >
            {UI_COPY.nav.talk[locale]}
          </button>
        </div>
      </header>

      {/* 5. Top-right pill */}
      <div
        className={`pill rv ${webglFallback && activeContainer ? "is-hidden" : ""}`}
        ref={pillRef}
      >
        {PROFILE.pill[locale]}
      </div>

      {/* 6. Bottom-left eyebrow */}
      <div className="eyebrow rv">{PROFILE.eyebrow[locale]}</div>

      {/* 7. Visually hidden accessible menu */}
      <nav id="menu" className="sr-only" aria-label="Containers">
        {MENU_ORDER.map((id) => {
          const item = CONTAINERS.find((c) => c.id === id)!;
          return (
            <button key={id} type="button" onClick={() => pick(id)}>
              {item.menuLabel}
            </button>
          );
        })}
      </nav>

      {/* 8. Full Portfolio Manifest & Case Study Drawer */}
      <PortfolioDrawer
        open={drawerOpen}
        activeTab={drawerTab}
        selectedProjectIndex={selectedProjectIndex}
        locale={locale}
        onClose={() => setDrawerOpen(false)}
        onSelectTab={(tab) => setDrawerTab(tab)}
        onHoistContainer={(tab) => pick(tab)}
        onSelectProjectIndex={(idx) => setSelectedProjectIndex(idx)}
      />
    </main>
  );
}
