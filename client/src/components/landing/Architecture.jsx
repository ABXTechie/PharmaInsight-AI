import Reveal from "./Reveal";

const LAYERS = [
  { title: "React Frontend", detail: "React 19 · Vite · Tailwind CSS v4 · React Router · Recharts", color: "#5b8cff" },
  { title: "Express REST API", detail: "Axios client → /api/auth, /customers, /products, /sales, /analytics, /reports, /ai", color: "#5b8cff" },
  { title: "Authentication & Business Logic", detail: "JWT protect middleware · bcrypt · async handlers · service layer", color: "#3fe3ee" },
  { title: "MongoDB Database", detail: "MongoDB Atlas · Mongoose models: User, Customer, Product, Sale", color: "#3fe3ee" },
  { title: "Analytics & AI Integration", detail: "Aggregation pipelines · deterministic pattern engine · Google Gemini", color: "#a291ff" },
  { title: "Business Insights & Reports", detail: "Dashboard · pattern alerts · streamed answers · PDFKit reports", color: "#a291ff" },
];

const STACK = [
  { group: "Frontend", items: ["React", "Vite", "JavaScript", "Tailwind CSS v4", "React Router", "Axios", "Recharts"] },
  { group: "Backend", items: ["Node.js", "Express.js", "MongoDB Atlas", "Mongoose", "REST APIs", "JWT authentication", "bcrypt"] },
  { group: "AI", items: ["Google Gemini API"] },
  { group: "Infrastructure", items: ["Vercel", "Render"] },
];

const Architecture = () => (
  <section id="technology" aria-labelledby="tech-title" className="relative overflow-hidden bg-night-950 py-24 text-white sm:py-32">
    <div className="grid-lines pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />

    <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
      <Reveal className="max-w-3xl">
        <p className="kicker text-signal-400">Technology</p>
        <h2 id="tech-title" className="mt-5 text-4xl font-semibold leading-[1.02] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
          Engineered for <span className="serif-accent text-signal-300">Intelligent Business Insights.</span>
        </h2>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
          A full-stack JavaScript application: a React single-page app talking to an Express REST API, with every
          data route behind authentication and every query scoped to the signed-in user.
        </p>
      </Reveal>

      <div className="mt-16 grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        {/* Architecture flow */}
        <Reveal>
          <ol aria-label="Request flow, from the browser to business insights" className="relative">
            {LAYERS.map((layer, i) => (
              <li key={layer.title} className="relative">
                <div className="group flex items-start gap-4 rounded-2xl border border-white/[0.08] bg-night-900/80 p-4 backdrop-blur transition-colors hover:border-white/20 sm:p-5">
                  <span
                    className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border font-mono text-xs"
                    style={{ borderColor: `${layer.color}55`, color: layer.color, background: `${layer.color}12` }}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-medium text-white">{layer.title}</h3>
                    <p className="mt-1 break-words font-mono text-[11.5px] leading-relaxed text-slate-400">{layer.detail}</p>
                  </div>
                </div>
                {i < LAYERS.length - 1 && (
                  <div className="relative ml-[34px] h-7 w-px overflow-hidden bg-white/10 sm:ml-[38px]" aria-hidden="true">
                    <div className="flow-y absolute inset-0" style={{ "--flow": layer.color }} />
                  </div>
                )}
              </li>
            ))}
          </ol>
        </Reveal>

        {/* Stack */}
        <Reveal delay={150} className="space-y-8">
          {STACK.map((s) => (
            <div key={s.group}>
              <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500">{s.group}</h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {s.items.map((item) => (
                  <li key={item} className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-sm text-slate-200">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500">Engineering notes</h3>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-slate-300">
              <li>Route-level code splitting: charts, markdown and this page's 3D scene load only when needed.</li>
              <li>Patterns are computed deterministically on the server; the AI model only explains them.</li>
              <li>AI responses are streamed to the browser as they are generated.</li>
            </ul>
          </div>
        </Reveal>
      </div>
    </div>
  </section>
);

export default Architecture;
