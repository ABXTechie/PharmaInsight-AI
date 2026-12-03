// Hero visualization shell. Decides between the WebGL scene and the SVG
// fallback, owns the accessible node buttons (keyboard, touch and mouse all
// go through real <button>s pinned over the 3D nodes), and the info panel.
import { Component, Suspense, lazy, useEffect, useRef, useState } from "react";
import StaticEngine from "./StaticEngine";
import { INTEL_NODES, hasWebGL, projectPoint } from "./engineData";
import { useInView, useMediaQuery, usePrefersReducedMotion } from "../hooks";
import Icon from "../../ui/Icon";

const IntelligenceScene = lazy(() => import("./IntelligenceScene"));

class SceneBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error) {
    this.props.onError?.(error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function initialMode() {
  if (typeof window === "undefined") return "static";
  // ?webgl=0 forces the fallback (handy for testing it).
  if (new URLSearchParams(window.location.search).get("webgl") === "0") return "static";
  return hasWebGL() ? "webgl" : "static";
}

const RESTING = INTEL_NODES.map((n) => projectPoint(n.position));

const HeroVisual = ({ onNavigate }) => {
  const container = useRef(null);
  const labelRefs = useRef([]);
  const pointerRef = useRef({ x: 0, y: 0 });

  const [mode, setMode] = useState(initialMode);
  const [sceneReady, setSceneReady] = useState(false);
  const [hoverId, setHoverId] = useState(null);
  const [pinnedId, setPinnedId] = useState(null);

  const reducedMotion = usePrefersReducedMotion();
  const compact = useMediaQuery("(max-width: 767px)");
  const visible = useInView(container, { once: false, threshold: 0, rootMargin: "0px" });

  const activeId = hoverId ?? pinnedId;
  const active = INTEL_NODES.find((n) => n.id === activeId) || null;
  const quality =
    compact || (typeof navigator !== "undefined" && navigator.hardwareConcurrency <= 4) ? "low" : "high";

  // Pointer parallax, relative to the hero (not just the canvas).
  useEffect(() => {
    if (mode !== "webgl") return undefined;
    const el = container.current?.closest("section") || container.current;
    if (!el) return undefined;
    const onMove = (event) => {
      if (event.pointerType === "touch") return;
      const rect = el.getBoundingClientRect();
      pointerRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointerRef.current.y = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    };
    const onLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [mode]);

  // Pause rendering while the tab is hidden.
  const [pageVisible, setPageVisible] = useState(true);
  useEffect(() => {
    const onChange = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onChange);
    return () => document.removeEventListener("visibilitychange", onChange);
  }, []);

  const fallBack = () => {
    setMode("static");
    setSceneReady(false);
  };

  const togglePin = (id) => setPinnedId((current) => (current === id ? null : id));

  return (
    <div className="relative mx-auto w-full max-w-[min(640px,100%)]">
      <div
        ref={container}
        role="group"
        aria-label="Interactive map of the PharmaInsight intelligence engine. Choose a node to learn what it does."
        className="engine relative aspect-square w-full"
      >
        {/* Static layer: always present until the WebGL scene is ready. */}
        <div
          className={`absolute inset-0 transition-opacity duration-700 ${
            mode === "webgl" && sceneReady ? "opacity-0" : "opacity-100"
          }`}
        >
          <StaticEngine activeId={activeId} className="h-full w-full" />
        </div>

        {mode === "webgl" && (
          <div
            className={`absolute inset-0 transition-opacity duration-1000 ${sceneReady ? "opacity-100" : "opacity-0"}`}
          >
            <SceneBoundary onError={fallBack}>
              <Suspense fallback={null}>
                <IntelligenceScene
                  activeId={activeId}
                  labelRefs={labelRefs}
                  pointerRef={pointerRef}
                  quality={quality}
                  reducedMotion={reducedMotion}
                  running={visible && pageVisible}
                  onReady={() => setSceneReady(true)}
                  onContextLost={fallBack}
                />
              </Suspense>
            </SceneBoundary>
          </div>
        )}

        {/* Accessible node layer */}
        <ul className="pointer-events-none absolute inset-0">
          {INTEL_NODES.map((node, i) => {
            const [x, y] = RESTING[i];
            const isActive = activeId === node.id;
            const labelLeft = node.position[0] < 0;
            return (
              <li
                key={`${node.id}-${mode}`}
                ref={(el) => (labelRefs.current[i] = el)}
                className="absolute"
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                <button
                  type="button"
                  className={`engine-node pointer-events-auto ${isActive ? "is-active" : ""} ${
                    labelLeft ? "label-left" : ""
                  }`}
                  style={{ "--node": node.color }}
                  aria-pressed={pinnedId === node.id}
                  aria-controls="engine-panel"
                  aria-label={node.label}
                  onPointerEnter={(e) => e.pointerType !== "touch" && setHoverId(node.id)}
                  onPointerLeave={() => setHoverId(null)}
                  onFocus={() => setHoverId(node.id)}
                  onBlur={() => setHoverId(null)}
                  onClick={() => togglePin(node.id)}
                >
                  <span className="engine-node-hit" aria-hidden="true" />
                  <span className="engine-node-label" aria-hidden="true">
                    <span className="engine-node-index">0{i + 1}</span>
                    {node.label}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Info panel */}
      <div
        id="engine-panel"
        aria-live="polite"
        className="engine-panel relative mx-auto -mt-4 min-h-[118px] max-w-md rounded-2xl border border-white/10 bg-night-900/70 p-4 backdrop-blur-md sm:-mt-8 sm:p-5"
      >
        {active ? (
          <div key={active.id} className="animate-fade-in">
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em]" style={{ color: active.color }}>
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: active.color }} />
              {active.label}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{active.description}</p>
            <a
              href={active.href}
              onClick={(event) => onNavigate?.(event, active.href)}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-white underline-offset-4 hover:underline"
            >
              {active.cta}
              <Icon name="arrowRight" className="h-4 w-4" />
            </a>
          </div>
        ) : (
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-signal-400">
              The intelligence engine
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Sales, customers and products flow into one analytical core, and AI explains what changed.{" "}
              <span className="text-slate-300">
                {compact ? "Tap" : "Hover, tap or tab to"} a node to explore it.
              </span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HeroVisual;
