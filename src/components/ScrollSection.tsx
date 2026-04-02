import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

interface ScrollSectionProps {
  id?: string;
  children: React.ReactNode;
  direction?: "left" | "right" | "none";
}

const ScrollSection = ({ id, children, direction = "none" }: ScrollSectionProps) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const xValue =
    direction === "left"
      ? ["-6%", "0%", "4%"]
      : direction === "right"
      ? ["6%", "0%", "-4%"]
      : ["0%", "0%", "0%"];

  const x = useTransform(scrollYProgress, [0.05, 0.35, 0.95], xValue);
  const opacity = useTransform(scrollYProgress, [0.05, 0.2, 0.85, 1], [0, 1, 1, 0]);

  return (
    <section id={id} ref={ref} className="py-24 sm:py-32 md:py-48">
      <motion.div
        style={{ x, opacity }}
        className="px-7 sm:px-10 md:px-0 max-w-[24rem] md:max-w-md mx-auto"
      >
        {children}
      </motion.div>
    </section>
  );
};

export default ScrollSection;
