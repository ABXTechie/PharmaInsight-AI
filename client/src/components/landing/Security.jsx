import Icon from "../ui/Icon";
import Reveal from "./Reveal";

const POINTS = [
  { icon: "shield", title: "JWT authentication", text: "Signed tokens are verified by middleware on every protected API route." },
  { icon: "eye", title: "Hashed passwords", text: "Passwords are hashed with bcrypt before they are stored." },
  { icon: "users", title: "Per-user data isolation", text: "Customers, products and sales are stored and queried against the account that created them." },
  { icon: "dashboard", title: "Backend-controlled operations", text: "Calculations, AI calls and PDF generation run on the server; the AI key never reaches the browser." },
];

const Security = () => (
  <section id="security" aria-labelledby="security-title" className="on-light bg-white py-20 sm:py-28">
    <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
      <Reveal>
        <p className="kicker text-pharma-600">Trust & data handling</p>
        <h2 id="security-title" className="mt-5 text-3xl font-semibold leading-[1.05] tracking-[-0.03em] text-night-900 sm:text-4xl">
          Your data stays <span className="serif-accent text-pharma-600">yours.</span>
        </h2>
        <p className="mt-4 text-[15px] leading-relaxed text-slate-600">
          Security is built into how the application handles accounts and data. These are engineering practices in
          the codebase, not certifications.
        </p>
      </Reveal>

      <ul className="grid gap-px overflow-hidden rounded-2xl border border-paper-200 bg-paper-200 sm:grid-cols-2">
        {POINTS.map((p, i) => (
          <Reveal as="li" key={p.title} delay={i * 80} className="bg-white p-6">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-pharma-100 text-pharma-600">
              <Icon name={p.icon} className="h-[18px] w-[18px]" />
            </span>
            <h3 className="mt-4 text-base font-semibold text-night-900">{p.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{p.text}</p>
          </Reveal>
        ))}
      </ul>
    </div>
  </section>
);

export default Security;
