import { useState } from "react";
import { motion } from "framer-motion";
import ConciergePanel from "../components/ConciergePanel";
import ConciergeTrigger from "../components/ConciergeTrigger";

type Project = {
  title: string;
  eyebrow: string;
  description: string;
  href: string;
  cta: string;
  fit: string;
};

const projects: Project[] = [
  {
    title: "100 Kreativ-Prompts",
    eyebrow: "Sofort starten",
    description:
      "Für alle, die nicht mehr auf Ideen warten wollen. Prompts, Keywords, Canva und MidJourney – damit Content nicht länger an Leere scheitert.",
    href: "https://kreative-prompts.rebellemedia.de/",
    cta: "Prompts ansehen",
    fit: "Wenn dir Output fehlt.",
  },
  {
    title: "KI kennt dein Business nicht.",
    eyebrow: "Kontext statt Copy-Paste",
    description:
      "Das Briefing-System für Unternehmer:innen, die genug haben von generischen KI-Antworten und endlich Ergebnisse wollen, die nach ihnen klingen.",
    href: "https://ki-kennt-dein-business-nicht.rebellemedia.de/",
    cta: "Business-Briefing ansehen",
    fit: "Wenn KI an dir vorbeischreibt.",
  },
  {
    title: "AEROX",
    eyebrow: "Diagnose vor Aktion",
    description:
      "Das System gegen Marketing-Chaos. Analyse, Prioritäten und Roadmap – damit du nicht mehr alles gleichzeitig anfängst und nichts sauber zu Ende führst.",
    href: "https://aerox-landing.rebellemedia.de/",
    cta: "AEROX öffnen",
    fit: "Wenn dir Reihenfolge fehlt.",
  },
];

const routes = [
  {
    title: "Ich brauche jetzt Ideen.",
    text: "Dann fang nicht bei Strategie-Folien an. Fang bei Material an, das sofort nutzbar ist.",
    target: "100 Kreativ-Prompts",
  },
  {
    title: "Meine KI klingt nicht nach mir.",
    text: "Dann fehlt nicht Talent. Dann fehlt Kontext.",
    target: "KI kennt dein Business nicht.",
  },
  {
    title: "Mein Marketing ist unruhig.",
    text: "Dann brauchst du keine Motivation. Du brauchst Diagnose und Prioritäten.",
    target: "AEROX",
  },
];

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] },
};

const Index = () => {
  const [conciergeOpen, setConciergeOpen] = useState(false);

  return (
    <main className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <ConciergePanel open={conciergeOpen} onOpenChange={setConciergeOpen} />
      <ConciergeTrigger onClick={() => setConciergeOpen(true)} />

      <section className="relative px-6 sm:px-10 lg:px-16 py-12 sm:py-16 border-b border-border/40">
        <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_top,_rgba(22,22,22,0.05),_transparent_45%),radial-gradient(circle_at_bottom_right,_rgba(0,0,0,0.04),_transparent_38%)]" />
        <div className="relative max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col gap-10 lg:grid lg:grid-cols-[1.1fr_0.9fr] lg:gap-12 lg:items-end"
          >
            <div>
              <p className="text-[10px] tracking-[0.45em] uppercase text-muted-foreground/65 mb-6">
                🖤 RE:BELLE™ Media · Digital Concierge
              </p>
              <h1 className="font-display text-[clamp(3rem,9vw,7rem)] leading-[0.92] tracking-[-0.04em] text-foreground/96 max-w-4xl">
                Das hier ist
                <br />
                nicht einfach
                <br />
                eine ZIP.
              </h1>
              <p className="mt-8 max-w-2xl text-base sm:text-lg leading-[2] text-muted-foreground/82">
                Das hier ist dein Concierge. Kein Dateifriedhof. Kein nervöses Herumklicken.
                Sondern ein Einstiegssystem, das Menschen dahin führt, wo ihr echtes Problem
                zuerst gelöst wird.
              </p>
            </div>

            <div className="border border-border/45 bg-card/45 backdrop-blur-sm p-6 sm:p-8 lg:mb-1">
              <p className="text-[10px] tracking-[0.35em] uppercase text-muted-foreground/60 mb-5">
                Was dieser Einstieg jetzt macht
              </p>
              <div className="space-y-5 text-sm sm:text-[15px] leading-[1.9] text-foreground/82">
                <p>Er sortiert zwischen Inspiration, Kontext, Diagnose und echtem Concierge-Zugang.</p>
                <p>Er verkauft nicht alles gleichzeitig. Er zeigt zuerst den richtigen nächsten Schritt.</p>
                <p className="text-muted-foreground/72">Genau da wird aus einem Download Führung. Und aus Interesse eine Entscheidung.</p>
              </div>
              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => setConciergeOpen(true)}
                  className="text-[11px] sm:text-xs tracking-[0.28em] uppercase rounded-full px-6 py-4 border border-foreground/30 bg-foreground text-background hover:opacity-90 transition-opacity"
                >
                  Concierge öffnen
                </button>
                <a
                  href="/concierge"
                  className="text-center text-[11px] sm:text-xs tracking-[0.28em] uppercase rounded-full px-6 py-4 border border-border/50 text-foreground/84 hover:bg-foreground hover:text-background transition-colors"
                >
                  Persönlicher Zugang
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="px-6 sm:px-10 lg:px-16 py-16 sm:py-24">
        <div className="max-w-6xl mx-auto">
          <motion.div {...fadeUp}>
            <p className="text-[10px] tracking-[0.42em] uppercase text-muted-foreground/60 mb-5">
              Drei Projekte. Drei Einstiege.
            </p>
            <h2 className="font-display text-3xl sm:text-5xl leading-tight tracking-[-0.03em] max-w-3xl">
              Nicht alles gehört zu allen.
              <br />
              Aber alles braucht die richtige Reihenfolge.
            </h2>
          </motion.div>

          <div className="grid gap-5 lg:grid-cols-3 mt-10 sm:mt-14">
            {projects.map((project, index) => (
              <motion.article
                key={project.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.65, delay: index * 0.08 }}
                className="group border border-border/45 bg-card/40 p-6 sm:p-7 flex flex-col min-h-[360px]"
              >
                <p className="text-[10px] tracking-[0.38em] uppercase text-muted-foreground/58 mb-6">
                  {project.eyebrow}
                </p>
                <h3 className="font-display text-2xl sm:text-[2rem] leading-tight tracking-[-0.03em] text-foreground/92">
                  {project.title}
                </h3>
                <p className="mt-5 text-sm sm:text-[15px] leading-[1.95] text-muted-foreground/78 flex-1">
                  {project.description}
                </p>
                <div className="pt-8 mt-8 border-t border-border/35 flex items-center justify-between gap-4">
                  <span className="text-xs text-foreground/65 italic">{project.fit}</span>
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] tracking-[0.25em] uppercase text-foreground/78 group-hover:text-foreground transition-colors"
                  >
                    {project.cta} →
                  </a>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 sm:px-10 lg:px-16 py-16 sm:py-24 border-y border-border/40 bg-card/25">
        <div className="max-w-6xl mx-auto grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14 items-start">
          <motion.div {...fadeUp}>
            <p className="text-[10px] tracking-[0.42em] uppercase text-muted-foreground/60 mb-5">
              Entscheidungslogik
            </p>
            <h2 className="font-display text-3xl sm:text-5xl leading-tight tracking-[-0.03em]">
              Der Concierge
              <br />
              entscheidet nicht für dich.
              <br />
              Er sortiert dich.
            </h2>
          </motion.div>

          <div className="grid gap-4">
            {routes.map((route, index) => (
              <motion.div
                key={route.title}
                initial={{ opacity: 0, x: 24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: index * 0.07 }}
                className="border border-border/45 bg-background/65 p-5 sm:p-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div>
                    <h3 className="font-display text-2xl leading-tight tracking-[-0.02em] text-foreground/92">
                      {route.title}
                    </h3>
                    <p className="mt-3 text-sm sm:text-[15px] leading-[1.9] text-muted-foreground/78 max-w-2xl">
                      {route.text}
                    </p>
                  </div>
                  <span className="text-[11px] tracking-[0.28em] uppercase text-muted-foreground/55 whitespace-nowrap">
                    {route.target}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 sm:px-10 lg:px-16 py-16 sm:py-24">
        <div className="max-w-6xl mx-auto grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <motion.div {...fadeUp}>
            <p className="text-[10px] tracking-[0.42em] uppercase text-muted-foreground/60 mb-5">
              Letzter Satz, damit es sitzt
            </p>
            <h2 className="font-display text-3xl sm:text-5xl leading-tight tracking-[-0.03em] max-w-4xl">
              Die meisten ZIPs liefern Dateien.
              <br />
              Diese hier liefert Richtung.
            </h2>
            <p className="mt-6 max-w-2xl text-base leading-[2] text-muted-foreground/78">
              Genau deshalb bleibt man nicht irgendwo hängen. Man landet dort,
              wo aus Überforderung ein nächster Schritt wird.
            </p>
          </motion.div>
          <motion.div {...fadeUp} className="flex flex-col sm:flex-row gap-3 lg:justify-end">
            <button
              onClick={() => setConciergeOpen(true)}
              className="text-[11px] sm:text-xs tracking-[0.28em] uppercase rounded-full px-6 py-4 border border-foreground/30 bg-foreground text-background hover:opacity-90 transition-opacity"
            >
              Jetzt sortieren lassen
            </button>
            <a
              href="https://rebellemedia.de/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-center text-[11px] sm:text-xs tracking-[0.28em] uppercase rounded-full px-6 py-4 border border-border/50 text-foreground/84 hover:bg-foreground hover:text-background transition-colors"
            >
              Studio ansehen
            </a>
          </motion.div>
        </div>
      </section>
    </main>
  );
};

export default Index;
