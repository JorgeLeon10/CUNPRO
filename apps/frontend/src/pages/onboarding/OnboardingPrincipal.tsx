// src/pages/onboarding/OnboardingPrincipal.tsx
import { useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import { useAudio } from "../audio/useAudio";
import { BG_GRADIENT } from "./theme";
import FixedFrame from "./components/FixedFrame";
import TermsModal from "./components/TermsModal";
import { useSpotlight } from "./hooks/useSpotlight";
import { useTerms } from "./hooks/useTerms";
import { useBodyScrollLock } from "./hooks/useBodyScrollLock";

import FlechaScroll from "@/assets/onboarding/scroll.svg";
import HeroIntro from "./sections/HeroIntro";
import WelcomeTypography from "./sections/WelcomeTypography";
import HowItWorks from "./sections/HowItWorks";
import TermsCard from "./sections/TermsCard";
import InteractiveGallery from "./sections/InteractiveGallery";
import FinalCta from "./sections/FinalCta";

export default function OnboardingPrincipal() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { play } = useAudio();
  const userName = user?.name || "Estudiante";

  const { style: spotlightStyle } = useSpotlight();
  useBodyScrollLock(true);

  // Persistencia de aceptación
  const { show, setShow, accepted, accept } = useTerms();

  // Refs para scroll
  const termsRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const sectionRefs = useRef<HTMLDivElement[]>([]);

  const setSectionRef = (index: number) => (el: HTMLDivElement | null) => {
    if (!el) return;
    sectionRefs.current[index] = el;
  };

  const handleNav = (
    path: string,
    sound: "ui.continue" | "ui.click" | "ui.popup" | "ui.modalOpen"
  ) => {
    play(sound);
    navigate(path);
  };

  const openTerms = () => {
    play("ui.modalOpen");
    setShow(true);
  };

  const closeTerms = () => {
    play("ui.popup");
    setShow(false);
  };

  const acceptInsideModal = () => {
    accept(); // guarda en estado + localStorage
    setShow(false);
    play("ui.popup");
  };

  const guardOr = (fn: () => void) => {
    if (accepted) {
      fn();
    } else {
      termsRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      play("ui.popup");
    }
  };

  // === Flecha: pasar a la siguiente sección visible ===
  const scrollToNextSection = useCallback(() => {
    const container = scrollRef.current;
    const sections = sectionRefs.current;
    if (!container || sections.length === 0) return;

    const currentScroll = container.scrollTop;
    // índice de la sección "actual": la última cuyo top <= scroll actual + tolerancia
    const tolerance = 16;
    let currentIdx = 0;
    for (let i = 0; i < sections.length; i++) {
      const top = sections[i].offsetTop;
      if (top <= currentScroll + tolerance) currentIdx = i;
    }

    const nextIdx = currentIdx + 1 < sections.length ? currentIdx + 1 : 0; // vuelve arriba si es la última
    const target = sections[nextIdx];

    play("ui.click");
    container.scrollTo({
      top: target.offsetTop,
      behavior: "smooth",
    });
  }, [play]);

  return (
    <div className={`h-screen w-full overflow-hidden ${BG_GRADIENT} text-white relative`}>
      {/* blobs */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-80 w-80 rounded-full bg-cyan-500/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl" />

      <FixedFrame />

      {/* spotlight */}
      <div className="pointer-events-none fixed inset-0 z-0 transition duration-300" style={spotlightStyle} />

      {/* flecha scroll (clicable) */}
      <button
        type="button"
        onClick={scrollToNextSection}
        aria-label="Bajar a la siguiente sección"
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-20 rounded-full focus:outline-none "
      >
        <img src={FlechaScroll} alt="" className="w-16 h-16 animate-bounce opacity-90" />
      </button>

      <div
        id="page-scroll"
        ref={scrollRef}
        className="h-full w-full overflow-y-auto scroll-smooth relative z-10"
      >
        <main>
          {/* 0 */}
          <section ref={setSectionRef(0)} className="ob-section">
            <HeroIntro userName={userName} />
          </section>

          {/* 1 */}
          <section ref={setSectionRef(1)} className="ob-section">
            <WelcomeTypography />
          </section>

          {/* 2 */}
          <section ref={setSectionRef(2)} className="ob-section">
            <HowItWorks />
          </section>

          {/* 3 — Tarjeta de Términos */}
          <section ref={setSectionRef(3)} className="ob-section">
            <div ref={termsRef}>
              <TermsCard onOpen={openTerms} accepted={accepted} />
            </div>
          </section>

          {/* 4 */}
          <section ref={setSectionRef(4)} className="ob-section">
            <InteractiveGallery />
          </section>

          {/* 5 — CTA final: protegido por aceptación */}
          <section ref={setSectionRef(5)} className="ob-section" id="final-cta">
            <FinalCta
              onContinue={() => guardOr(() => handleNav("/tutorial", "ui.continue"))}
              onSkip={() => guardOr(() => handleNav("/dashboard", "ui.click"))}
              disabled={!accepted}
            />
          </section>
        </main>
      </div>

      {/* Modal de Términos: botón Aceptar dentro */}
      <TermsModal open={show} onClose={closeTerms} onAccept={acceptInsideModal} />
    </div>
  );
}
