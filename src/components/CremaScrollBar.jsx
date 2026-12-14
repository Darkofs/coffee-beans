import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

export default function CremaScrollBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <div className="fixed top-0 left-0 right-0 z-[70] h-[3px] bg-[#2E1B12]/70 pointer-events-none">
      <motion.div
        className="h-full origin-left bg-gradient-to-r from-[#8D611B] via-[#D4AF37] to-[#F3E5AB] shadow-[0_0_12px_rgba(212,175,55,0.85)]"
        style={{ scaleX }}
      />
    </div>
  );
}
