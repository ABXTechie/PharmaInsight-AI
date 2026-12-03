import { Link } from "react-router-dom";
import Icon from "../ui/Icon";
import HeroVisual from "./engine/HeroVisual";
import { scrollToSection } from "./scroll";

const SIGNALS = ["MongoDB aggregations", "Deterministic pattern engine", "Gemini assistant", "PDF reports"];

const Hero = ({ user }) => (
  <section
    id="top"
    aria-labelledby="hero-title"
    className="hero-atmosphere grain relative isolate overflow-hidden text-white"
  >
    <div className="grid-lines pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />

    <div className="mx-auto grid min-h-[100svh] max-w-7xl items-center gap-6 px-5 pb-14 pt-28 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-4 lg:pb-20 lg:pt-24">
      <div className="relative z-10 max-w-2xl">
        <p className="kicker intro text-signal-400" style={{ "--d": "100ms" }}>
          Pharmaceutical sales intelligence
        </p>

        <h1
          id="hero-title"
          className="intro mt-6 text-[44px] font-semibold leading-[0.98] tracking-[-0.035em] sm:text-6xl lg:text-[76px]"
          style={{ "--d": "180ms" }}
        >
          See Beyond Sales.
          <span className="mt-1 block bg-linear-to-r from-white via-signal-300 to-iris-300 bg-clip-text pb-2 text-transparent">
            <span className="serif-accent text-[1.08em]">Discover</span> Intelligence.
          </span>
        </h1>

        <p className="intro mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg" style={{ "--d": "300ms" }}>
          Analyze pharmaceutical sales, understand customer purchasing behavior, uncover business
          opportunities, and turn complex data into actionable intelligence.
        </p>

        <div className="intro mt-9 flex flex-wrap items-center gap-3" style={{ "--d": "420ms" }}>
          {user ? (
            <>
              <Link to="/dashboard" className="lp-btn lp-btn-primary">
                Open your dashboard
                <Icon name="arrowRight" className="h-4 w-4" />
              </Link>
              <a href="#platform" onClick={(e) => scrollToSection(e, "#platform")} className="lp-btn lp-btn-ghost">
                Explore Platform
              </a>
            </>
          ) : (
            <>
              <a href="#platform" onClick={(e) => scrollToSection(e, "#platform")} className="lp-btn lp-btn-primary">
                Explore Platform
                <Icon name="arrowRight" className="h-4 w-4" />
              </a>
              <Link to="/register" className="lp-btn lp-btn-ghost">
                Get Started
              </Link>
            </>
          )}
        </div>

        {user && (
          <p className="intro mt-4 text-sm text-slate-400" style={{ "--d": "480ms" }}>
            Signed in as <span className="text-slate-200">{user.name || user.email}</span>.
          </p>
        )}

        <ul
          aria-label="What powers PharmaInsight AI"
          className="intro mt-10 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/[0.08] pt-6 font-mono text-[11px] uppercase tracking-[0.12em] text-slate-400"
          style={{ "--d": "520ms" }}
        >
          {SIGNALS.map((s) => (
            <li key={s} className="flex items-center gap-2">
              <span className="h-1 w-1 rounded-full bg-signal-400" aria-hidden="true" />
              {s}
            </li>
          ))}
        </ul>
      </div>

      <div className="intro-visual relative">
        <HeroVisual onNavigate={scrollToSection} />
      </div>
    </div>

    <a
      href="#platform"
      onClick={(e) => scrollToSection(e, "#platform")}
      className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500 transition-colors hover:text-slate-300 lg:flex"
    >
      Scroll to explore
      <span className="block h-8 w-px bg-linear-to-b from-slate-500 to-transparent" aria-hidden="true" />
    </a>
  </section>
);

export default Hero;
