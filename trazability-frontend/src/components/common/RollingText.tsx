import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

type Direction = 'up' | 'left';

interface RollingTextProps {
  words: string[];
  interval?: number;
  className?: string;
}

const directionVariants: Record<Direction, {
  initial: Record<string, string | number>;
  exit: Record<string, string | number>;
}> = {
  up: {
    initial: { y: '100%', x: '0%', opacity: 0 },
    exit: { y: '-100%', x: '0%', opacity: 0 },
  },
  left: {
    initial: { x: '60%', y: '0%', opacity: 0 },
    exit: { x: '-60%', y: '0%', opacity: 0 },
  },
};

const wordColors = [
  '#f87171', // red-400
  '#fb923c', // orange-400
  '#fbbf24', // amber-400
  '#a3e635', // lime-400
  '#4ade80', // green-400
];

export default function RollingText({ words, interval = 2500, className = '' }: RollingTextProps) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<Direction>('up');
  const [isHovered, setIsHovered] = useState(false);

  const advance = useCallback(() => {
    setDirection(Math.random() > 0.5 ? 'up' : 'left');
    setIndex((prev) => (prev + 1) % words.length);
  }, [words.length]);

  useEffect(() => {
    if (isHovered) return;
    const timer = setInterval(advance, interval);
    return () => clearInterval(timer);
  }, [advance, interval, isHovered]);

  useEffect(() => {
    if (!isHovered) return;
    advance();
    const timer = setInterval(advance, 800);
    return () => clearInterval(timer);
  }, [isHovered, advance]);

  const vars = directionVariants[direction];

  return (
    <motion.span
      className={`relative inline-flex overflow-hidden cursor-pointer ${className}`}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileHover={{ scale: 1.05 }}
      style={{ color: wordColors[index % wordColors.length] }}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={`${words[index]}-${direction}`}
          initial={{ ...vars.initial, filter: 'blur(4px)' }}
          animate={{ y: 0, x: '0%', opacity: 1, filter: 'blur(0px)' }}
          exit={{ ...vars.exit, filter: 'blur(4px)' }}
          transition={{
            duration: isHovered ? 0.3 : 0.5,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="inline-block"
        >
          {words[index]}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}
