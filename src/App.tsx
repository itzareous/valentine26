import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CreatorScreen } from '@/components/CreatorScreen';
import { GeneratedLink } from '@/components/GeneratedLink';
import { AskScreen } from '@/components/AskScreen';
import { RevealSequence } from '@/components/RevealSequence';
import { FinalScreen } from '@/components/FinalScreen';
import { Confetti } from '@/components/Confetti';
import type { DateDetails } from '@/data/types';

type AppMode = 'creator' | 'link-generated' | 'recipient';
type RecipientScreenType = 'ask' | 'reveal' | 'final';

function App() {
  const [mode, setMode] = useState<AppMode>('creator');
  const [recipientScreen, setRecipientScreen] = useState<RecipientScreenType>('ask');
  const [dateData, setDateData] = useState<DateDetails | null>(null);
  const [generatedUrl, setGeneratedUrl] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);

  // On mount, check URL for encoded data
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const encoded = params.get('d');
      if (encoded) {
        const decoded = JSON.parse(decodeURIComponent(atob(encoded))) as DateDetails;
        if (decoded && decoded.partnerName && decoded.restaurants && decoded.dateTime) {
          setDateData(decoded);
          setMode('recipient');
        }
      }
    } catch (err) {
      console.error('Failed to decode URL data:', err);
      setMode('creator');
    }
  }, []);

  // Handle form submission from CreatorScreen
  const handleCreateInvitation = (data: DateDetails) => {
    console.log("Generating link for:", data);
    setDateData(data);
    const encoded = btoa(encodeURIComponent(JSON.stringify(data)));
    const url = `${window.location.origin}${window.location.pathname}?d=${encoded}`;
    setGeneratedUrl(url);
    setMode('link-generated');
  };

  // Handle "Create Another" from GeneratedLink
  const handleCreateAnother = () => {
    window.history.replaceState({}, '', window.location.pathname);
    setMode('creator');
    setDateData(null);
    setGeneratedUrl('');
    setRecipientScreen('ask');
    setShowConfetti(false);
  };

  // Handle "Yes" click on AskScreen
  const handleYes = () => {
    setShowConfetti(true);
    setTimeout(() => {
      setRecipientScreen('reveal');
    }, 1500);
  };

  // Handle reveal sequence complete
  const handleRevealComplete = () => {
    setRecipientScreen('final');
  };

  return (
    <div className="bg-warm-white min-h-screen font-sans text-text-dark selection:bg-rose selection:text-deep-rose">
      {showConfetti && <Confetti />}

      <AnimatePresence mode="wait">
        {/* Creator Mode: Show the form */}
        {mode === 'creator' && (
          <motion.div
            key="creator"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full"
          >
            <CreatorScreen onGenerate={handleCreateInvitation} />
          </motion.div>
        )}

        {/* Link Generated Mode: Show the shareable URL */}
        {mode === 'link-generated' && (
          <motion.div
            key="link-generated"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full"
          >
            <GeneratedLink url={generatedUrl} onCreateAnother={handleCreateAnother} />
          </motion.div>
        )}

        {/* Recipient Mode: Ask → Reveal → Final */}
        {mode === 'recipient' && dateData && (
          <>
            {recipientScreen === 'ask' && (
              <motion.div
                key="ask"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
                className="w-full h-full"
              >
                <AskScreen onYes={handleYes} data={dateData} />
              </motion.div>
            )}

            {recipientScreen === 'reveal' && (
              <motion.div
                key="reveal"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full h-full"
              >
                <RevealSequence onComplete={handleRevealComplete} data={dateData} />
              </motion.div>
            )}

            {recipientScreen === 'final' && (
              <motion.div
                key="final"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8 }}
                className="w-full h-full"
              >
                <FinalScreen data={dateData} />
              </motion.div>
            )}
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
