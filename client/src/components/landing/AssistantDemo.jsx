import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../ui/Icon";
import Reveal from "./Reveal";
import { useInView, usePrefersReducedMotion } from "./hooks";

// A scripted, clearly-labelled preview. It is not connected to any AI
// service or data — the real assistant lives behind sign-in at /ai.
const QUESTION = "Which customers have reduced their purchasing activity?";
const INTRO =
  "Based on the available purchasing records, three customers are ordering less often than their usual rhythm:";
const FINDINGS = [
  { name: "Gupta Medical Hall", status: "Lost", detail: "No order in 100 days — they used to order every 10 days.", bars: [9, 8, 9, 7, 6, 3, 0, 0] },
  { name: "Lifeline Chemists", status: "At risk", detail: "Usually orders every 7 days; last order was 27 days ago.", bars: [6, 7, 6, 7, 5, 4, 2, 1] },
  { name: "City Care Pharmacy", status: "At risk", detail: "Overdue by 3 days, and spending is down 46%.", bars: [8, 9, 9, 8, 7, 5, 4, 4] },
];
const OUTRO = "Want talking points for a call with City Care Pharmacy?";

const statusTone = {
  Lost: "border-slate-400/30 text-slate-300",
  "At risk": "border-red-400/40 text-red-300",
};

const INTRO_WORDS = INTRO.split(" ");
const WORD_MS = 55;

const AssistantDemo = ({ user }) => {
  const box = useRef(null);
  const inView = useInView(box, { threshold: 0.35 });
  const reduced = usePrefersReducedMotion();
  const [run, setRun] = useState(0);
  // 0 idle, 1 question, 2 thinking, 3 streaming, 4 findings, 5 done
  const [phase, setPhase] = useState(0);
  const [words, setWords] = useState(0);

  // The whole scripted exchange is one timeline of timers, restarted by Replay.
  useEffect(() => {
    if (!inView) return undefined;
    const timers = [];
    const at = (ms, fn) => timers.push(setTimeout(fn, ms));

    if (reduced) {
      at(0, () => {
        setWords(INTRO_WORDS.length);
        setPhase(5);
      });
    } else {
      at(0, () => {
        setWords(0);
        setPhase(1);
      });
      at(700, () => setPhase(2));
      const streamStart = 1700;
      at(streamStart, () => setPhase(3));
      INTRO_WORDS.forEach((_, i) => at(streamStart + (i + 1) * WORD_MS, () => setWords(i + 1)));
      const streamEnd = streamStart + INTRO_WORDS.length * WORD_MS;
      at(streamEnd + 250, () => setPhase(4));
      at(streamEnd + 250 + FINDINGS.length * 300 + 400, () => setPhase(5));
    }
    return () => timers.forEach(clearTimeout);
  }, [inView, reduced, run]);

  const introText = INTRO_WORDS.slice(0, words).join(" ");

  return (
    <section id="assistant" aria-labelledby="assistant-title" className="relative overflow-hidden bg-night-900 py-24 text-white sm:py-32">
      <div className="pointer-events-none absolute -left-40 top-1/3 h-[480px] w-[480px] rounded-full bg-iris-500/20 blur-[120px]" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-[420px] w-[420px] rounded-full bg-signal-500/10 blur-[120px]" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <Reveal>
          <p className="kicker text-iris-300">AI business assistant</p>
          <h2 id="assistant-title" className="mt-5 text-4xl font-semibold leading-[1.02] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
            Ask Your Business. <span className="serif-accent bg-linear-to-r from-iris-300 to-signal-300 bg-clip-text text-transparent">Get Intelligent Answers.</span>
          </h2>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-slate-300 sm:text-lg">
            The assistant is powered by Google Gemini. The server computes your figures and buying-pattern signals
            first, so the model explains real numbers instead of inventing them.
          </p>
          <ul className="mt-8 space-y-4 text-[15px] text-slate-300">
            {[
              ["sparkles", "Grounded in your sales and buying patterns"],
              ["activity", "Responses stream in as they are generated"],
              ["refresh", "Follow-up questions keep the conversation's context"],
              ["users", "Weekly brief and per-customer talking points"],
            ].map(([icon, text]) => (
              <li key={text} className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-iris-300">
                  <Icon name={icon} className="h-4 w-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
          <Link to={user ? "/ai" : "/register"} className="lp-btn lp-btn-primary mt-10">
            {user ? "Open the assistant" : "Try it with your data"}
            <Icon name="arrowRight" className="h-4 w-4" />
          </Link>
        </Reveal>

        <Reveal delay={120}>
          <div ref={box} className="relative rounded-3xl border border-white/10 bg-night-950/70 shadow-[0_40px_100px_-40px_rgb(122_103_240/0.5)] backdrop-blur">
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-linear-to-br from-iris-500 to-pharma-500">
                  <Icon name="sparkles" className="h-4 w-4 text-white" />
                </span>
                <div>
                  <p className="text-sm font-medium">PharmaInsight AI</p>
                  <p className="text-xs text-slate-500">Business assistant</p>
                </div>
              </div>
              <span className="rounded-full border border-amber-300/30 bg-amber-300/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-amber-200">
                Illustrative preview
              </span>
            </div>

            <div className="min-h-[440px] space-y-5 p-5 sm:p-6" aria-live="off">
              <p className="sr-only">
                Example conversation. Question: {QUESTION} Answer: {INTRO}{" "}
                {FINDINGS.map((f) => `${f.name}: ${f.detail}`).join(" ")} {OUTRO}
              </p>

              <div aria-hidden="true" className="space-y-5">
                <div className={`flex justify-end transition-all duration-500 ${phase >= 1 ? "opacity-100" : "translate-y-2 opacity-0"}`}>
                  <p className="max-w-[85%] rounded-2xl rounded-br-md bg-white px-4 py-2.5 text-sm text-night-950">{QUESTION}</p>
                </div>

                {phase === 2 && (
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span className="flex gap-1">
                      {[0, 1, 2].map((i) => (
                        <span key={i} className="h-1.5 w-1.5 animate-pulse rounded-full bg-iris-300" style={{ animationDelay: `${i * 150}ms` }} />
                      ))}
                    </span>
                    Reading pattern signals…
                  </div>
                )}

                {phase >= 3 && (
                  <div className="space-y-4">
                    <p className="text-sm leading-relaxed text-slate-200">
                      {introText}
                      {phase === 3 && <span className="stream-caret" />}
                    </p>

                    <ul className="space-y-2.5">
                      {FINDINGS.map((f, i) => (
                        <li
                          key={f.name}
                          className={`flex items-center gap-4 rounded-xl border border-white/[0.07] bg-white/[0.03] p-3 transition-all duration-500 ${
                            phase >= 4 ? "opacity-100" : "translate-y-2 opacity-0"
                          }`}
                          style={{ transitionDelay: phase >= 4 && phase < 5 ? `${i * 300}ms` : "0ms" }}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-sm font-medium text-white">{f.name}</p>
                              <span className={`rounded-full border px-2 py-px text-[10px] ${statusTone[f.status]}`}>{f.status}</span>
                            </div>
                            <p className="mt-0.5 text-xs leading-snug text-slate-400">{f.detail}</p>
                          </div>
                          <div className="flex h-8 shrink-0 items-end gap-[3px]">
                            {f.bars.map((b, k) => (
                              <span
                                key={k}
                                className="w-1.5 rounded-sm"
                                style={{
                                  height: `${Math.max(b, 0.6) * 10}%`,
                                  background: k >= 5 ? "#f08a80" : "rgb(162 145 255 / 0.7)",
                                }}
                              />
                            ))}
                          </div>
                        </li>
                      ))}
                    </ul>

                    <p className={`text-sm text-slate-300 transition-opacity duration-500 ${phase >= 5 ? "opacity-100" : "opacity-0"}`}>
                      {OUTRO}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-white/[0.07] px-5 py-3.5">
              <p className="text-[11px] leading-snug text-slate-500">
                Scripted example with sample names. Not connected to live data.
              </p>
              <button
                type="button"
                onClick={() => setRun((r) => r + 1)}
                disabled={!inView || reduced}
                className="inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border border-white/10 px-3 text-xs text-slate-300 transition-colors hover:border-white/25 hover:text-white disabled:opacity-40"
              >
                <Icon name="refresh" className="h-3.5 w-3.5" />
                Replay
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};

export default AssistantDemo;
