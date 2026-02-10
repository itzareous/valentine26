import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Music, Clock } from 'lucide-react';
import type { DateDetails } from '@/data/types';

interface RevealSequenceProps {
  onComplete: () => void;
  data: DateDetails;
}

export const RevealSequence = ({ onComplete, data }: RevealSequenceProps) => {
  const [step, setStep] = useState(0);
  const [rouletteIndex, setRouletteIndex] = useState(0);
  const [isSlowing, setIsSlowing] = useState(false);

  // Roulette effect with blur
  useEffect(() => {
    if (step === 0) {
      let speed = 80;
      let current = 0;
      let slowDown = false;

      const tick = () => {
        current = (current + 1) % data.restaurants.length;
        setRouletteIndex(current);

        if (slowDown) {
          speed += 40;
          if (speed > 400) {
            // Land on chosen
            setRouletteIndex(data.chosenRestaurant);
            setIsSlowing(false);
            setTimeout(() => setStep(1), 1200);
            return;
          }
        }

        setTimeout(tick, speed);
      };

      const startTimer = setTimeout(tick, speed);

      const slowTimer = setTimeout(() => {
        slowDown = true;
        setIsSlowing(true);
      }, 1500);

      return () => {
        clearTimeout(startTimer);
        clearTimeout(slowTimer);
      };
    }
  }, [step, data]);

  // Sequence timer
  useEffect(() => {
    if (step === 1) {
      const t = setTimeout(() => setStep(2), 2500);
      return () => clearTimeout(t);
    }
    if (step === 2) {
      const t = setTimeout(() => setStep(3), 3000);
      return () => clearTimeout(t);
    }
    if (step === 3) {
      const t = setTimeout(() => {
        setTimeout(onComplete, 2000);
      }, 2000);
      return () => clearTimeout(t);
    }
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
            <motion.div
              className="text-5xl md:text-7xl font-bold text-deep-rose mb-2 font-serif min-h-[100px] flex items-center justify-center"
              style={{
                filter: isSlowing ? 'blur(0px)' : 'blur(2px)',
                transition: 'filter 0.3s ease',
              }}
            >
              {data.restaurants[rouletteIndex]?.name}
            </motion.div>
            <div className="text-4xl">{data.restaurants[rouletteIndex]?.emoji}</div>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div
            key="datetime"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            transition={{ type: 'spring', stiffness: 200, damping: 25 }}
            className="text-center"
          >
            <Calendar className="w-16 h-16 text-deep-rose mx-auto mb-6" />
            <h2 className="text-4xl md:text-6xl font-serif text-text-dark mb-4">
              {data.dateTime.date}
            </h2>
            <div className="flex items-center justify-center gap-2 text-2xl text-text-light">
              <Clock className="w-6 h-6" />
              {data.dateTime.time}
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
              {data.activities.map((activity, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.5, type: 'spring', stiffness: 200 }}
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
            transition={{ type: 'spring', stiffness: 200 }}
            className="text-center"
          >
            {/* Music note wave animation */}
            <div className="flex items-end justify-center gap-1 mb-6">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  className="w-2 bg-deep-rose rounded-full"
                  animate={{ height: [12, 32, 12] }}
                  transition={{
                    repeat: Infinity,
                    duration: 0.8,
                    delay: i * 0.15,
                    ease: 'easeInOut',
                  }}
                />
              ))}
            </div>
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
            >
              <Music className="w-20 h-20 text-deep-rose mx-auto mb-6" />
            </motion.div>
            <h2 className="text-2xl text-text-light mb-2">Setting the mood with</h2>
            <p className="text-4xl font-serif text-text-dark">{data.music.vibe}</p>
            {data.music.spotifyLink && (
              <motion.a
                href={data.music.spotifyLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-4 text-deep-rose underline hover:text-deep-rose/80"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                🎧 Open on Spotify
              </motion.a>
            )}
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
};
