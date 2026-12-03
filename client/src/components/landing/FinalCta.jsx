import { Link } from "react-router-dom";
import Icon from "../ui/Icon";
import Logo from "../ui/Logo";
import Reveal from "./Reveal";
import StaticEngine from "./engine/StaticEngine";
import { NAV_LINKS } from "./navLinks";
import { scrollToSection } from "./scroll";

const FinalCta = ({ user }) => (
  <>
    <section aria-labelledby="cta-title" className="hero-atmosphere grain relative isolate overflow-hidden py-28 text-white sm:py-36">
      <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 w-[900px] max-w-none -translate-x-1/2 -translate-y-1/2 opacity-25 [mask-image:radial-gradient(circle,black_30%,transparent_70%)]" aria-hidden="true">
        <StaticEngine className="h-full w-full" />
      </div>

      <Reveal className="mx-auto max-w-3xl px-5 text-center sm:px-8">
        <h2 id="cta-title" className="text-4xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-6xl lg:text-7xl">
          Your Business Data Deserves <span className="serif-accent bg-linear-to-r from-signal-300 to-iris-300 bg-clip-text text-transparent">Better Intelligence.</span>
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-slate-300">
          Discover what your pharmaceutical sales data can reveal.
        </p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          {user ? (
            <Link to="/dashboard" className="lp-btn lp-btn-primary">
              Open your dashboard <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link to="/register" className="lp-btn lp-btn-primary">
                Get Started <Icon name="arrowRight" className="h-4 w-4" />
              </Link>
              <Link to="/login" className="lp-btn lp-btn-ghost">
                Sign In
              </Link>
            </>
          )}
        </div>
      </Reveal>
    </section>

    <footer className="border-t border-white/[0.06] bg-night-950 text-slate-400">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm">Pharmaceutical sales intelligence, built with React, Express, MongoDB and Google Gemini.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} onClick={(e) => scrollToSection(e, l.href)} className="hover:text-white">
                  {l.label}
                </a>
              </li>
            ))}
            <li>
              <Link to={user ? "/dashboard" : "/login"} className="hover:text-white">
                {user ? "Dashboard" : "Sign In"}
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <p className="mx-auto max-w-7xl border-t border-white/[0.05] px-5 py-5 font-mono text-[11px] text-slate-500 sm:px-8">
        © {new Date().getFullYear()} PharmaInsight AI
      </p>
    </footer>
  </>
);

export default FinalCta;
