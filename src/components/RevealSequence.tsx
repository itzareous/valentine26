
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { dateDetails } from '@/data/dateDetails';
import { Card } from '@/components/ui/card';
import { Calendar, Music, MapPin, Clock } from 'lucide-react';

interface RevealSequenceProps {
  onComplete: () => void;
}

export const RevealSequence = ({ onComplete }: RevealSequenceProps) => {
  const [step, setStep] = useState(0);
  const [rouletteIndex, setRouletteIndex] = useState(0);

  // Roulette effect
  useEffect(() => {
    if (step === 0) {
      const interval = setInterval(() => {
        setRouletteIndex(prev => (prev + 1) % dateDetails.restaurants.length);
      }, 100);
      
      const timer = setTimeout(() => {
        clearInterval(interval);
        setRouletteIndex(dateDetails.chosenRestaurant);
        // Pause on the winner for a bit
        setTimeout(() => setStep(1), 1000);
      }, 1500);

      return () => {
        clearInterval(interval);
        clearTimeout(timer);
      };
    }
  }, [step]);

  // Sequence timer
  useEffect(() => {
    if (step === 1) setTimeout(() => setStep(2), 2500); // Date & Time
    if (step === 2) setTimeout(() => setStep(3), 3000); // Activities
    if (step === 3) setTimeout(() => {
      // Small pause before final screen
      setTimeout(onComplete, 2000); 
    }, 2000); // Music
  }, [step, onComplete]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-warm-white p-6">
      <AnimatePresence mode="wait">
        
        {step === 0 && (
          <motion.div
            key="roulette"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="text-center"
          >
            <h2 className="text-2xl text-text-light mb-4 font-serif">We're going to...</h2>
            <div className="text-5xl md:text-7xl font-bold text-deep-rose mb-2 font-serif min-h-[100px] flex items-center justify-center">
              {dateDetails.restaurants[rouletteIndex].name}
            </div>
            <div className="text-4xl">{dateDetails.restaurants[rouletteIndex].emoji}</div>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div
            key="datetime"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="text-center"
          >
            <Calendar className="w-16 h-16 text-deep-rose mx-auto mb-6" />
            <h2 className="text-4xl md:text-6xl font-serif text-text-dark mb-4">
              {dateDetails.dateTime.date}
            </h2>
            <div className="flex items-center justify-center gap-2 text-2xl text-text-light">
              <Clock className="w-6 h-6" />
              {dateDetails.dateTime.time}
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="activities"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full max-w-md"
          >
            <h2 className="text-3xl font-serif text-center text-deep-rose mb-8">The Plan</h2>
            <div className="space-y-6 relative">
              <div className="absolute left-6 top-2 bottom-2 w-0.5 bg-rose/50" />
              {dateDetails.activities.map((activity, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.5 }}
                  className="flex items-center gap-6 relative z-10"
                >
                  <div className="w-12 h-12 bg-white border-2 border-rose rounded-full flex items-center justify-center text-2xl shadow-sm">
                    {activity.icon}
                  </div>
                  <span className="text-xl text-text-dark font-medium">{activity.text}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="music"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="text-center"
          >
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <Music className="w-20 h-20 text-deep-rose mx-auto mb-6" />
            </motion.div>
            <h2 className="text-2xl text-text-light mb-2">Setting the mood with</h2>
            <p className="text-4xl font-serif text-text-dark">{dateDetails.music.vibe}</p>
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
};
