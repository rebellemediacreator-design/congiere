import { useMemo, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

type Step = 1 | 2 | 3;

type Need =
  | "content"
  | "briefing"
  | "diagnosis"
  | "brand"
  | "unsure"
  | "";

type Momentum = "today" | "soon" | "research" | "";

interface Answers {
  need: Need;
  momentum: Momentum;
}

const EMPTY: Answers = { need: "", momentum: "" };

const needOptions: { value: Need; label: string; sub: string }[] = [
  {
    value: "content",
    label: "Ich brauche sofort Content-Ideen",
    sub: "Prompts, Keywords, Vorlagen – schnell, direkt, ohne Leerlauf.",
  },
  {
    value: "briefing",
    label: "Meine KI klingt nach allen – nur nicht nach mir",
    sub: "Dein Business, deine Sprache, dein Kontext. Endlich sauber gebrieft.",
  },
  {
    value: "diagnosis",
    label: "Mein Marketing ist ein Flickenteppich",
    sub: "Diagnose, Prioritäten, Roadmap. Nicht mehr raten, sondern handeln.",
  },
  {
    value: "brand",
    label: "Ich brauche etwas Größeres als ein Tool",
    sub: "Positionierung, Story, Struktur, Auftritt – mit echtem Blick von außen.",
  },
  {
    value: "unsure",
    label: "Ich weiß nur: so wie jetzt nicht mehr",
    sub: "Dann sortieren wir zuerst. Kein Produkt-Roulette.",
  },
];

const momentumOptions: { value: Momentum; label: string }[] = [
  { value: "today", label: "Ich will heute loslegen" },
  { value: "soon", label: "In den nächsten Wochen" },
  { value: "research", label: "Ich schaue gerade, was passt" },
];

const recommendationMap: Record<Need, {
  eyebrow: string;
  title: string;
  text: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
}> = {
  content: {
    eyebrow: "Empfehlung",
    title: "Starte mit 100 Kreativ-Prompts.",
    text: "Wenn dir Ideen, Hooks und Content-Struktur fehlen, brauchst du nicht noch mehr Druck. Du brauchst Material, das sofort zündet.",
    primaryLabel: "Zu kreative-prompts",
    primaryHref: "https://kreative-prompts.rebellemedia.de/",
    secondaryLabel: "Danach AEROX ansehen",
    secondaryHref: "https://aerox-landing.rebellemedia.de/",
  },
  briefing: {
    eyebrow: "Empfehlung",
    title: "Dann fehlt deiner KI dein Business-Briefing.",
    text: "KI ist nicht dumm. Sie ist nur blind für dein Geschäft, solange du ihr nichts gibst, worauf sie sauber denken kann.",
    primaryLabel: "Zu KI kennt dein Business nicht",
    primaryHref: "https://ki-kennt-dein-business-nicht.rebellemedia.de/",
    secondaryLabel: "Prompts als Ergänzung",
    secondaryHref: "https://kreative-prompts.rebellemedia.de/",
  },
  diagnosis: {
    eyebrow: "Empfehlung",
    title: "Du brauchst zuerst Diagnose. Dann Dynamik.",
    text: "Wenn alles gleichzeitig wichtig wirkt, ist nicht Motivation dein Problem. Sondern fehlende Reihenfolge. Genau dafür ist AEROX da.",
    primaryLabel: "Zu AEROX",
    primaryHref: "https://aerox-landing.rebellemedia.de/",
    secondaryLabel: "Business-Briefing ansehen",
    secondaryHref: "https://ki-kennt-dein-business-nicht.rebellemedia.de/",
  },
  brand: {
    eyebrow: "Empfehlung",
    title: "Das ist kein Template-Thema mehr.",
    text: "Wenn Marke, Angebot und Auftritt gleichzeitig wackeln, brauchst du keinen Prompt. Du brauchst Führung mit Blick aufs Ganze.",
    primaryLabel: "Zum Concierge",
    primaryHref: "/concierge",
    secondaryLabel: "Studio ansehen",
    secondaryHref: "https://rebellemedia.de/",
  },
  unsure: {
    eyebrow: "Empfehlung",
    title: "Dann fang nicht beim Produkt an. Fang bei Klarheit an.",
    text: "Unsicherheit ist oft nur ein Zeichen dafür, dass dir noch niemand die richtige Reihenfolge gezeigt hat.",
    primaryLabel: "Zum Concierge",
    primaryHref: "/concierge",
    secondaryLabel: "AEROX ansehen",
    secondaryHref: "https://aerox-landing.rebellemedia.de/",
  },
  "": {
    eyebrow: "Empfehlung",
    title: "Wähl zuerst dein eigentliches Problem.",
    text: "Dann wird aus Suchen Führung.",
    primaryLabel: "",
    primaryHref: "#",
    secondaryLabel: "",
    secondaryHref: "#",
  },
};

const OptionButton = ({
  label,
  sub,
  selected,
  onClick,
}: {
  label: string;
  sub?: string;
  selected: boolean;
  onClick: () => void;
}) => (
  <button
    onClick={onClick}
    className={`w-full text-left px-5 py-4 border transition-all duration-700 ${
      selected
        ? "border-foreground/40 bg-foreground/[0.05] text-foreground"
        : "border-border/30 text-muted-foreground/85 hover:border-border/60 hover:text-foreground/90"
    }`}
  >
    <div className="text-[13px] sm:text-sm tracking-wide leading-relaxed">{label}</div>
    {sub ? <div className="mt-2 text-xs leading-relaxed text-muted-foreground/70">{sub}</div> : null}
  </button>
);

const StepIndicator = ({ current, total }: { current: number; total: number }) => (
  <div className="flex gap-2 mb-10">
    {Array.from({ length: total }, (_, i) => (
      <div
        key={i}
        className={`h-[1px] flex-1 transition-all duration-1000 ${
          i < current ? "bg-foreground/40" : "bg-border/40"
        }`}
      />
    ))}
  </div>
);

const StepQuestion = ({ children }: { children: React.ReactNode }) => (
  <h3 className="font-display text-xl sm:text-2xl tracking-tight mb-8 sm:mb-10 text-foreground/90">
    {children}
  </h3>
);

interface ConciergePanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ConciergePanel = ({ open, onOpenChange }: ConciergePanelProps) => {
  const [step, setStep] = useState<Step>(1);
  const [answers, setAnswers] = useState<Answers>(EMPTY);

  const reset = useCallback(() => {
    setStep(1);
    setAnswers(EMPTY);
  }, []);

  const handleClose = useCallback(
    (v: boolean) => {
      onOpenChange(v);
      if (!v) setTimeout(reset, 350);
    },
    [onOpenChange, reset]
  );

  const recommendation = useMemo(() => recommendationMap[answers.need], [answers.need]);

  const fadeVariants = {
    initial: { opacity: 0, y: 12 },
    animate: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.45, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] },
    },
    exit: { opacity: 0, y: -8, transition: { duration: 0.25 } },
  };

  return (
    <Sheet open={open} onOpenChange={handleClose}>
      <SheetContent
        side="right"
        className="w-full sm:w-[460px] sm:max-w-[460px] bg-background border-l border-border/20 p-0 overflow-y-auto [&>button]:top-6 [&>button]:right-6"
      >
        <SheetTitle className="sr-only">RE:BELLE™ Concierge</SheetTitle>
        <div className="px-8 sm:px-10 py-10 sm:py-14 min-h-full flex flex-col">
          <div className="mb-8 sm:mb-12">
            <p className="text-[9px] tracking-[0.5em] uppercase text-muted-foreground/60 mb-3">
              RE:BELLE™ Concierge
            </p>
            <p className="text-[13px] text-muted-foreground/72 leading-relaxed">
              Kein Katalog. Keine Zufallsklicks.
              <br />
              Ich sortiere dich in den richtigen Einstieg.
            </p>
          </div>

          <StepIndicator current={step} total={3} />

          <div className="flex-1">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div key="step1" {...fadeVariants}>
                  <StepQuestion>Was brauchst du gerade wirklich?</StepQuestion>
                  <div className="space-y-3">
                    {needOptions.map((opt) => (
                      <OptionButton
                        key={opt.value}
                        label={opt.label}
                        sub={opt.sub}
                        selected={answers.need === opt.value}
                        onClick={() => {
                          setAnswers((prev) => ({ ...prev, need: opt.value }));
                          setTimeout(() => setStep(2), 220);
                        }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div key="step2" {...fadeVariants}>
                  <StepQuestion>Wie nah ist das an einer Entscheidung?</StepQuestion>
                  <div className="space-y-3">
                    {momentumOptions.map((opt) => (
                      <OptionButton
                        key={opt.value}
                        label={opt.label}
                        selected={answers.momentum === opt.value}
                        onClick={() => {
                          setAnswers((prev) => ({ ...prev, momentum: opt.value }));
                          setTimeout(() => setStep(3), 220);
                        }}
                      />
                    ))}
                  </div>
                  <button
                    onClick={() => setStep(1)}
                    className="mt-8 text-[11px] tracking-[0.2em] uppercase text-muted-foreground/50 hover:text-muted-foreground/80 transition-colors duration-700"
                  >
                    ← Zurück
                  </button>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div key="step3" {...fadeVariants}>
                  <div className="border border-border/30 bg-foreground/[0.03] p-6 sm:p-7">
                    <p className="text-[10px] tracking-[0.35em] uppercase text-muted-foreground/55 mb-4">
                      {recommendation.eyebrow}
                    </p>
                    <h3 className="font-display text-2xl sm:text-3xl leading-tight text-foreground/92 mb-5">
                      {recommendation.title}
                    </h3>
                    <p className="text-sm leading-[1.9] text-muted-foreground/78 mb-7">
                      {recommendation.text}
                    </p>

                    {answers.momentum === "today" ? (
                      <p className="text-xs leading-[1.8] text-foreground/70 mb-6 border-l border-foreground/20 pl-4">
                        Du willst heute loslegen. Dann nimm nicht zehn Tabs. Nimm den einen Einstieg, der dein eigentliches Problem zuerst löst.
                      </p>
                    ) : null}

                    <div className="grid gap-3">
                      <a
                        href={recommendation.primaryHref}
                        target={recommendation.primaryHref.startsWith("http") ? "_blank" : undefined}
                        rel={recommendation.primaryHref.startsWith("http") ? "noopener noreferrer" : undefined}
                        className="text-center text-[11px] sm:text-xs tracking-[0.28em] uppercase rounded-full px-6 py-4 border border-foreground/30 bg-foreground text-background hover:opacity-90 transition-opacity"
                      >
                        {recommendation.primaryLabel}
                      </a>
                      <a
                        href={recommendation.secondaryHref}
                        target={recommendation.secondaryHref.startsWith("http") ? "_blank" : undefined}
                        rel={recommendation.secondaryHref.startsWith("http") ? "noopener noreferrer" : undefined}
                        className="text-center text-[11px] sm:text-xs tracking-[0.28em] uppercase rounded-full px-6 py-4 border border-border/50 text-foreground/84 hover:bg-foreground hover:text-background transition-colors"
                      >
                        {recommendation.secondaryLabel}
                      </a>
                    </div>
                  </div>

                  <div className="mt-8 grid gap-3 text-sm text-muted-foreground/72 leading-[1.85]">
                    <p>Du willst lieber direkt sprechen statt klicken? Dann geh in den Concierge und sag klar, was gerade brennt.</p>
                    <a
                      href="/concierge"
                      className="text-[11px] tracking-[0.28em] uppercase text-foreground/75 hover:text-foreground transition-colors"
                    >
                      Zum persönlichen Concierge →
                    </a>
                  </div>

                  <div className="mt-8 flex items-center justify-between gap-4">
                    <button
                      onClick={() => setStep(2)}
                      className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground/50 hover:text-muted-foreground/80 transition-colors duration-700"
                    >
                      ← Zurück
                    </button>
                    <button
                      onClick={reset}
                      className="text-[11px] tracking-[0.2em] uppercase text-muted-foreground/50 hover:text-muted-foreground/80 transition-colors duration-700"
                    >
                      Neu wählen
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default ConciergePanel;
