import Reveal from "./Reveal";

const StudioFooter = () => (
  <footer className="py-32 sm:py-40 md:py-56">
    <div className="px-8 sm:px-10 text-center mx-auto">
      <Reveal>
        <p className="text-muted-foreground/70 text-sm sm:text-base leading-relaxed mb-10">
          🖤 Nicht alles ist sichtbar.
          <br />
          Aber alles ist real.
        </p>
        <p className="text-[9px] tracking-[0.5em] uppercase text-muted-foreground/55 mb-4">
          RE:BELLE™ Media
        </p>
        <p className="font-display italic text-[13px] sm:text-sm text-muted-foreground/55">
          The Art of Feeling. Amplified.
        </p>
      </Reveal>
    </div>
  </footer>
);

export default StudioFooter;
