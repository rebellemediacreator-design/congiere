import { useState, useEffect } from "react";

const navItems = [
  { label: "Studio", href: "#was-du-brauchst" },
  { label: "Wir", href: "#wer-wir-sind" },
  { label: "Arbeit", href: "#mit-wem" },
  { label: "Projekte", href: "#projekte" },
  { label: "Kontakt", href: "#kontakt" },
];

const StudioHeader = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-[1.2s] ${
        scrolled ? "bg-background/80 backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <div className="px-6 sm:px-10 md:px-12 flex items-center justify-between py-5 sm:py-6 md:py-8 max-w-5xl mx-auto">
        <a
          href="#intro"
          className="font-display tracking-[0.4em] uppercase text-muted-foreground/75 hover:text-foreground/90 transition-all duration-[1s] flex items-baseline gap-1"
        >
          <span className="text-[10px]">🖤 RE:BELLE™</span>
          <span className="text-[13px] font-medium">Media</span>
        </a>
        <nav className="hidden md:flex items-center gap-12">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-[10px] tracking-[0.3em] uppercase text-muted-foreground/65 hover:text-foreground/80 transition-all duration-[1s]"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
};

export default StudioHeader;
