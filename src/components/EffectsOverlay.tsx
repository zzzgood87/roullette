import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { RouletteSettings } from '../types';

interface EffectsOverlayProps {
  show: boolean;
  effectType: RouletteSettings['effectType'];
  winnerName: string;
}

export function EffectsOverlay({ show, effectType, winnerName }: EffectsOverlayProps) {
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number }>>([]);

  useEffect(() => {
    if (show && effectType !== 'none') {
      const newParticles = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
      }));
      setParticles(newParticles);

      const timer = setTimeout(() => {
        setParticles([]);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [show, effectType]);

  if (!show) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {/* Winner Announcement */}
      <AnimatePresence>
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
        >
          <div className="bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 text-white px-12 py-8 rounded-2xl shadow-2xl">
            <motion.h2
              className="text-4xl font-bold text-center"
              animate={{
                scale: [1, 1.1, 1],
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
              }}
            >
              🎉 Winner! 🎉
            </motion.h2>
            <p className="text-2xl mt-4 text-center font-semibold">{winnerName}</p>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Effect Particles */}
      <AnimatePresence>
        {effectType === 'confetti' &&
          particles.map((particle) => (
            <motion.div
              key={particle.id}
              initial={{
                x: '50vw',
                y: '0vh',
                opacity: 1,
                rotate: 0,
              }}
              animate={{
                x: `${particle.x}vw`,
                y: '100vh',
                opacity: 0,
                rotate: 360 * (particle.id % 2 === 0 ? 1 : -1),
              }}
              transition={{
                duration: 2 + Math.random() * 2,
                ease: 'easeOut',
              }}
              className="absolute w-3 h-3 rounded-sm"
              style={{
                backgroundColor: `hsl(${particle.id * 30}, 70%, 60%)`,
              }}
            />
          ))}

        {effectType === 'fireworks' &&
          particles.map((particle) => (
            <motion.div
              key={particle.id}
              initial={{
                x: '50vw',
                y: '50vh',
                opacity: 1,
                scale: 0,
              }}
              animate={{
                x: `${particle.x}vw`,
                y: `${particle.y}vh`,
                opacity: 0,
                scale: 1,
              }}
              transition={{
                duration: 1.5,
                ease: 'easeOut',
              }}
              className="absolute w-2 h-2 rounded-full"
              style={{
                backgroundColor: `hsl(${particle.id * 20}, 80%, 60%)`,
                boxShadow: `0 0 10px hsl(${particle.id * 20}, 80%, 60%)`,
              }}
            />
          ))}

        {effectType === 'sparkles' &&
          particles.map((particle) => (
            <motion.div
              key={particle.id}
              initial={{
                x: `${particle.x}vw`,
                y: `${particle.y}vh`,
                opacity: 0,
                scale: 0,
              }}
              animate={{
                opacity: [0, 1, 0],
                scale: [0, 1.5, 0],
                rotate: 360,
              }}
              transition={{
                duration: 1.5,
                delay: Math.random() * 0.5,
                ease: 'easeInOut',
              }}
              className="absolute w-4 h-4"
              style={{
                color: `hsl(${particle.id * 25}, 90%, 70%)`,
              }}
            >
              ✨
            </motion.div>
          ))}
      </AnimatePresence>
    </div>
  );
}
