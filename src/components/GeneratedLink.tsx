import { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Check, Copy, Heart, Plus } from 'lucide-react';

interface GeneratedLinkProps {
  url: string;
  onCreateAnother: () => void;
}

export const GeneratedLink = ({ url, onCreateAnother }: GeneratedLinkProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback for environments without clipboard API
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="min-h-screen bg-warm-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 pointer-events-none opacity-15">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute"
            initial={{
              x: `${15 + Math.random() * 70}%`,
              y: `${10 + Math.random() * 80}%`,
            }}
            animate={{
              y: [
                `${10 + Math.random() * 80}%`,
                `${5 + Math.random() * 40}%`,
                `${10 + Math.random() * 80}%`,
              ],
            }}
            transition={{
              duration: 4 + Math.random() * 3,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: Math.random() * 2,
            }}
            style={{ fontSize: 20 + Math.random() * 20 }}
          >
            {['❤️', '💖', '💕', '💗', '💝', '🌹'][i % 6]}
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        className="w-full max-w-lg z-10"
      >
        {/* Success Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, delay: 0.2 }}
          className="text-center mb-6"
        >
          <div className="w-20 h-20 bg-deep-rose rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Heart className="w-10 h-10 text-white fill-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-serif text-deep-rose mb-2">
            Invitation Ready! 💌
          </h1>
          <p className="text-text-light text-lg">
            Share this link with your Valentine
          </p>
        </motion.div>

        {/* Link Card */}
        <Card className="border-rose/40 shadow-xl bg-white/80 backdrop-blur-sm">
          <CardContent className="p-6">
            <Label className="text-sm font-medium text-text-dark mb-2 block">
              Your invitation link:
            </Label>
            <div className="bg-warm-white border border-rose/30 rounded-xl p-4 mb-4 break-all">
              <p className="text-text-dark text-sm font-mono leading-relaxed select-all">
                {url}
              </p>
            </div>

            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Button
                onClick={handleCopy}
                className={`w-full py-6 text-lg rounded-xl shadow-md transition-all duration-300 ${
                  copied
                    ? 'bg-green-500 hover:bg-green-500 text-white'
                    : 'bg-deep-rose hover:bg-deep-rose/90 text-white'
                }`}
              >
                {copied ? (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="flex items-center gap-2"
                  >
                    <Check className="w-5 h-5" /> Copied!
                  </motion.span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Copy className="w-5 h-5" /> Copy Link
                  </span>
                )}
              </Button>
            </motion.div>
          </CardContent>
        </Card>

        {/* Create Another */}
        <div className="mt-6 text-center">
          <Button
            variant="ghost"
            onClick={onCreateAnother}
            className="text-text-light hover:text-deep-rose"
          >
            <Plus className="w-4 h-4 mr-2" /> Create Another Invitation
          </Button>
        </div>
      </motion.div>
    </div>
  );
};

// Small helper - Label is used inline
const Label = ({ className, children, ...props }: React.HTMLAttributes<HTMLLabelElement>) => (
  <label className={className} {...props}>{children}</label>
);
