// Shared shell for Sign in and Sign up. Uses the same visual language as the
// public homepage (dark atmosphere, engine diagram, display type, pill
// buttons) so moving between them feels like one product. Layout only:
// the pages keep their own form state and auth calls.
import { Link } from "react-router-dom";
import Icon from "../ui/Icon";
import Logo from "../ui/Logo";
import StaticEngine from "../landing/engine/StaticEngine";
import { INTEL_NODES } from "../landing/engine/engineData";

const COPY = {
  login: {
    lead: "Welcome back to your",
    accent: "intelligence engine.",
    text: "Pick up where you left off: your sales, buying-pattern alerts, weekly brief and AI assistant are waiting.",
    switchPrompt: "New to PharmaInsight?",
    switchLabel: "Get Started",
    switchTo: "/register",
  },
  register: {
    lead: "Start seeing",
    accent: "beyond sales.",
    text: "Create an account, record your sales, and let PharmaInsight AI surface the patterns behind them.",
    switchPrompt: "Already have an account?",
    switchLabel: "Sign In",
    switchTo: "/login",
  },
};

const AuthLayout = ({ title, subtitle, children, footer, variant = "login" }) => {
  const copy = COPY[variant] || COPY.login;

  return (
    <div className="auth hero-atmosphere grain relative isolate flex min-h-[100svh] flex-col overflow-hidden">
      <div className="grid-lines pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-40 top-1/4 -z-10 h-[520px] w-[520px] rounded-full bg-iris-500/15 blur-[120px]"
        aria-hidden="true"
      />

      {/* Top bar — mirrors the homepage navigation */}
      <header className="relative z-10">
        <nav aria-label="Account" className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link to="/" aria-label="PharmaInsight AI home" className="rounded-lg">
            <Logo />
          </Link>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="hidden items-center gap-1.5 rounded-full px-4 py-2 text-sm text-slate-300 transition-colors hover:text-white sm:inline-flex"
            >
              <Icon name="arrowLeft" className="h-4 w-4" />
              Back to home
            </Link>
            <span className="hidden text-sm text-slate-500 md:inline">{copy.switchPrompt}</span>
            <Link to={copy.switchTo} className="lp-btn lp-btn-ghost min-h-10! px-4! text-sm">
              {copy.switchLabel}
            </Link>
          </div>
        </nav>
      </header>

      <main className="relative mx-auto grid w-full max-w-7xl flex-1 items-center gap-12 px-5 pb-12 pt-4 sm:px-8 lg:grid-cols-[1.05fr_minmax(0,460px)] lg:gap-16 lg:pb-16">
        {/* Editorial side — the homepage story, condensed */}
        <section aria-label="About PharmaInsight AI" className="relative hidden lg:block">
          <p className="kicker intro text-signal-400" style={{ "--d": "60ms" }}>
            Pharmaceutical sales intelligence
          </p>
          <p
            className="intro mt-6 max-w-xl text-5xl font-semibold leading-[1.02] tracking-[-0.035em] text-white xl:text-[60px]"
            style={{ "--d": "140ms" }}
          >
            {copy.lead}{" "}
            <span className="serif-accent bg-linear-to-r from-signal-300 to-iris-300 bg-clip-text pr-1 text-transparent">
              {copy.accent}
            </span>
          </p>
          <p className="intro mt-5 max-w-md text-base leading-relaxed text-slate-300" style={{ "--d": "220ms" }}>
            {copy.text}
          </p>

          <div className="intro-visual relative mt-6 flex items-center gap-6">
            <div className="relative aspect-square w-[300px] shrink-0 xl:w-[340px]" aria-hidden="true">
              <StaticEngine className="h-full w-full" />
            </div>
            <ul className="space-y-3" aria-label="What's inside">
              {INTEL_NODES.map((node, i) => (
                <li key={node.id} className="flex items-center gap-3 text-sm text-slate-300">
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-full border font-mono text-[10px]"
                    style={{ borderColor: `${node.color}66`, color: node.color, background: `${node.color}14` }}
                  >
                    {i + 1}
                  </span>
                  {node.label}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Form card */}
        <div className="intro mx-auto w-full max-w-[460px]" style={{ "--d": "120ms" }}>
          <div className="auth-card rounded-[28px] p-6 sm:p-9">
            <p className="kicker text-signal-400 lg:hidden">Pharmaceutical sales intelligence</p>
            <h1 className="mt-4 text-[30px] font-semibold leading-tight tracking-[-0.02em] text-white lg:mt-0">
              {title}
            </h1>
            <p className="mt-2 text-sm text-slate-400">{subtitle}</p>

            <div className="mt-8">{children}</div>

            {footer && (
              <div className="mt-8 border-t border-white/[0.07] pt-6 text-center text-sm text-slate-400">{footer}</div>
            )}
          </div>

          <p className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Icon name="shield" className="h-4 w-4" />
            JWT authentication · bcrypt-hashed passwords
          </p>
          <Link
            to="/"
            className="mt-3 flex items-center justify-center gap-1.5 text-sm text-slate-400 transition-colors hover:text-white sm:hidden"
          >
            <Icon name="arrowLeft" className="h-4 w-4" />
            Back to home
          </Link>
        </div>
      </main>
    </div>
  );
};

export default AuthLayout;
