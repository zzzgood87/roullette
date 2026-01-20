import { motion, AnimatePresence } from 'framer-motion';
import type { Participant } from '../types';

interface MarbleDisplayProps {
  participants: Participant[];
  isRunning: boolean;
  highlightedIndex?: number;
}

export function MarbleDisplay({ participants, isRunning, highlightedIndex }: MarbleDisplayProps) {
  const activeCount = participants.filter(p => !p.eliminated).length;

  return (
    <div className="relative w-full h-[500px] bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden shadow-inner">
      <div className="absolute top-4 left-4 bg-white dark:bg-gray-700 px-4 py-2 rounded-lg shadow-md z-10">
        <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">
          Remaining: {activeCount} / {participants.length}
        </span>
      </div>

      <div className="absolute inset-0 flex flex-wrap items-center justify-center gap-2 p-8 overflow-y-auto">
        <AnimatePresence mode="popLayout">
          {participants.map((participant, index) => (
            <motion.div
              key={participant.id}
              layout
              initial={{ scale: 0, opacity: 0 }}
              animate={{
                scale: participant.eliminated ? 0.5 : 1,
                opacity: participant.eliminated ? 0.2 : 1,
                y: participant.eliminated ? 20 : 0,
              }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{
                type: 'spring',
                stiffness: 300,
                damping: 25,
              }}
              className={`relative group ${participant.eliminated ? 'pointer-events-none' : ''}`}
            >
              <motion.div
                className={`marble w-12 h-12 flex items-center justify-center cursor-pointer
                  ${highlightedIndex === index ? 'ring-4 ring-yellow-400 ring-offset-2' : ''}
                  ${participant.eliminated ? 'marble-eliminated' : ''}`}
                style={{
                  backgroundColor: participant.color,
                }}
                whileHover={!participant.eliminated && !isRunning ? { scale: 1.2, rotate: 360 } : {}}
                animate={
                  highlightedIndex === index
                    ? {
                        scale: [1, 1.3, 1],
                        rotate: [0, 180, 360],
                      }
                    : {}
                }
                transition={{
                  duration: 0.6,
                }}
              >
                <span className="text-xs font-bold text-white drop-shadow-md">
                  {participant.count > 1 ? `${participant.count}` : ''}
                </span>
              </motion.div>

              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-20">
                {participant.name}
                {participant.weight !== 1 && ` (×${participant.weight})`}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Effect overlay */}
      {highlightedIndex !== undefined && (
        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            className="absolute inset-0 bg-yellow-300 mix-blend-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.3, 0] }}
            transition={{ duration: 0.6 }}
          />
        </div>
      )}
    </div>
  );
}
