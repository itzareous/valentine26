
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { dateDetails } from '@/data/dateDetails';

interface AskScreenProps {
  onYes: () => void;
}

export const AskScreen = ({ onYes }: AskScreenProps) => {
  const [noCount, setNoCount] = useState(0);
  const [coords, setCoords] = useState({ x: 0, y: 0 });

  const handleNoClick = () => {
    if (noCount === 0) {
      // Shake is handled by animation prop based on count
      setNoCount(1);
    } else if (noCount === 1) {
      // Move to random corner
      const randomX = Math.random() * (window.innerWidth - 200) - (window.innerWidth / 2 - 100);
      const randomY = Math.random() * (window.innerHeight - 100) - (window.innerHeight / 2 - 50);
      setCoords({ x: randomX, y: randomY });
      setNoCount(2);
    } else {
      setNoCount(3);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-warm-white p-4 overflow-hidden relative">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center z-10"
      >
        <h1 className="text-4xl md:text-6xl font-serif text-deep-rose mb-12">
          Will you be my Valentine, {dateDetails.partnerName}?
        </h1>

        <div className="flex flex-col md:flex-row gap-6 items-center justify-center">
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Button
              onClick={onYes}
              className="bg-deep-rose hover:bg-deep-rose/90 text-white text-xl px-8 py-6 rounded-full shadow-lg"
            >
              Yes! 💕
            </Button>
          </motion.div>

          <AnimatePresence>
            {noCount < 3 && (
              <motion.div
                animate={
                  noCount === 1
                    ? { x: [-10, 10, -10, 10, 0] }
                    : noCount === 2
                    ? { x: coords.x, y: coords.y }
                    : {}
                }
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <Button
                  variant="outline"
                  onClick={handleNoClick}
                  className="border-deep-rose text-deep-rose hover:bg-rose/20 text-xl px-8 py-6 rounded-full"
                >
                  Not sure...
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
      
      {/* Floating hearts background (simple static for now) */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
         <motion.div 
           animate={{ y: [0, -20, 0] }} 
           transition={{ repeat: Infinity, duration: 3 }}
           className="absolute top-1/4 left-1/4 text-4xl text-rose"
         >❤️</motion.div>
         <motion.div 
           animate={{ y: [0, -30, 0] }} 
           transition={{ repeat: Infinity, duration: 4, delay: 1 }}
           className="absolute top-3/4 right-1/4 text-5xl text-rose"
         >💖</motion.div>
      </div>
    </div>
  );
};
