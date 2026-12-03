// Public homepage. Lazy-loaded from App.jsx so its CSS, screenshots and the
// 3D scene never weigh down the authenticated application.
import { useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import LandingNav from "../../components/landing/LandingNav";
import Hero from "../../components/landing/Hero";
import Transformation from "../../components/landing/Transformation";
import Capabilities from "../../components/landing/Capabilities";
import Showcase from "../../components/landing/Showcase";
import AssistantDemo from "../../components/landing/AssistantDemo";
import HowItWorks from "../../components/landing/HowItWorks";
import Architecture from "../../components/landing/Architecture";
import Security from "../../components/landing/Security";
import FinalCta from "../../components/landing/FinalCta";
import "./landing.css";

const Landing = () => {
  // The homepage is public: it never waits on, or redirects because of, auth.
  // A signed-in visitor simply gets "Open dashboard" in place of sign-up CTAs.
  const { user } = useAuth();

  useEffect(() => {
    const previous = document.title;
    document.title = "PharmaInsight AI — Pharmaceutical Sales Intelligence";
    return () => {
      document.title = previous;
    };
  }, []);

  return (
    <div className="landing min-h-screen">
      <a
        href="#main"
        className="sr-only z-[60] rounded-full bg-white px-4 py-2 text-sm font-medium text-night-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <LandingNav user={user} />
      <main id="main">
        <Hero user={user} />
        <Transformation />
        <Capabilities />
        <Showcase />
        <AssistantDemo user={user} />
        <HowItWorks />
        <Architecture />
        <Security />
        <FinalCta user={user} />
      </main>
    </div>
  );
};

export default Landing;
