import React from 'react';
import { motion } from 'framer-motion';

export default function MaskedReveal({
  children,
  delay = 0,
  duration = 0.65,
  className = '',
  as = 'div',
}) {
  const Tag = motion[as] || motion.div;

  return (
    <div className={`overflow-hidden ${className}`}>
      <Tag
        initial={{ y: '100%', opacity: 0 }}
        whileInView={{ y: '0%', opacity: 1 }}
        viewport={{ once: true, amount: 'some' }}
        transition={{
          duration,
          delay,
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {children}
      </Tag>
    </div>
  );
}
