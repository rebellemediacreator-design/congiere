import Reveal from "./Reveal";
import { motion } from "framer-motion";

interface StudioPromptProps {
  text?: string;
}

const StudioPrompt = ({ text = "Weiter ↓" }: StudioPromptProps) => {
  const hasArrow = text.includes("↓");
  const label = text.replace(" ↓", "").replace("↓", "");

  return (
    <div className="py-10 sm:py-14 md:py-18">
      <Reveal>
        <div className="flex flex-col items-center gap-3">
          <p className="text-center text-[10px] sm:text-[11px] tracking-[0.35em] uppercase text-muted-foreground/65">
            {label}
          </p>
          {hasArrow && (
            <motion.span
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              className="text-[12px] text-muted-foreground/60"
            >
              ↓
            </motion.span>
          )}
        </div>
      </Reveal>
    </div>
  );
};

export default StudioPrompt;
