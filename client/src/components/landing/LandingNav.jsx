import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Logo from "../ui/Logo";
import Icon from "../ui/Icon";
import { scrollToSection } from "./scroll";
import { NAV_LINKS } from "./navLinks";


const LandingNav = ({ user }) => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const go = (event, href) => {
    setOpen(false);
    scrollToSection(event, href);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 ${
        scrolled || open
          ? "border-b border-white/[0.07] bg-night-950/80 backdrop-blur-xl"
          : "border-b border-transparent"
      }`}
    >
      <nav aria-label="Primary" className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <a href="#top" onClick={(e) => go(e, "#top")} aria-label="PharmaInsight AI — back to top" className="rounded-lg">
          <Logo />
        </a>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={(e) => go(e, link.href)}
                className="rounded-full px-4 py-2 text-sm text-slate-300 transition-colors hover:text-white"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          {user ? (
            <Link to="/dashboard" className="lp-btn lp-btn-primary min-h-10! px-4! text-sm">
              Open dashboard
              <Icon name="arrowRight" className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="hidden rounded-full px-4 py-2 text-sm text-slate-200 transition-colors hover:text-white sm:inline-flex"
              >
                Sign In
              </Link>
              <Link to="/register" className="lp-btn lp-btn-primary min-h-10! px-4! text-sm">
                Get Started
              </Link>
            </>
          )}

          <button
            type="button"
            className="ml-1 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-slate-200 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? "x" : "menu"} className="h-5 w-5" />
          </button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t border-white/[0.07] px-5 pb-6 pt-2 lg:hidden">
          <ul className="flex flex-col">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={(e) => go(e, link.href)}
                  className="flex min-h-12 items-center justify-between border-b border-white/[0.06] text-base text-slate-200"
                >
                  {link.label}
                  <Icon name="chevronRight" className="h-4 w-4 text-slate-500" />
                </a>
              </li>
            ))}
          </ul>
          {!user && (
            <Link to="/login" className="lp-btn lp-btn-ghost mt-5 w-full">
              Sign In
            </Link>
          )}
        </div>
      )}
    </header>
  );
};

export default LandingNav;
