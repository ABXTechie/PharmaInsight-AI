import { useRef } from "react";
import Icon from "../ui/Icon";
import Reveal from "./Reveal";
import { useInView } from "./hooks";
import { scrollToSection } from "./scroll";

/* -------------------------------------------- 1. Sales intelligence */

// Illustrative 12-month revenue shape (₹ thousands).
const REVENUE = [42, 51, 47, 58, 55, 63, 61, 72, 68, 79, 74, 86];
const MONTHS = ["Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];

function SalesChart() {
  const ref = useRef(null);
  const inView = useInView(ref, { threshold: 0.3 });
  const W = 520, H = 210, P = 8;
  const max = 95, min = 30;
  const pts = REVENUE.map((v, i) => [P + (i / (REVENUE.length - 1)) * (W - P * 2), H - 26 - ((v - min) / (max - min)) * (H - 50)]);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${line} L${W - P} ${H - 26} L${P} ${H - 26} Z`;

  return (
    <figure ref={ref} className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Illustrative 12-month revenue trend rising from December to November">
        <defs>
          <linearGradient id="cap-area" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#2f6df6" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#2f6df6" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="cap-line" x1="0" x2="1">
            <stop offset="0%" stopColor="#2f6df6" />
            <stop offset="100%" stopColor="#12c6d6" />
          </linearGradient>
        </defs>
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={P} x2={W - P} y1={24 + i * 46} y2={24 + i * 46} stroke="#ebe7de" strokeDasharray="2 4" />
        ))}
        <path d={area} fill="url(#cap-area)" className={`transition-opacity duration-1000 ${inView ? "opacity-100" : "opacity-0"}`} />
        <path
          d={line}
          fill="none"
          stroke="url(#cap-line)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength="1"
          strokeDasharray="1"
          strokeDashoffset={inView ? 0 : 1}
          style={{ transition: "stroke-dashoffset 1.6s cubic-bezier(0.3,0.7,0.2,1)" }}
        />
        {pts.map(([x, y], i) => (
          <g key={i}>
            {i === pts.length - 1 && <circle cx={x} cy={y} r="9" fill="#12c6d6" opacity="0.18" />}
            <circle cx={x} cy={y} r={i === pts.length - 1 ? 4 : 2.5} fill="#fff" stroke="#2f6df6" strokeWidth="1.5" />
            <text x={x} y={H - 6} textAnchor="middle" className="fill-slate-400 font-mono" fontSize="10">
              {MONTHS[i]}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="sr-only">Illustrative data</figcaption>
    </figure>
  );
}

/* ------------------------------------------ 2. Customer behaviour */

// Order days for one illustrative customer: every ~5 days, then a gap.
const ORDER_DAYS = [0, 5, 10, 14, 19, 24, 29, 34];
const TODAY = 42;
const EXPECTED = 39;

function RhythmStrip() {
  const span = 44;
  const pct = (d) => `${(d / span) * 100}%`;
  return (
    <div className="mt-8" role="img" aria-label="Illustrative ordering timeline: orders every five days, then no order for eight days, three days past the expected date.">
      <div className="relative h-14">
        <div className="absolute inset-x-0 top-1/2 h-px bg-white/10" />
        {ORDER_DAYS.map((d) => (
          <span key={d} className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-signal-400 shadow-[0_0_12px_rgb(63_227_238/0.6)]" style={{ left: pct(d) }} />
        ))}
        <span className="absolute top-1/2 h-px -translate-y-1/2 border-t border-dashed border-red-300/70" style={{ left: pct(34), width: pct(TODAY - 34) }} />
        <span className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-amber-300/80" style={{ left: pct(EXPECTED) }} />
        <span className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-400 text-red-400 pulse-ring" style={{ left: pct(TODAY) }} />
        <span className="absolute -top-1 -translate-x-1/2 font-mono text-[10px] text-amber-200/90" style={{ left: pct(EXPECTED) }}>expected</span>
        <span className="absolute bottom-0 -translate-x-full font-mono text-[10px] text-red-300" style={{ left: pct(TODAY + 1.5) }}>today</span>
      </div>
      <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-slate-400">
        <span>Every 5 days</span>
        <span className="text-red-300">Overdue by 3 days</span>
      </div>
    </div>
  );
}

const STATUSES = [
  ["At risk", "bg-red-400"],
  ["Slipping", "bg-amber-400"],
  ["Lost", "bg-slate-400"],
  ["Growing", "bg-blue-400"],
  ["Steady", "bg-slate-500"],
  ["New", "bg-mint-400"],
];

/* ------------------------------------------------------- 4. Reports */

const REPORT_TYPES = ["Sales", "Customer", "Product", "Monthly"];

function ReportStack() {
  return (
    <div className="relative mx-auto h-56 w-full max-w-[300px]" aria-hidden="true">
      {[2, 1].map((i) => (
        <div
          key={i}
          className="absolute inset-x-6 top-0 h-48 rounded-lg border border-paper-200 bg-white"
          style={{ transform: `translate(${i * 14}px, ${i * 10}px) rotate(${i * 3}deg)`, opacity: 1 - i * 0.25 }}
        />
      ))}
      <div className="absolute inset-x-6 top-0 h-48 rounded-lg border border-paper-200 bg-white p-4 shadow-[0_20px_40px_-20px_rgb(7_16_34/0.35)] transition-transform duration-500 group-hover:-translate-y-2 group-hover:-rotate-1">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold tracking-tight text-night-900">Sales Report</span>
          <span className="rounded bg-red-50 px-1.5 py-0.5 font-mono text-[8px] font-semibold text-red-600">PDF</span>
        </div>
        <div className="mt-1 h-1 w-16 rounded bg-paper-200" />
        <div className="mt-4 grid grid-cols-3 gap-1.5">
          {[0, 1, 2].map((k) => (
            <div key={k} className="rounded border border-paper-200 p-1.5">
              <div className="h-1 w-6 rounded bg-paper-300" />
              <div className="mt-1.5 h-2 w-9 rounded bg-night-800/80" />
            </div>
          ))}
        </div>
        <div className="mt-3 space-y-1.5">
          {[90, 74, 82, 60, 70].map((w, k) => (
            <div key={k} className="flex items-center gap-2">
              <div className="h-1 rounded bg-paper-200" style={{ width: `${w}%` }} />
            </div>
          ))}
        </div>
        <div className="mt-3 flex h-8 items-end gap-1">
          {[40, 55, 48, 66, 60, 78, 72, 90].map((h, k) => (
            <div key={k} className="flex-1 rounded-sm bg-pharma-500/70" style={{ height: `${h}%` }} />
          ))}
        </div>
      </div>
      <p className="absolute bottom-0 left-1/2 -translate-x-1/2 font-mono text-[11px] text-slate-500">sales-report.pdf</p>
    </div>
  );
}

/* ----------------------------------------------------------- section */

const Bullet = ({ children, dark }) => (
  <li className="flex gap-2.5">
    <Icon name="chevronRight" className={`mt-0.5 h-4 w-4 shrink-0 ${dark ? "text-signal-400" : "text-pharma-500"}`} />
    <span>{children}</span>
  </li>
);

const Capabilities = () => (
  <section id="capabilities" aria-labelledby="capabilities-title" className="on-light relative bg-white py-24 sm:py-32">
    <div className="mx-auto max-w-7xl px-5 sm:px-8">
      <Reveal className="max-w-3xl">
        <p className="kicker text-pharma-600">Platform capabilities</p>
        <h2 id="capabilities-title" className="mt-5 text-4xl font-semibold leading-[1.02] tracking-[-0.03em] text-night-900 sm:text-5xl lg:text-6xl">
          Everything You Need to <span className="serif-accent text-pharma-600">Understand Your Business.</span>
        </h2>
      </Reveal>

      <div className="mt-14 grid gap-5 lg:grid-cols-6">
        {/* 1 — Sales intelligence */}
        <Reveal as="article" aria-labelledby="cap-sales" className="grid gap-8 rounded-3xl border border-paper-200 bg-paper-50 p-6 sm:p-8 lg:col-span-4 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-pharma-600">01 — Sales intelligence</p>
            <h3 id="cap-sales" className="mt-3 text-2xl font-semibold tracking-tight text-night-900">
              Sales records, turned into visual insight.
            </h3>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              Record sales against your customers and products, and the dashboard aggregates them with MongoDB
              pipelines into the numbers that matter.
            </p>
            <ul className="mt-5 space-y-2 text-sm text-slate-600">
              <Bullet>Revenue today, this month and average order value</Bullet>
              <Bullet>12-month revenue trend</Bullet>
              <Bullet>Top customers and top-selling products</Bullet>
            </ul>
          </div>
          <div className="rounded-2xl border border-paper-200 bg-white p-4 sm:p-5">
            <div className="mb-2 flex items-baseline justify-between">
              <p className="text-xs font-medium text-slate-500">Monthly revenue</p>
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-slate-400">Illustrative</p>
            </div>
            <SalesChart />
          </div>
        </Reveal>

        {/* 2 — Customer behaviour */}
        <Reveal as="article" delay={100} aria-labelledby="cap-customers" className="relative overflow-hidden rounded-3xl bg-night-900 p-6 text-white sm:p-8 lg:col-span-2">
          <div className="pointer-events-none absolute -right-20 -top-20 h-60 w-60 rounded-full bg-signal-500/20 blur-3xl" aria-hidden="true" />
          <p className="relative font-mono text-[11px] uppercase tracking-[0.14em] text-signal-400">02 — Customer behavior</p>
          <h3 id="cap-customers" className="relative mt-3 text-2xl font-semibold tracking-tight">
            Know who's drifting before they're gone.
          </h3>
          <p className="relative mt-3 text-[15px] leading-relaxed text-slate-300">
            The pattern engine learns each customer's ordering rhythm and raises automatic alerts when it changes.
          </p>
          <RhythmStrip />
          <ul className="relative mt-6 flex flex-wrap gap-1.5" aria-label="Customer pattern statuses">
            {STATUSES.map(([label, dot]) => (
              <li key={label} className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-2.5 py-1 text-xs text-slate-300">
                <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
                {label}
              </li>
            ))}
          </ul>
        </Reveal>

        {/* 3 — AI assistant */}
        <Reveal as="article" delay={0} aria-labelledby="cap-ai" className="relative overflow-hidden rounded-3xl border border-iris-300/40 bg-linear-to-br from-[#f3f0ff] via-white to-white p-6 sm:p-8 lg:col-span-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-iris-500">03 — AI business assistant</p>
          <h3 id="cap-ai" className="mt-3 text-2xl font-semibold tracking-tight text-night-900">
            Ask in plain language.
          </h3>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
            A Gemini-powered assistant answers from your sales and buying-pattern signals, streaming its reply as
            it writes.
          </p>
          <ul className="mt-6 space-y-2" aria-label="Example questions from the app">
            {["How are my sales performing?", "Which customers should I call this week?", "Who stopped buying something they used to?"].map((q, i) => (
              <li
                key={q}
                className="w-fit max-w-full rounded-2xl rounded-bl-md border border-iris-300/50 bg-white px-3.5 py-2 text-sm text-slate-700 shadow-[0_6px_18px_-12px_rgb(122_103_240/0.6)]"
                style={{ marginLeft: `${i * 12}px` }}
              >
                {q}
              </li>
            ))}
          </ul>
          <a href="#assistant" onClick={(e) => scrollToSection(e, "#assistant")} className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-iris-500 hover:underline">
            See the assistant <Icon name="arrowRight" className="h-4 w-4" />
          </a>
        </Reveal>

        {/* 4 — Reporting */}
        <Reveal as="article" delay={100} aria-labelledby="cap-reports" className="group grid gap-8 rounded-3xl border border-paper-200 bg-paper-100 p-6 sm:p-8 lg:col-span-4 lg:grid-cols-[1fr_0.9fr] lg:items-center">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-pharma-600">04 — Intelligent reporting</p>
            <h3 id="cap-reports" className="mt-3 text-2xl font-semibold tracking-tight text-night-900">
              Structured reports, ready to share.
            </h3>
            <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
              Break performance down by sales, customer, product or month for any date range, then export the sales
              report as a PDF generated on the server.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2" aria-label="Report types">
              {REPORT_TYPES.map((r) => (
                <li key={r} className="rounded-full border border-paper-300 bg-white px-3 py-1 text-xs font-medium text-slate-700">
                  {r} report
                </li>
              ))}
            </ul>
            <ul className="mt-5 space-y-2 text-sm text-slate-600">
              <Bullet>Date-range filters on every report</Bullet>
              <Bullet>One-click PDF export of the sales report</Bullet>
            </ul>
          </div>
          <ReportStack />
        </Reveal>
      </div>
    </div>
  </section>
);

export default Capabilities;
