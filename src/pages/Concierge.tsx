import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";

type Phase =
  | "dark"
  | "teaser"
  | "screen1"
  | "exit-rich"
  | "exit-feel"
  | "exit-proof"
  | "exit-mid"
  | "exit-high"
  | "exit-low"
  | "boundary"
  | "screen2"
  | "screen3low"
  | "screen3mid"
  | "screen3high"
  | "screen4"
  | "direct-inquiry"
  | "direct-response"
  | "success";

type Level = "low" | "mid" | "high";
type Lang = "de" | "en";

const ease = [0.25, 0.1, 0.25, 1] as [number, number, number, number];

const t = {
  de: {
    headline: ["Nicht jeder", "braucht", "dasselbe."],
    subline: "Ich führe dich.",
    s1: [
      { label: "Ich will das Gefühl verstehen", flow: "rich" as const },
      { label: "Ich will die Ästhetik sehen", flow: "feel" as const },
      { label: "Ich will Beweis, dass es funktioniert", flow: "proof" as const },
      { label: "Ich will ein System, das skaliert", flow: "system" as const },
      { label: "Ich habe ein konkretes Anliegen", flow: "direct" as const },
    ],
    whatsapp: "WhatsApp — Sofort schreiben",
    boundary: "Nicht jeder geht weiter.",
    s2headline: "Wo stehst du gerade?",
    s2: [
      { label: "Ich fange bei Null an", level: "low" as Level },
      { label: "Ich habe etwas, aber es hält nicht", level: "mid" as Level },
      { label: "Ich will skalieren, was bereits funktioniert", level: "high" as Level },
    ],
    s3high: { h: "Das solltest du nicht allein lösen.", sub: "Ich kann mir das ansehen.", cta: "Zugang anfragen" },
    formName: "Name",
    formBrand: "Marke / Unternehmen",
    formGoal: "Was willst du aufbauen?",
    formPlaceholderName: "Dein Name",
    formPlaceholderBrand: "Deine Marke oder Firma",
    formPlaceholderGoal: "Kurz. Ehrlich.",
    formSubmit: "Absenden",
    formSending: "Wird gesendet…",
    success: "Ich sehe mir das persönlich an.",
    successSub: "Du hörst von mir.",
    // Direct inquiry
    directHeadline: "Dein Anliegen.",
    directSub: "Kooperation, Auftrag, Presse — sag mir, was du brauchst.",
    directName: "Name",
    directEmail: "E-Mail",
    directCompany: "Unternehmen / Marke",
    directType: "Art der Anfrage",
    directTypes: ["Kooperation", "Auftrag", "Presse / Interview", "Sonstiges"],
    directMessage: "Dein Anliegen",
    directPlaceholderName: "Dein Name",
    directPlaceholderEmail: "deine@email.de",
    directPlaceholderCompany: "Firma oder Marke",
    directPlaceholderMessage: "Was möchtest du besprechen?",
    directSubmit: "Anfrage senden",
    directSending: "Wird übermittelt…",
    // Exit flows
    exitRich: [
      "Du suchst keine Antwort.",
      "Du suchst ein Gefühl.",
      "Dann solltest du nicht verstehen.",
      "Du solltest es erleben.",
    ],
    exitFeel: [
      "Du willst es sehen.",
      "Nicht erklärt.",
      "Sondern gespürt.",
      "Ich zeige dir, wie es aussieht.",
    ],
    exitProof: [
      "Du brauchst keine Versprechen.",
      "Du brauchst Klarheit.",
      "Und Ergebnisse.",
      "Ich zeige dir, was funktioniert.",
    ],
    exitMid: [
      "Das Problem ist nicht dein Content.",
      "Es ist das, was dahinter fehlt.",
      "Struktur.",
      "Ich zeige dir jetzt, was für dich funktioniert.",
    ],
    exitHigh: [
      "Das ist nichts, was du skalierst…",
      "…indem du mehr machst.",
      "Sondern indem du es richtig baust.",
      "Ich sehe mir das an.",
    ],
    exitLow: [
      "Das ist noch kein Systemproblem.",
      "Und das ist gut.",
      "Du brauchst zuerst Richtung.",
    ],
  },
  en: {
    headline: ["Not everyone", "needs", "the same thing."],
    subline: "I'll guide you.",
    s1: [
      { label: "I want to understand the feeling", flow: "rich" as const },
      { label: "I want to see the aesthetic", flow: "feel" as const },
      { label: "I want proof that it works", flow: "proof" as const },
      { label: "I want a system that scales", flow: "system" as const },
      { label: "I have a specific request", flow: "direct" as const },
    ],
    whatsapp: "WhatsApp — Write now",
    boundary: "Not everyone continues.",
    s2headline: "Where are you right now?",
    s2: [
      { label: "I'm starting from scratch", level: "low" as Level },
      { label: "I have something, but it doesn't hold", level: "mid" as Level },
      { label: "I want to scale what already works", level: "high" as Level },
    ],
    s3high: { h: "This is not something you should solve alone.", sub: "I can take a look.", cta: "Request Access" },
    formName: "Name",
    formBrand: "Brand / Company",
    formGoal: "What are you trying to build?",
    formPlaceholderName: "Your name",
    formPlaceholderBrand: "Your brand or company",
    formPlaceholderGoal: "Brief. Honest.",
    formSubmit: "Submit",
    formSending: "Sending…",
    success: "I'll review this personally.",
    successSub: "You'll hear from me.",
    // Direct inquiry
    directHeadline: "Your request.",
    directSub: "Cooperation, commission, press — tell me what you need.",
    directName: "Name",
    directEmail: "Email",
    directCompany: "Company / Brand",
    directType: "Type of request",
    directTypes: ["Cooperation", "Commission", "Press / Interview", "Other"],
    directMessage: "Your request",
    directPlaceholderName: "Your name",
    directPlaceholderEmail: "your@email.com",
    directPlaceholderCompany: "Company or brand",
    directPlaceholderMessage: "What would you like to discuss?",
    directSubmit: "Send request",
    directSending: "Submitting…",
    exitRich: [
      "You're not looking for an answer.",
      "You're looking for a feeling.",
      "Then you shouldn't try to understand.",
      "You should experience it.",
    ],
    exitFeel: [
      "You want to see it.",
      "Not explained.",
      "But felt.",
      "Let me show you what it looks like.",
    ],
    exitProof: [
      "You don't need promises.",
      "You need clarity.",
      "And results.",
      "Let me show you what works.",
    ],
    exitMid: [
      "The problem isn't your content.",
      "It's what's missing behind it.",
      "Structure.",
      "Let me show you what works for you.",
    ],
    exitHigh: [
      "This is not something you scale…",
      "…by doing more.",
      "But by building it right.",
      "I'll take a look.",
    ],
    exitLow: [
      "This is not a system problem yet.",
      "And that's okay.",
      "You need direction first.",
    ],
  },
};

/* Exit flow timings (ms from start) */
const exitTimings: Record<string, { phases: number[]; redirect: number }> = {
  rich:  { phases: [0, 400, 900, 1400], redirect: 2000 },
  feel:  { phases: [0, 500, 1000, 1500], redirect: 2100 },
  proof: { phases: [0, 500, 1000, 1400], redirect: 2000 },
  mid:   { phases: [0, 600, 1200, 1800], redirect: 2500 },
  high:  { phases: [0, 800, 1400, 2200], redirect: -1 }, // no auto-redirect, button appears
  low:   { phases: [0, 700, 1300], redirect: 1800 },
};

const exitUrls: Record<string, string> = {
  rich: "https://rich.rebellemedia.de",
  feel: "https://feel.rebellemedia.de",
  proof: "https://proof.rebellemedia.de",
  mid: "https://quiet.rebellemedia.de",
  low: "https://rich.rebellemedia.de",
};

/* ─── Light cursor ─── */
const LightCursor = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let x = 0, y = 0, cx = 0, cy = 0;
    let raf: number;
    const onMove = (e: MouseEvent) => { x = e.clientX; y = e.clientY; };
    const loop = () => {
      cx += (x - cx) * 0.06;
      cy += (y - cy) * 0.06;
      if (ref.current) ref.current.style.transform = `translate(${cx}px, ${cy}px)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => { window.removeEventListener("mousemove", onMove); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div
      ref={ref}
      className="fixed top-0 left-0 pointer-events-none z-20 hidden sm:block"
      style={{
        width: 380, height: 380, marginLeft: -190, marginTop: -190,
        borderRadius: "50%",
        background: "radial-gradient(circle, hsl(40 30% 90% / 0.035) 0%, transparent 70%)",
        filter: "blur(50px)",
        willChange: "transform",
      }}
    />
  );
};

/* ─── Fade wrapper ─── */
const FadeIn = ({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.6, ease }}
    className={className}
  >
    {children}
  </motion.div>
);

/* ─── Cinematic Exit Flow ─── */
const ExitFlow = ({
  lines,
  timings,
  redirectUrl,
  onShowButton,
  showButton,
  buttonLabel,
  onButtonClick,
}: {
  lines: string[];
  timings: number[];
  redirectUrl?: string;
  onShowButton?: () => void;
  showButton?: boolean;
  buttonLabel?: string;
  onButtonClick?: () => void;
}) => {
  const [visibleIndex, setVisibleIndex] = useState(-1);

  useEffect(() => {
    const timeouts: ReturnType<typeof setTimeout>[] = [];

    // Show each line
    timings.forEach((ms, i) => {
      timeouts.push(setTimeout(() => setVisibleIndex(i), ms));
    });

    // Redirect or show button
    if (redirectUrl) {
      const lastTiming = timings[timings.length - 1] || 0;
      const redirectDelay = Math.max(lastTiming + 600, 1800);
      timeouts.push(setTimeout(() => { window.location.href = redirectUrl; }, redirectDelay));
    } else if (onShowButton) {
      const lastTiming = timings[timings.length - 1] || 0;
      timeouts.push(setTimeout(onShowButton, lastTiming + 600));
    }

    return () => timeouts.forEach(clearTimeout);
  }, [lines, timings, redirectUrl, onShowButton]);

  return (
    <div className="flex flex-col items-center text-center max-w-lg mx-auto gap-0">
      {lines.map((line, i) => (
        <motion.p
          key={`${line}-${i}`}
          initial={{ opacity: 0, y: 6 }}
          animate={visibleIndex >= i ? { opacity: 1, y: 0 } : { opacity: 0, y: 6 }}
          transition={{ duration: 0.5, ease }}
          className="font-display text-lg sm:text-xl md:text-2xl tracking-tight leading-[1.4] italic"
          style={{ color: i === lines.length - 1 ? "hsl(var(--concierge-ivory) / 0.7)" : "hsl(var(--concierge-ivory) / 0.4)" }}
        >
          {line}
        </motion.p>
      ))}
      {showButton && buttonLabel && onButtonClick && (
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, ease }}
          onClick={onButtonClick}
          className="concierge-btn-wide max-w-xs mx-auto mt-10"
        >
          <span className="text-[11px] sm:text-[12px] tracking-[0.3em] uppercase font-body">{buttonLabel}</span>
        </motion.button>
      )}
    </div>
  );
};

/* ─── Main ─── */
const Concierge = () => {
  const [phase, setPhase] = useState<Phase>("dark");
  const [lang, setLang] = useState<Lang>("de");
  const [form, setForm] = useState({ name: "", brand: "", goal: "" });
  const [directForm, setDirectForm] = useState({ name: "", email: "", company: "", type: "", message: "" });
  const [directAiResponse, setDirectAiResponse] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showHighButton, setShowHighButton] = useState(false);
  const [history, setHistory] = useState<Phase[]>([]);

  const l = t[lang];

  const goTo = useCallback((next: Phase) => {
    setPhase((prev) => {
      setHistory((h) => [...h, prev]);
      return next;
    });
  }, []);

  const goBack = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const prev = h[h.length - 1];
      setPhase(prev);
      return h.slice(0, -1);
    });
  }, []);

  // Phases where back is allowed
  const canGoBack = !["dark", "teaser", "screen1", "success", "direct-response"].includes(phase) && history.length > 0;

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("teaser"), 1000);
    const t2 = setTimeout(() => {
      setHistory([]);
      setPhase("screen1");
    }, 3400);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const handleScreen1 = useCallback((choice: { flow: string }) => {
    if (choice.flow === "system") {
      goTo("boundary");
      setTimeout(() => goTo("screen2"), 2600);
    } else if (choice.flow === "direct") {
      goTo("direct-inquiry");
    } else {
      goTo(`exit-${choice.flow}` as Phase);
    }
  }, [goTo]);

  const handleScreen2 = useCallback((opt: { level: Level }) => {
    if (opt.level === "high") {
      goTo("exit-high");
      setShowHighButton(false);
    } else if (opt.level === "mid") {
      goTo("exit-mid");
    } else {
      goTo("exit-low");
    }
  }, [goTo]);

  const handleSubmit = async () => {
    if (!form.name.trim() || !form.brand.trim()) return;
    setSubmitting(true);
    try {
      await supabase.functions.invoke("concierge-webhook", {
        body: {
          topic: "System — Scale",
          problem: "High-level access request",
          urgency: "Sofort",
          name: form.name.trim(),
          email: form.brand.trim(),
          message: form.goal.trim(),
        },
      });
    } catch (e) {
      console.error("Submit error:", e);
    }
    setTimeout(() => goTo("success"), 400);
  };

  const handleDirectSubmit = async () => {
    if (!directForm.name.trim() || !directForm.email.trim() || !directForm.message.trim()) return;
    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke("concierge-direct", {
        body: {
          name: directForm.name.trim(),
          email: directForm.email.trim(),
          company: directForm.company.trim(),
          type: directForm.type || (lang === "de" ? "Sonstiges" : "Other"),
          message: directForm.message.trim(),
          lang,
        },
      });
      if (data?.response) {
        setDirectAiResponse(data.response);
      }
      if (error) console.error("Direct submit error:", error);
    } catch (e) {
      console.error("Direct submit error:", e);
    }
    setSubmitting(false);
    goTo("direct-response");
  };

  const fadeWrap = {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0.8, ease } },
    exit: { opacity: 0, transition: { duration: 0.5 } },
  };

  const LangToggle = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 3, duration: 1 }}
      className="absolute top-8 right-8 sm:top-10 sm:right-10 z-30 flex gap-3"
    >
      <button
        onClick={() => setLang("de")}
        className="text-[9px] sm:text-[10px] tracking-[0.3em] uppercase font-body transition-all duration-700"
        style={{ color: lang === "de" ? "hsl(var(--concierge-ivory) / 0.7)" : "hsl(var(--concierge-ivory) / 0.2)" }}
      >DE</button>
      <span className="text-[9px]" style={{ color: "hsl(var(--concierge-ivory) / 0.15)" }}>/</span>
      <button
        onClick={() => setLang("en")}
        className="text-[9px] sm:text-[10px] tracking-[0.3em] uppercase font-body transition-all duration-700"
        style={{ color: lang === "en" ? "hsl(var(--concierge-ivory) / 0.7)" : "hsl(var(--concierge-ivory) / 0.2)" }}
      >EN</button>
    </motion.div>
  );

  return (
    <div className="concierge-gateway">
      <div className="concierge-grain" />
      <LightCursor />

      <div className={`relative z-10 min-h-screen flex flex-col items-center px-6 sm:px-10 ${["screen1", "screen2", "screen4", "direct-inquiry", "direct-response"].includes(phase) ? "justify-start py-20 sm:py-24" : "justify-center"}`}>

        {!["dark", "teaser"].includes(phase) && <LangToggle />}

        {/* Back button */}
        <AnimatePresence>
          {canGoBack && (
            <motion.button
              key="back"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              onClick={goBack}
              className="absolute top-8 left-8 sm:top-10 sm:left-10 z-30 flex items-center gap-2 group"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="transition-transform duration-300 group-hover:-translate-x-1">
                <path d="M10 3L5 8L10 13" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"
                  style={{ color: "hsl(var(--concierge-ivory) / 0.3)" }}
                />
              </svg>
              <span
                className="text-[9px] tracking-[0.3em] uppercase font-body transition-all duration-500"
                style={{ color: "hsl(var(--concierge-ivory) / 0.25)" }}
              >
                {lang === "de" ? "Zurück" : "Back"}
              </span>
            </motion.button>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">

          {/* ─── DARK ─── */}
          {phase === "dark" && (
            <motion.div key="dark" {...fadeWrap} className="absolute inset-0" />
          )}

          {/* ─── TEASER ─── */}
          {phase === "teaser" && (
            <motion.div key="teaser" {...fadeWrap} className="flex flex-col items-center text-center">
              <p
                className="text-[9px] sm:text-[10px] tracking-[0.5em] uppercase font-body"
                style={{ color: "hsl(var(--concierge-ivory) / 0.4)" }}
              >
                RE:BELLE™ Media
              </p>
            </motion.div>
          )}

          {/* ─── SCREEN 1 ─── */}
          {phase === "screen1" && (
            <motion.div key={`s1-${lang}`} {...fadeWrap} className="flex flex-col items-center text-center max-w-2xl mx-auto w-full">
              <div className="mb-4 sm:mb-6">
                {l.headline.map((word, i) => (
                  <motion.span
                    key={word}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + i * 0.3, duration: 0.8, ease }}
                    className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-[3.5rem] tracking-tight leading-[1.08] block"
                    style={{ color: "hsl(var(--concierge-ivory))" }}
                  >
                    {word}
                  </motion.span>
                ))}
              </div>

              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.4, duration: 0.8 }}
                className="font-body text-[13px] sm:text-sm tracking-[0.2em] uppercase mb-14 sm:mb-20"
                style={{ color: "hsl(var(--concierge-bronze) / 0.7)" }}
              >
                {l.subline}
              </motion.p>

              <div className="flex flex-col gap-3 sm:gap-4 w-full max-w-md">
                {l.s1.map((choice, i) => (
                  <motion.button
                    key={choice.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.8 + i * 0.1, duration: 0.6, ease }}
                    onClick={() => handleScreen1(choice)}
                    className="concierge-btn-wide group text-left"
                  >
                    <span className="relative z-10 text-[12px] sm:text-[13px] tracking-[0.08em] font-body leading-relaxed">
                      {choice.label}
                    </span>
                  </motion.button>
                ))}
              </div>

              {/* WhatsApp */}
              <motion.a
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2.4, duration: 0.8, ease }}
                href={`https://wa.me/491629471865?text=${encodeURIComponent(lang === "de" ? "Hallo RE:BELLE™ — ich habe eine schnelle Frage." : "Hello RE:BELLE™ — I have a quick question.")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2.5 mt-6 py-3.5 text-[11px] tracking-[0.2em] uppercase font-body transition-all duration-700 hover:opacity-80"
                style={{ color: "hsl(var(--concierge-ivory) / 0.35)" }}
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                  <path d="M12 0C5.373 0 0 5.373 0 12c0 2.625.846 5.059 2.284 7.034L.789 23.492a.5.5 0 00.611.611l4.458-1.495A11.943 11.943 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-2.35 0-4.527-.764-6.293-2.059l-.44-.331-3.165 1.061 1.061-3.165-.331-.44A9.96 9.96 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/>
                </svg>
                {l.whatsapp}
              </motion.a>
            </motion.div>
          )}

          {/* ─── EXIT: RICH ─── */}
          {phase === "exit-rich" && (
            <motion.div key={`exit-rich-${lang}`} {...fadeWrap}>
              <ExitFlow
                lines={l.exitRich}
                timings={exitTimings.rich.phases}
                redirectUrl={exitUrls.rich}
              />
            </motion.div>
          )}

          {/* ─── EXIT: FEEL ─── */}
          {phase === "exit-feel" && (
            <motion.div key={`exit-feel-${lang}`} {...fadeWrap}>
              <ExitFlow
                lines={l.exitFeel}
                timings={exitTimings.feel.phases}
                redirectUrl={exitUrls.feel}
              />
            </motion.div>
          )}

          {/* ─── EXIT: PROOF ─── */}
          {phase === "exit-proof" && (
            <motion.div key={`exit-proof-${lang}`} {...fadeWrap}>
              <ExitFlow
                lines={l.exitProof}
                timings={exitTimings.proof.phases}
                redirectUrl={exitUrls.proof}
              />
            </motion.div>
          )}

          {/* ─── BOUNDARY ─── */}
          {phase === "boundary" && (
            <motion.div key="boundary" {...fadeWrap} className="flex flex-col items-center text-center">
              <p
                className="font-display text-lg sm:text-xl md:text-2xl tracking-tight italic"
                style={{ color: "hsl(var(--concierge-ivory) / 0.4)" }}
              >
                {l.boundary}
              </p>
            </motion.div>
          )}

          {/* ─── SCREEN 2 ─── */}
          {phase === "screen2" && (
            <motion.div key={`s2-${lang}`} {...fadeWrap} className="flex flex-col items-center text-center max-w-xl mx-auto w-full">
              <FadeIn delay={0.1}>
                <h2
                  className="font-display text-3xl sm:text-4xl md:text-5xl tracking-tight leading-[1.08] mb-14 sm:mb-18"
                  style={{ color: "hsl(var(--concierge-ivory))" }}
                >
                  {l.s2headline}
                </h2>
              </FadeIn>

              <div className="flex flex-col gap-3 sm:gap-4 w-full max-w-sm">
                {l.s2.map((opt, i) => (
                  <motion.button
                    key={opt.label}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + i * 0.1, duration: 0.6, ease }}
                    onClick={() => handleScreen2(opt)}
                    className="concierge-btn-wide group"
                  >
                    <span className="relative z-10 text-[12px] sm:text-[13px] tracking-[0.05em] font-body">
                      {opt.label}
                    </span>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          )}

          {/* ─── EXIT: LOW ─── */}
          {phase === "exit-low" && (
            <motion.div key={`exit-low-${lang}`} {...fadeWrap}>
              <ExitFlow
                lines={l.exitLow}
                timings={exitTimings.low.phases}
                redirectUrl={exitUrls.low}
              />
            </motion.div>
          )}

          {/* ─── EXIT: MID ─── */}
          {phase === "exit-mid" && (
            <motion.div key={`exit-mid-${lang}`} {...fadeWrap}>
              <ExitFlow
                lines={l.exitMid}
                timings={exitTimings.mid.phases}
                redirectUrl={exitUrls.mid}
              />
            </motion.div>
          )}

          {/* ─── EXIT: HIGH (with button) ─── */}
          {phase === "exit-high" && (
            <motion.div key={`exit-high-${lang}`} {...fadeWrap}>
              <ExitFlow
                lines={l.exitHigh}
                timings={exitTimings.high.phases}
                onShowButton={() => setShowHighButton(true)}
                showButton={showHighButton}
                buttonLabel={l.s3high.cta}
                onButtonClick={() => goTo("screen4")}
              />
            </motion.div>
          )}

          {/* ─── SCREEN 4: FORM ─── */}
          {phase === "screen4" && (
            <motion.div key={`s4-${lang}`} {...fadeWrap} className="flex flex-col items-center text-center max-w-sm mx-auto w-full">
              <FadeIn delay={0.1}>
                <div className="w-full space-y-6">
                  <div className="text-left">
                    <label className="text-[9px] tracking-[0.4em] uppercase mb-2 block font-body" style={{ color: "hsl(var(--concierge-ivory) / 0.35)" }}>
                      {l.formName}
                    </label>
                    <input
                      value={form.name}
                      onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                      className="w-full bg-transparent py-3 text-[13px] sm:text-sm font-body tracking-wide focus:outline-none"
                      style={{ color: "hsl(var(--concierge-ivory))", borderBottom: "1px solid hsl(var(--concierge-border))" }}
                      placeholder={l.formPlaceholderName}
                    />
                  </div>
                  <div className="text-left">
                    <label className="text-[9px] tracking-[0.4em] uppercase mb-2 block font-body" style={{ color: "hsl(var(--concierge-ivory) / 0.35)" }}>
                      {l.formBrand}
                    </label>
                    <input
                      value={form.brand}
                      onChange={(e) => setForm(f => ({ ...f, brand: e.target.value }))}
                      className="w-full bg-transparent py-3 text-[13px] sm:text-sm font-body tracking-wide focus:outline-none"
                      style={{ color: "hsl(var(--concierge-ivory))", borderBottom: "1px solid hsl(var(--concierge-border))" }}
                      placeholder={l.formPlaceholderBrand}
                    />
                  </div>
                  <div className="text-left">
                    <label className="text-[9px] tracking-[0.4em] uppercase mb-2 block font-body" style={{ color: "hsl(var(--concierge-ivory) / 0.35)" }}>
                      {l.formGoal}
                    </label>
                    <textarea
                      value={form.goal}
                      onChange={(e) => setForm(f => ({ ...f, goal: e.target.value }))}
                      rows={3}
                      className="w-full bg-transparent py-3 text-[13px] sm:text-sm font-body tracking-wide focus:outline-none resize-none"
                      style={{ color: "hsl(var(--concierge-ivory))", borderBottom: "1px solid hsl(var(--concierge-border))" }}
                      placeholder={l.formPlaceholderGoal}
                    />
                  </div>
                  <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6, duration: 0.6 }}
                    onClick={handleSubmit}
                    disabled={!form.name.trim() || !form.brand.trim() || submitting}
                    className="concierge-btn-wide mt-6 text-center disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <span className="text-[11px] tracking-[0.3em] uppercase font-body">
                      {submitting ? l.formSending : l.formSubmit}
                    </span>
                  </motion.button>
                </div>
              </FadeIn>
            </motion.div>
          )}

          {/* ─── DIRECT INQUIRY ─── */}
          {phase === "direct-inquiry" && (
            <motion.div key={`direct-${lang}`} {...fadeWrap} className="flex flex-col items-center text-center max-w-sm mx-auto w-full">
              <FadeIn delay={0.1}>
                <h2
                  className="font-display text-2xl sm:text-3xl md:text-4xl tracking-tight leading-[1.08] mb-3"
                  style={{ color: "hsl(var(--concierge-ivory))" }}
                >
                  {l.directHeadline}
                </h2>
                <p className="font-body text-[12px] tracking-[0.12em] mb-10" style={{ color: "hsl(var(--concierge-ivory) / 0.4)" }}>
                  {l.directSub}
                </p>
              </FadeIn>
              <FadeIn delay={0.3}>
                <div className="w-full space-y-5">
                  <div className="text-left">
                    <label className="text-[9px] tracking-[0.4em] uppercase mb-2 block font-body" style={{ color: "hsl(var(--concierge-ivory) / 0.35)" }}>
                      {l.directName}
                    </label>
                    <input
                      value={directForm.name}
                      onChange={(e) => setDirectForm(f => ({ ...f, name: e.target.value }))}
                      className="w-full bg-transparent py-3 text-[13px] sm:text-sm font-body tracking-wide focus:outline-none"
                      style={{ color: "hsl(var(--concierge-ivory))", borderBottom: "1px solid hsl(var(--concierge-border))" }}
                      placeholder={l.directPlaceholderName}
                    />
                  </div>
                  <div className="text-left">
                    <label className="text-[9px] tracking-[0.4em] uppercase mb-2 block font-body" style={{ color: "hsl(var(--concierge-ivory) / 0.35)" }}>
                      {l.directEmail}
                    </label>
                    <input
                      type="email"
                      value={directForm.email}
                      onChange={(e) => setDirectForm(f => ({ ...f, email: e.target.value }))}
                      className="w-full bg-transparent py-3 text-[13px] sm:text-sm font-body tracking-wide focus:outline-none"
                      style={{ color: "hsl(var(--concierge-ivory))", borderBottom: "1px solid hsl(var(--concierge-border))" }}
                      placeholder={l.directPlaceholderEmail}
                    />
                  </div>
                  <div className="text-left">
                    <label className="text-[9px] tracking-[0.4em] uppercase mb-2 block font-body" style={{ color: "hsl(var(--concierge-ivory) / 0.35)" }}>
                      {l.directCompany}
                    </label>
                    <input
                      value={directForm.company}
                      onChange={(e) => setDirectForm(f => ({ ...f, company: e.target.value }))}
                      className="w-full bg-transparent py-3 text-[13px] sm:text-sm font-body tracking-wide focus:outline-none"
                      style={{ color: "hsl(var(--concierge-ivory))", borderBottom: "1px solid hsl(var(--concierge-border))" }}
                      placeholder={l.directPlaceholderCompany}
                    />
                  </div>
                  <div className="text-left">
                    <label className="text-[9px] tracking-[0.4em] uppercase mb-2 block font-body" style={{ color: "hsl(var(--concierge-ivory) / 0.35)" }}>
                      {l.directType}
                    </label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {l.directTypes.map((typ) => (
                        <button
                          key={typ}
                          onClick={() => setDirectForm(f => ({ ...f, type: typ }))}
                          className="px-4 py-2 text-[11px] tracking-[0.1em] font-body transition-all duration-500"
                          style={{
                            color: directForm.type === typ ? "hsl(var(--concierge-ivory) / 0.9)" : "hsl(var(--concierge-ivory) / 0.35)",
                            border: `1px solid ${directForm.type === typ ? "hsl(var(--concierge-ivory) / 0.3)" : "hsl(var(--concierge-border))"}`,
                            background: directForm.type === typ ? "hsl(var(--concierge-ivory) / 0.05)" : "transparent",
                          }}
                        >
                          {typ}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="text-left">
                    <label className="text-[9px] tracking-[0.4em] uppercase mb-2 block font-body" style={{ color: "hsl(var(--concierge-ivory) / 0.35)" }}>
                      {l.directMessage}
                    </label>
                    <textarea
                      value={directForm.message}
                      onChange={(e) => setDirectForm(f => ({ ...f, message: e.target.value }))}
                      rows={4}
                      className="w-full bg-transparent py-3 text-[13px] sm:text-sm font-body tracking-wide focus:outline-none resize-none"
                      style={{ color: "hsl(var(--concierge-ivory))", borderBottom: "1px solid hsl(var(--concierge-border))" }}
                      placeholder={l.directPlaceholderMessage}
                    />
                  </div>
                  <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6, duration: 0.6 }}
                    onClick={handleDirectSubmit}
                    disabled={!directForm.name.trim() || !directForm.email.trim() || !directForm.message.trim() || submitting}
                    className="concierge-btn-wide mt-4 text-center disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <span className="text-[11px] tracking-[0.3em] uppercase font-body">
                      {submitting ? l.directSending : l.directSubmit}
                    </span>
                  </motion.button>
                </div>
              </FadeIn>
            </motion.div>
          )}

          {/* ─── DIRECT RESPONSE (AI) ─── */}
          {phase === "direct-response" && (
            <motion.div key="direct-response" {...fadeWrap} className="flex flex-col items-center text-center max-w-md mx-auto w-full">
              <FadeIn delay={0.2}>
                <p className="font-display text-xl sm:text-2xl md:text-3xl tracking-tight leading-[1.3] italic mb-8" style={{ color: "hsl(var(--concierge-ivory) / 0.85)" }}>
                  {directAiResponse || (lang === "de" ? "Deine Anfrage ist eingegangen." : "Your request has been received.")}
                </p>
              </FadeIn>
              <FadeIn delay={1}>
                <p className="font-body text-[11px] tracking-[0.15em] uppercase" style={{ color: "hsl(var(--concierge-bronze) / 0.45)" }}>
                  {lang === "de" ? "Du hörst von uns." : "You'll hear from us."}
                </p>
              </FadeIn>

              {/* Explore links */}
              <FadeIn delay={1.8}>
                <div className="mt-14 w-full">
                  <p className="font-body text-[10px] tracking-[0.4em] uppercase mb-6" style={{ color: "hsl(var(--concierge-ivory) / 0.25)" }}>
                    {lang === "de" ? "Schau dich gern ein wenig um" : "Feel free to explore"}
                  </p>
                  <div className="flex flex-col gap-2.5 max-w-xs mx-auto">
                    {[
                      { label: lang === "de" ? "Das Gefühl" : "The Feeling", url: "https://rich.rebellemedia.de" },
                      { label: lang === "de" ? "Die Ästhetik" : "The Aesthetic", url: "https://feel.rebellemedia.de" },
                      { label: lang === "de" ? "Die Ergebnisse" : "The Results", url: "https://proof.rebellemedia.de" },
                      { label: lang === "de" ? "Die Struktur" : "The Structure", url: "https://quiet.rebellemedia.de" },
                    ].map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-3 text-[11px] sm:text-[12px] tracking-[0.15em] font-body transition-all duration-700 hover:tracking-[0.25em]"
                        style={{ color: "hsl(var(--concierge-ivory) / 0.35)", borderBottom: "1px solid hsl(var(--concierge-border))" }}
                      >
                        {link.label} →
                      </a>
                    ))}
                  </div>
                </div>
              </FadeIn>

              {/* Follow-up */}
              <FadeIn delay={2.6}>
                <button
                  onClick={() => {
                    setSubmitting(false);
                    setDirectAiResponse("");
                    setHistory([]);
                    setPhase("screen1");
                  }}
                  className="mt-10 font-body text-[10px] tracking-[0.3em] uppercase transition-all duration-700 hover:tracking-[0.4em]"
                  style={{ color: "hsl(var(--concierge-ivory) / 0.2)" }}
                >
                  {lang === "de" ? "Kann ich noch anders helfen?" : "Can I help with anything else?"}
                </button>
              </FadeIn>
            </motion.div>
          )}

          {phase === "success" && (
            <motion.div key="success" {...fadeWrap} className="flex flex-col items-center text-center max-w-md mx-auto">
              <FadeIn delay={0.1}>
                <p className="font-display text-2xl sm:text-3xl md:text-4xl tracking-tight leading-[1.15] mb-4" style={{ color: "hsl(var(--concierge-ivory))" }}>
                  {l.success}
                </p>
              </FadeIn>
              <FadeIn delay={0.8}>
                <p className="font-body text-[12px] tracking-[0.15em] uppercase" style={{ color: "hsl(var(--concierge-bronze) / 0.5)" }}>
                  {l.successSub}
                </p>
              </FadeIn>
            </motion.div>
          )}

        </AnimatePresence>

        {/* Footer */}
        <AnimatePresence>
          {!["dark", "teaser", "exit-rich", "exit-feel", "exit-proof", "exit-mid", "exit-low"].includes(phase) && (
            <motion.p
              key="footer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ delay: 2, duration: 1 }}
              className="absolute bottom-8 sm:bottom-10 text-[8px] sm:text-[9px] tracking-[0.5em] uppercase font-body"
              style={{ color: "hsl(var(--concierge-bronze) / 0.3)" }}
            >
              RE:BELLE CONCIERGE™
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Concierge;
