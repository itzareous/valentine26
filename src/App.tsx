import { useState } from 'react';
import { AskScreen } from '@/components/AskScreen';
import { RevealSequence } from '@/components/RevealSequence';
import { FinalScreen } from '@/components/FinalScreen';
import { Confetti } from '@/components/Confetti';
import { AnimatePresence, motion } from 'framer-motion';

type ScreenState = 'ask' | 'reveal' | 'final';

function App() {
  const [screen, setScreen] = useState<ScreenState>('ask');
  const [showConfetti, setShowConfetti] = useState(false);

  const handleYes = () => {
    setShowConfetti(true);
    // Wait a bit for confetti before starting transition
    setTimeout(() => {
      setScreen('reveal');
    }, 1500);
  };

  const handleRevealComplete = () => {
    setScreen('final');
  };

  return (
    <div className="bg-warm-white min-h-screen font-sans text-text-dark selection:bg-rose selection:text-deep-rose">
      {showConfetti && <Confetti />}
      
      <AnimatePresence mode="wait">
        {screen === 'ask' && (
          <motion.div
            key="ask"
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <AskScreen onYes={handleYes} />
          </motion.div>
        )}

        {screen === 'reveal' && (
          <motion.div
            key="reveal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
          >
            <RevealSequence onComplete={handleRevealComplete} />
          </motion.div>
        )}

        {screen === 'final' && (
          <motion.div
            key="final"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="w-full h-full"
          >
            <FinalScreen />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
