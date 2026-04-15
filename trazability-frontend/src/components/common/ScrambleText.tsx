import { useState, useEffect, useRef } from 'react';

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&*!?<>';

interface ScrambleTextProps {
  text: string;
  trigger?: boolean;
  duration?: number;
  className?: string;
  style?: React.CSSProperties;
}

export default function ScrambleText({
  text,
  trigger = true,
  duration = 1500,
  className = '',
  style,
}: ScrambleTextProps) {
  const [displayed, setDisplayed] = useState('');
  const frameRef = useRef<number>(0);
  const hasTriggered = useRef(false);

  useEffect(() => {
    if (!trigger || hasTriggered.current) return;
    hasTriggered.current = true;

    const totalFrames = Math.floor(duration / 30);
    let frame = 0;

    const scramble = () => {
      frame++;
      const progress = frame / totalFrames;
      const revealedCount = Math.floor(progress * text.length);

      const result = text
        .split('')
        .map((char, i) => {
          if (char === ' ') return ' ';
          if (i < revealedCount) return char;
          return CHARS[Math.floor(Math.random() * CHARS.length)];
        })
        .join('');

      setDisplayed(result);

      if (frame < totalFrames) {
        frameRef.current = requestAnimationFrame(scramble);
      } else {
        setDisplayed(text);
      }
    };

    // Start with full scrambled text
    setDisplayed(
      text.split('').map(c => c === ' ' ? ' ' : CHARS[Math.floor(Math.random() * CHARS.length)]).join('')
    );

    // Small delay then start revealing
    const timeout = setTimeout(() => {
      frameRef.current = requestAnimationFrame(scramble);
    }, 200);

    return () => {
      clearTimeout(timeout);
      cancelAnimationFrame(frameRef.current);
    };
  }, [text, trigger, duration]);

  return (
    <span className={`font-mono ${className}`} style={style}>
      {displayed}
    </span>
  );
}
