import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

interface ScrollTransitionProps {
  image: string;
  direction?: "left" | "right";
}

const ScrollTransition = ({ image, direction = "left" }: ScrollTransitionProps) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const scale = useTransform(scrollYProgress, [0.15, 0.42, 0.58, 0.85], [0.65, 1.02, 1.02, 0.65]);
  const opacity = useTransform(scrollYProgress, [0.1, 0.32, 0.68, 0.9], [0, 1, 1, 0]);
  const x = useTransform(
    scrollYProgress,
    [0.1, 0.5, 0.9],
    direction === "left" ? ["10%", "0%", "-10%"] : ["-10%", "0%", "10%"]
  );
  const borderRadius = useTransform(scrollYProgress, [0.15, 0.4, 0.6, 0.85], ["12px", "4px", "4px", "12px"]);

  return (
    <div ref={ref} className="relative h-[90vh] sm:h-[110vh] md:h-[120vh]">
      <div className="sticky top-0 h-screen flex items-center justify-center overflow-hidden">
        <motion.div
          style={{ scale, opacity, x, borderRadius }}
          className="w-[82vw] sm:w-[65vw] md:w-[48vw] max-w-[600px] aspect-[3/4] overflow-hidden shadow-2xl"
        >
          <img
            src={image}
            alt=""
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </motion.div>
      </div>
    </div>
  );
};

export default ScrollTransition;
