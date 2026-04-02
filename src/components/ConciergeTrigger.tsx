import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface ConciergeTriggerProps {
  onClick: () => void;
}

const ConciergeTrigger = ({ onClick }: ConciergeTriggerProps) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          onClick={onClick}
          className="fixed bottom-8 right-8 z-40 text-[9px] tracking-[0.4em] uppercase text-muted-foreground/60 hover:text-foreground/80 border border-border/30 hover:border-border/60 bg-background/90 backdrop-blur-sm px-5 py-3 transition-all duration-700"
        >
          Concierge
        </motion.button>
      )}
    </AnimatePresence>
  );
};

export default ConciergeTrigger;
