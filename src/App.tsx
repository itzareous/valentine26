import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CreatorScreen } from '@/components/CreatorScreen';
import { GeneratedLink } from '@/components/GeneratedLink';
import { AskScreen } from '@/components/AskScreen';
import { RevealSequence } from '@/components/RevealSequence';
import { FinalScreen } from '@/components/FinalScreen';
import { Confetti } from '@/components/Confetti';
import { supabase } from '@/lib/supabaseClient';
import type { DateDetails } from '@/data/types';

type AppMode = 'creator' | 'link-generated' | 'recipient' | 'loading';
type RecipientScreenType = 'ask' | 'reveal' | 'final';

function App() {
  const [mode, setMode] = useState<AppMode>('creator');
  const [recipientScreen, setRecipientScreen] = useState<RecipientScreenType>('ask');
  const [dateData, setDateData] = useState<DateDetails | null>(null);
  const [generatedUrl, setGeneratedUrl] = useState('');
  const [showConfetti, setShowConfetti] = useState(false);

  // On mount, check URL for invitation id
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    if (!id) return;

    setMode('loading');

    (async () => {
      try {
        const { data, error } = await supabase
          .from('invitations')
          .select('details')
          .eq('id', id)
          .single();

        if (error || !data) {
          console.error('Failed to fetch invitation:', error);
          setMode('creator');
          return;
        }

        const details = data.details as DateDetails;
        if (details && details.partnerName && details.restaurants && details.dateTime) {
          setDateData(details);
          setMode('recipient');
        } else {
          setMode('creator');
        }
      } catch (err) {
        console.error('Failed to load invitation:', err);
        setMode('creator');
      }
    })();
  }, []);

  // Handle form submission from CreatorScreen
  const handleCreateInvitation = async (data: DateDetails) => {
    console.log("Generating link for:", data);
    setDateData(data);

    try {
      const { data: row, error } = await supabase
        .from('invitations')
        .insert({ details: data })
        .select('id')
        .single();

      if (error || !row) {
        console.error('Failed to save invitation:', error);
        return;
      }

      const url = `${window.location.origin}${window.location.pathname}?id=${row.id}`;
      setGeneratedUrl(url);
      setMode('link-generated');
    } catch (err) {
      console.error('Failed to create invitation:', err);
    }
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
        {/* Loading Mode */}
        {mode === 'loading' && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="flex items-center justify-center min-h-screen w-full"
          >
            <div className="flex flex-col items-center gap-4">
              <div className="w-10 h-10 border-4 border-blush border-t-deep-rose rounded-full animate-spin" />
              <p className="text-deep-rose font-heading text-lg">Loading your invitation...</p>
            </div>
          </motion.div>
        )}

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
