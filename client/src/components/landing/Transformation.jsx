import { useRef } from "react";
import Icon from "../ui/Icon";
import Reveal from "./Reveal";
import { useInView } from "./hooks";

// Illustrative rows — sample data in the shape of a real Sale record.
const RAW_ROWS = [
  ["06 Nov", "City Care Pharmacy", "Telmisartan 40mg", "20", "1,480"],
  ["06 Nov", "Shree Balaji Medicals", "Cough Syrup 100ml", "12", "1,140"],
  ["05 Nov", "Lifeline Chemists", "Metformin 500mg", "40", "1,520"],
  ["04 Nov", "City Care Pharmacy", "Pantoprazole 40mg", "15", "1,380"],
  ["03 Nov", "Sai Krupa Medicals", "Vitamin D3 60K", "30", "2,850"],
  ["01 Nov", "City Care Pharmacy", "Metformin 500mg", "32", "1,216"],
  ["31 Oct", "Om Sai Pharma", "Paracetamol 650mg", "50", "1,050"],
];

// What the backend actually computes from those rows.
const ANALYSIS = [
  { code: "$group", text: "Revenue, orders and units by month, customer and product" },
  { code: "rhythm", text: "Each customer's usual gap between order days" },
  { code: "30d vs 30d", text: "Product demand now compared with the 30 days before" },
  { code: "basket", text: "Products a customer used to buy but stopped" },
];

const INSIGHTS = [
  {
    tone: "risk",
    tag: "Needs action",
    title: "City Care Pharmacy is overdue for an order",
    text: "Usually orders every 5 days — last order was 8 days ago.",
  },
  {
    tone: "watch",
    tag: "Watch",
    title: "City Care Pharmacy stopped buying Atorvastatin 10mg",
    text: "Bought it 60 times before, but not in their last 8 orders.",
  },
  {
    tone: "up",
    tag: "Opportunity",
    title: "Cough Syrup 100ml is doing well",
    text: "Up 286% in the last 30 days — 4 active customers have never ordered it.",
  },
];

const toneStyles = {
  risk: { dot: "bg-red-500", tag: "text-red-600", icon: "alert", iconBox: "bg-red-50 text-red-600" },
  watch: { dot: "bg-amber-500", tag: "text-amber-700", icon: "alert", iconBox: "bg-amber-50 text-amber-700" },
  up: { dot: "bg-blue-500", tag: "text-blue-700", icon: "trend", iconBox: "bg-blue-50 text-blue-700" },
};

const Connector = ({ active }) => (
  <div className="flex items-center justify-center py-2 xl:px-1 xl:py-0" aria-hidden="true">
    <div className="relative h-10 w-px overflow-hidden bg-paper-300 xl:h-px xl:w-10">
      {active && <div className="flow-y absolute inset-0 xl:hidden" style={{ "--flow": "#2f6df6" }} />}
      {active && <div className="flow-x absolute inset-0 hidden xl:block" style={{ "--flow": "#2f6df6" }} />}
    </div>
  </div>
);

const StageLabel = ({ index, title }) => (
  <div className="flex items-center justify-between border-b border-paper-200 px-5 py-3.5">
    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-500">
      <span className="text-pharma-500">{index}</span> · {title}
    </p>
  </div>
);

const Transformation = () => {
  const pipeline = useRef(null);
  const active = useInView(pipeline, { threshold: 0.2 });

  return (
    <section id="platform" aria-labelledby="platform-title" className="on-light relative bg-paper-50 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <Reveal>
            <p className="kicker text-pharma-600">The problem</p>
            <h2
              id="platform-title"
              className="mt-5 text-4xl font-semibold leading-[1.02] tracking-[-0.03em] text-night-900 sm:text-5xl lg:text-6xl"
            >
              Your Sales Data Holds <span className="serif-accent text-pharma-600">More Than Just Numbers.</span>
            </h2>
          </Reveal>
          <Reveal delay={120}>
            <p className="text-base leading-relaxed text-slate-600 sm:text-lg">
              Pharmaceutical distributors record thousands of sales, but a spreadsheet won't tell you which
              pharmacy quietly stopped ordering, which product is suddenly in demand, or who to call this week.
              PharmaInsight AI reads every sale and turns that history into signals you can act on.
            </p>
          </Reveal>
        </div>

        <div
          ref={pipeline}
          className="mx-auto mt-16 grid max-w-2xl items-stretch xl:max-w-none xl:grid-cols-[1.1fr_auto_0.9fr_auto_1.05fr]"
        >
          {/* Stage 1 — raw data */}
          <Reveal className="overflow-hidden rounded-2xl border border-paper-200 bg-white shadow-[0_1px_0_rgb(7_16_34/0.03)]">
            <StageLabel index="01" title="Raw sales records" />
            <div className="overflow-x-auto">
              <table className="w-full font-mono text-[11px] sm:text-[11.5px] text-slate-500">
                <caption className="sr-only">Illustrative sample of raw sales records</caption>
                <thead>
                  <tr className="text-left text-[10px] uppercase tracking-[0.1em] text-slate-400">
                    <th scope="col" className="pl-5 pr-3 py-2.5 font-medium">Date</th>
                    <th scope="col" className="py-2.5 pr-3 font-medium">Customer</th>
                    <th scope="col" className="py-2.5 font-medium">Product</th>
                    <th scope="col" className="hidden py-2.5 text-right font-medium sm:table-cell xl:hidden">Qty</th>
                    <th scope="col" className="pl-2 pr-5 py-2.5 text-right font-medium">₹</th>
                  </tr>
                </thead>
                <tbody>
                  {RAW_ROWS.map((row, i) => (
                    <tr key={i} className="border-t border-paper-100">
                      {row.map((cell, j) => (
                        <td
                          key={j}
                          className={`whitespace-nowrap py-2 ${j === 0 ? "pl-5 pr-3" : ""} ${j === 4 ? "pl-2 pr-5 text-right" : ""} ${
                            j === 3 ? "hidden text-right sm:table-cell xl:hidden" : ""
                          } ${j === 1 ? "pr-3 text-slate-700" : ""}`}
                        >
                          {j === 1 || j === 2 ? (
                            <span className={`block truncate ${j === 1 ? "max-w-[6.25rem] sm:max-w-[10rem] xl:max-w-[8.5rem]" : "max-w-[5.75rem] sm:max-w-[10rem] xl:max-w-[7.5rem]"}`}>
                              {cell}
                            </span>
                          ) : (
                            cell
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="border-t border-paper-100 px-5 py-3 text-xs text-slate-400">
              Rows, not answers. Illustrative sample.
            </p>
          </Reveal>

          <Connector active={active} />

          {/* Stage 2 — analysis */}
          <Reveal delay={150} className="relative overflow-hidden rounded-2xl bg-night-900 text-white">
            <div className="grid-lines pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
            <div className="relative flex items-center border-b border-white/[0.08] px-5 py-3.5">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400">
                <span className="text-signal-400">02</span> · Intelligent analysis
              </p>
            </div>
            <ol className="relative space-y-4 p-5">
              {ANALYSIS.map((step, i) => (
                <li key={step.code}>
                  <div className="flex items-baseline gap-3">
                    <code className="shrink-0 rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[11px] text-signal-300">
                      {step.code}
                    </code>
                    <span className="text-sm leading-snug text-slate-300">{step.text}</span>
                  </div>
                  <div className="mt-2.5 h-[3px] overflow-hidden rounded-full bg-white/[0.06]" aria-hidden="true">
                    <div
                      className="h-full rounded-full bg-linear-to-r from-pharma-500 to-signal-400 transition-[width] duration-[1200ms] ease-out"
                      style={{ width: active ? "100%" : "0%", transitionDelay: `${300 + i * 220}ms` }}
                    />
                  </div>
                </li>
              ))}
            </ol>
            <p className="relative border-t border-white/[0.08] px-5 py-3 text-xs text-slate-400">
              Deterministic rules on the server — no guessing.
            </p>
          </Reveal>

          <Connector active={active} />

          {/* Stage 3 — insight */}
          <Reveal delay={300} className="overflow-hidden rounded-2xl border border-paper-200 bg-white">
            <StageLabel index="03" title="Actionable insight" />
            <ul className="divide-y divide-paper-100">
              {INSIGHTS.map((insight) => {
                const s = toneStyles[insight.tone];
                return (
                  <li key={insight.title} className="flex gap-3 px-5 py-4">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${s.iconBox}`}>
                      <Icon name={s.icon} className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-medium leading-snug text-night-900">{insight.title}</p>
                      <p className="mt-0.5 text-[13px] leading-snug text-slate-500">{insight.text}</p>
                      <p className={`mt-1.5 font-mono text-[10px] uppercase tracking-[0.12em] ${s.tag}`}>{insight.tag}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="border-t border-paper-100 px-5 py-3 text-xs text-slate-400">
              Alert wording as it appears in the app.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default Transformation;
