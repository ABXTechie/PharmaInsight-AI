import { useRef } from "react";
import Icon from "../ui/Icon";
import Reveal from "./Reveal";
import { useInView } from "./hooks";

const STEPS = [
  {
    n: "01",
    title: "Connect",
    icon: "package",
    text: "Organize pharmaceutical sales, customer and product information in one place.",
    detail: "Customers · Products · Sales records",
  },
  {
    n: "02",
    title: "Analyze",
    icon: "activity",
    text: "Sales records are processed with analytics and deterministic business rules to find meaningful patterns.",
    detail: "Aggregation pipelines · Pattern engine",
  },
  {
    n: "03",
    title: "Understand",
    icon: "sparkles",
    text: "AI-powered assistance helps you explore what the numbers mean and discover insights.",
    detail: "Gemini assistant · Weekly brief",
  },
  {
    n: "04",
    title: "Act",
    icon: "report",
    text: "Use reports and alerts to make better-informed decisions about who to call and what to stock.",
    detail: "Pattern alerts · PDF reports",
  },
];

const HowItWorks = () => {
  const rail = useRef(null);
  const inView = useInView(rail, { threshold: 0.3 });

  return (
    <section id="how-it-works" aria-labelledby="how-title" className="on-light relative overflow-hidden bg-paper-100 py-24 sm:py-32">
      <div className="grid-lines-light pointer-events-none absolute inset-0 opacity-70 [mask-image:linear-gradient(180deg,transparent,black_20%,black_80%,transparent)]" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal className="max-w-3xl">
          <p className="kicker text-pharma-600">How PharmaInsight AI works</p>
          <h2 id="how-title" className="mt-5 text-4xl font-semibold leading-[1.02] tracking-[-0.03em] text-night-900 sm:text-5xl lg:text-6xl">
            From records to decisions, <span className="serif-accent text-pharma-600">in four steps.</span>
          </h2>
        </Reveal>

        <ol ref={rail} className="relative mt-16 grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {/* Progress rail (desktop) */}
          <div className="absolute left-0 right-0 top-[27px] hidden h-px bg-paper-300 lg:block" aria-hidden="true">
            <div
              className="h-full bg-linear-to-r from-pharma-500 via-signal-500 to-iris-500 transition-[width] duration-[2200ms] ease-out"
              style={{ width: inView ? "100%" : "0%" }}
            />
          </div>

          {STEPS.map((step, i) => (
            <Reveal as="li" key={step.n} delay={i * 160} className="relative">
              <div
                className={`relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border bg-white transition-colors duration-700 ${
                  inView ? "border-pharma-500/40 text-pharma-600" : "border-paper-300 text-slate-400"
                }`}
                style={{ transitionDelay: `${i * 450}ms` }}
              >
                <Icon name={step.icon} className="h-6 w-6" />
              </div>
              <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500">Step {step.n}</p>
              <h3 className="mt-2 text-2xl font-semibold tracking-tight text-night-900">{step.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-slate-600">{step.text}</p>
              <p className="mt-4 inline-block rounded-md border border-paper-300 bg-white/70 px-2.5 py-1 font-mono text-[11px] text-slate-500">
                {step.detail}
              </p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default HowItWorks;
