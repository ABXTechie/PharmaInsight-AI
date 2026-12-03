import { useEffect, useRef, useState } from "react";
import Reveal from "./Reveal";
import { usePrefersReducedMotion } from "./hooks";
import dashboardImg from "../../assets/showcase/dashboard.jpg";
import patternImg from "../../assets/showcase/customer-pattern.jpg";
import productImg from "../../assets/showcase/product-insights.jpg";
import aiImg from "../../assets/showcase/ai-assistant.jpg";

// Real screens from the running application, captured with seeded demo
// data (no real customer records).
const SCREENS = [
  {
    id: "dashboard",
    tab: "Dashboard",
    path: "/dashboard",
    img: dashboardImg,
    alt: "PharmaInsight dashboard showing revenue KPI cards, an AI-written weekly brief and a needs-attention list of buying-pattern alerts.",
    title: "Your business at a glance",
    points: [
      "Revenue, order and catalogue KPIs from MongoDB aggregations",
      "An AI-written weekly brief: who to call and what to pitch",
      "Customers and products whose buying pattern has changed",
    ],
  },
  {
    id: "patterns",
    tab: "Buying patterns",
    path: "/customers/:id",
    img: patternImg,
    alt: "Customer detail page showing an at-risk status, overdue-order and stopped-buying alerts, ordering rhythm metrics and AI talking points.",
    title: "Every customer's rhythm, explained",
    points: [
      "Usual ordering gap, last order and next expected order",
      "Spending trend and products they stopped buying",
      "AI talking points for the next call or visit",
    ],
  },
  {
    id: "products",
    tab: "Product insights",
    path: "/products/:id",
    img: productImg,
    alt: "Product detail page showing revenue, units sold, last-30-days demand, customer reach and a rising-demand opportunity alert.",
    title: "Which products are moving",
    points: [
      "Units in the last 30 days against the 30 days before",
      "Customer reach and who buys the most",
      "Active customers who have never ordered it",
    ],
  },
  {
    id: "assistant",
    tab: "AI assistant",
    path: "/ai",
    img: aiImg,
    alt: "AI assistant conversation listing at-risk customers with their ordering gaps, and answering a follow-up question using the earlier context.",
    title: "Conversations grounded in your data",
    points: [
      "Answers built from your sales and buying-pattern signals",
      "Follow-up questions keep the conversation's context",
      "Responses stream in as Gemini writes them",
    ],
  },
];

const Showcase = () => {
  const [index, setIndex] = useState(0);
  const tabs = useRef([]);
  const stage = useRef(null);
  const frame = useRef(null);
  const reduced = usePrefersReducedMotion();
  const screen = SCREENS[index];

  // Tilt the browser frame back as it enters, flattening by mid-viewport.
  useEffect(() => {
    const el = frame.current;
    if (!el) return undefined;
    if (reduced) {
      el.style.setProperty("--tilt", "0deg");
      el.style.setProperty("--zoom", "1");
      return undefined;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = stage.current.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.75)));
      el.style.setProperty("--tilt", `${(1 - p) * 18}deg`);
      el.style.setProperty("--zoom", `${0.92 + p * 0.08}`);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  const onKeyDown = (event) => {
    const delta = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    let next = null;
    if (delta) next = (index + delta + SCREENS.length) % SCREENS.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = SCREENS.length - 1;
    if (next === null) return;
    event.preventDefault();
    setIndex(next);
    tabs.current[next]?.focus();
  };

  return (
    <section id="showcase" aria-labelledby="showcase-title" className="relative overflow-hidden bg-night-950 py-24 text-white sm:py-32">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(50%_60%_at_50%_0%,rgb(47_109_246/0.25),transparent)]" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="kicker justify-center text-signal-400">Product showcase</p>
          <h2 id="showcase-title" className="mt-5 text-4xl font-semibold leading-[1.02] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
            A Working Product, <span className="serif-accent text-signal-300">Built End to End.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
            These are real screens from the application, not concept art. Pick a view to see what each part of
            PharmaInsight AI does.
          </p>
        </Reveal>

        <div className="mt-12 flex justify-center">
          <div
            role="tablist"
            aria-label="Application screens"
            onKeyDown={onKeyDown}
            className="no-scrollbar flex max-w-full gap-1 overflow-x-auto rounded-full border border-white/10 bg-white/[0.03] p-1"
          >
            {SCREENS.map((s, i) => (
              <button
                key={s.id}
                ref={(el) => (tabs.current[i] = el)}
                role="tab"
                id={`tab-${s.id}`}
                aria-selected={i === index}
                aria-controls={`panel-${s.id}`}
                tabIndex={i === index ? 0 : -1}
                onClick={() => setIndex(i)}
                className={`min-h-10 shrink-0 rounded-full px-4 text-sm transition-colors ${
                  i === index ? "bg-white text-night-950" : "text-slate-300 hover:text-white"
                }`}
              >
                {s.tab}
              </button>
            ))}
          </div>
        </div>

        <div ref={stage} className="showcase-stage mt-10">
          <div
            role="tabpanel"
            id={`panel-${screen.id}`}
            aria-labelledby={`tab-${screen.id}`}
            className="grid items-center gap-8 lg:grid-cols-[1fr_300px] lg:gap-12"
          >
            <div ref={frame} className="showcase-frame relative">
              <div className="absolute -inset-6 -z-10 rounded-[28px] bg-pharma-500/20 blur-3xl" aria-hidden="true" />
              <div className="overflow-hidden rounded-2xl border border-white/10 bg-night-800 shadow-[0_40px_100px_-30px_rgb(0_0_0/0.8)]">
                <div className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-3">
                  <span className="flex gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  </span>
                  <span className="mx-auto truncate rounded-md bg-white/[0.05] px-3 py-1 font-mono text-[11px] text-slate-400">
                    pharmainsight / {screen.path}
                  </span>
                </div>
                <div className="relative aspect-[16/10] bg-slate-50">
                  {SCREENS.map((s, i) => (
                    <img
                      key={s.id}
                      src={s.img}
                      alt={i === index ? s.alt : ""}
                      aria-hidden={i !== index}
                      loading="lazy"
                      decoding="async"
                      width="1600"
                      height="1000"
                      className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-500 ${
                        i === index ? "opacity-100" : "opacity-0"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div key={screen.id} className="animate-fade-in">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-signal-400">
                0{index + 1} / 0{SCREENS.length}
              </p>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight">{screen.title}</h3>
              <ul className="mt-5 space-y-4">
                {screen.points.map((p, i) => (
                  <li key={p} className="flex gap-3 text-[15px] leading-snug text-slate-300">
                    <span className="mt-0.5 font-mono text-xs text-slate-500">{String.fromCharCode(97 + i)}.</span>
                    {p}
                  </li>
                ))}
              </ul>
              <p className="mt-8 border-t border-white/[0.08] pt-4 text-xs leading-relaxed text-slate-500">
                Captured from the running app with seeded demo data. Names and figures are sample records, not real
                customers.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Showcase;
