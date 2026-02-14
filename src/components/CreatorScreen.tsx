import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Trash2, Heart, Sparkles, ImagePlus, ArrowLeft, ArrowRight } from 'lucide-react';
import type { DateDetails, Restaurant } from '@/data/types';

const bgImg = '/images/bgimg.png';

interface CreatorScreenProps {
  onGenerate: (data: DateDetails) => void | Promise<void>;
}

const EMOJI_OPTIONS = ['🍝', '🥐', '🍱', '🍣', '🥩', '🍕', '🌮', '🍜', '🥗', '🍷', '🍰', '🦞'];
const ACTIVITY_EMOJI_OPTIONS = ['🍽️', '🌅', '🍨', '🎬', '🎶', '🌹', '💃', '🚶', '🎭', '☕', '🌙', '🎳', '🛶', '🎡'];

const TOTAL_STEPS = 5;
const STEP_LABELS = ['Welcome', 'Who & Email', 'Dining', 'The Plan', 'Vibe & Photo'];

const stepVariants = {
  initial: { opacity: 0, y: 40 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  exit: { opacity: 0, y: -30, transition: { duration: 0.3, ease: 'easeIn' } },
};

export const CreatorScreen = ({ onGenerate }: CreatorScreenProps) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [partnerName, setPartnerName] = useState('');
  const [creatorEmail, setCreatorEmail] = useState('');
  const [coupleImage, setCoupleImage] = useState<string | undefined>(undefined);
  const [imagePreview, setImagePreview] = useState<string | undefined>(undefined);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([
    { name: '', cuisine: '', emoji: '🍝' },
    { name: '', cuisine: '', emoji: '🥐' },
    { name: '', cuisine: '', emoji: '🍱' },
  ]);
  const [chosenRestaurant, setChosenRestaurant] = useState(0);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [activities, setActivities] = useState<{ icon: string; text: string }[]>([
    { icon: '🍽️', text: '' },
    { icon: '🌅', text: '' },
    { icon: '🍨', text: '' },
  ]);
  const [musicVibe, setMusicVibe] = useState('');
  const [spotifyLink, setSpotifyLink] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setErrors(prev => ({ ...prev, coupleImage: 'Image must be under 2MB' }));
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setCoupleImage(result);
      setImagePreview(result);
      setErrors(prev => {
        const { coupleImage: _, ...rest } = prev;
        return rest;
      });
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setCoupleImage(undefined);
    setImagePreview(undefined);
  };

  const validateStep = (step: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (step === 1) {
      if (!partnerName.trim()) newErrors.partnerName = "Partner name is required";
      if (!creatorEmail.trim()) newErrors.creatorEmail = "Email is required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(creatorEmail.trim()))
        newErrors.creatorEmail = "Please enter a valid email";
    }

    if (step === 2) {
      const validRestaurants = restaurants.filter(r => r.name.trim());
      if (validRestaurants.length < 2) newErrors.restaurants = "At least 2 restaurants are required";
      restaurants.forEach((r, i) => {
        if (r.name.trim() && !r.cuisine.trim()) {
          newErrors[`restaurant_cuisine_${i}`] = "Cuisine type is required";
        }
      });
    }

    if (step === 3) {
      if (!date) newErrors.date = "Date is required";
      if (!time) newErrors.time = "Time is required";
      const validActivities = activities.filter(a => a.text.trim());
      if (validActivities.length < 1) newErrors.activities = "At least 1 activity is required";
    }

    if (step === 4) {
      if (!musicVibe.trim()) newErrors.music = "Music vibe is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (currentStep === 0) {
      setCurrentStep(1);
      return;
    }
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, TOTAL_STEPS - 1));
    }
  };

  const handleBack = () => {
    setErrors({});
    setCurrentStep(prev => Math.max(prev - 1, 0));
  };

  const handleSubmit = () => {
    if (!validateStep(4)) return;

    const filteredRestaurants = restaurants.filter(r => r.name.trim());
    const filteredActivities = activities.filter(a => a.text.trim());

    const chosenName = restaurants[chosenRestaurant]?.name;
    const newChosenIndex = filteredRestaurants.findIndex(r => r.name === chosenName);

    const formattedDate = new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    const formattedTime = `${displayHour}:${minutes} ${ampm}`;

    const data: DateDetails = {
      partnerName: partnerName.trim(),
      creatorEmail: creatorEmail.trim(),
      ...(coupleImage ? { coupleImage } : {}),
      restaurants: filteredRestaurants,
      chosenRestaurant: newChosenIndex >= 0 ? newChosenIndex : 0,
      dateTime: { date: formattedDate, time: formattedTime },
      activities: filteredActivities,
      music: {
        vibe: musicVibe.trim(),
        ...(spotifyLink.trim() ? { spotifyLink: spotifyLink.trim() } : {}),
      },
    };

    onGenerate(data);
  };

  const addRestaurant = () => {
    if (restaurants.length >= 5) return;
    setRestaurants([...restaurants, { name: '', cuisine: '', emoji: EMOJI_OPTIONS[restaurants.length % EMOJI_OPTIONS.length] }]);
  };

  const removeRestaurant = (index: number) => {
    if (restaurants.length <= 2) return;
    const updated = restaurants.filter((_, i) => i !== index);
    setRestaurants(updated);
    if (chosenRestaurant >= updated.length) setChosenRestaurant(updated.length - 1);
    else if (chosenRestaurant === index) setChosenRestaurant(0);
    else if (chosenRestaurant > index) setChosenRestaurant(chosenRestaurant - 1);
  };

  const updateRestaurant = (index: number, field: keyof Restaurant, value: string) => {
    const updated = [...restaurants];
    updated[index] = { ...updated[index], [field]: value };
    setRestaurants(updated);
  };

  const addActivity = () => {
    if (activities.length >= 6) return;
    setActivities([...activities, { icon: ACTIVITY_EMOJI_OPTIONS[activities.length % ACTIVITY_EMOJI_OPTIONS.length], text: '' }]);
  };

  const removeActivity = (index: number) => {
    if (activities.length <= 1) return;
    setActivities(activities.filter((_, i) => i !== index));
  };

  const updateActivity = (index: number, field: 'icon' | 'text', value: string) => {
    const updated = [...activities];
    updated[index] = { ...updated[index], [field]: value };
    setActivities(updated);
  };

  /* ───────── Shared input styles ───────── */
  const inputClass =
    'bg-white/10 border border-white/30 text-white placeholder:text-white/50 focus:border-white/60 focus:ring-white/20 backdrop-blur-sm';
  const selectClass =
    'bg-white/10 border border-white/30 text-white backdrop-blur-sm rounded-md cursor-pointer';
  const labelClass = 'text-white/90 text-sm font-medium mb-1 block';
  const errorClass = 'text-rose text-sm mt-1';

  /* ───────── Step Renderers ───────── */

  const renderIntro = () => (
    <motion.div
      key="step-intro"
      variants={stepVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="flex flex-col items-center justify-center text-center py-16 px-4"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 180, delay: 0.2 }}
      >
        <Heart className="w-16 h-16 text-white mx-auto mb-6 fill-white/80 drop-shadow-lg" />
      </motion.div>
      <h1 className="text-4xl md:text-6xl font-serif text-white mb-4 drop-shadow-lg leading-tight">
        Create Your<br />Valentine
      </h1>
      <p className="text-white/80 text-lg md:text-xl max-w-md mb-10 leading-relaxed">
        Design a dreamy Valentine's invitation in just a few steps
      </p>
      <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
        <button
          onClick={handleNext}
          className="px-10 py-4 bg-gradient-to-r from-pink-400 to-rose-300 text-white text-lg font-serif rounded-full shadow-[0_0_30px_rgba(255,182,193,0.5)] hover:shadow-[0_0_40px_rgba(255,182,193,0.7)] transition-shadow duration-300"
        >
          <Sparkles className="w-5 h-5 inline mr-2" />
          Start
        </button>
      </motion.div>
    </motion.div>
  );

  const renderWhoEmail = () => (
    <motion.div
      key="step-who"
      variants={stepVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="space-y-8"
    >
      <div className="text-center">
        <h2 className="text-3xl md:text-5xl font-serif text-white drop-shadow-lg mb-2">
          WHO IS THIS FOR?
        </h2>
        <p className="text-white/70 text-base">Tell us about you & your Valentine</p>
      </div>

      <div className="space-y-5">
        <div>
          <Label htmlFor="partnerName" className={labelClass}>
            💝 Partner's Name
          </Label>
          <Input
            id="partnerName"
            placeholder="Enter your Valentine's name..."
            value={partnerName}
            onChange={(e) => setPartnerName(e.target.value)}
            className={`text-lg ${inputClass}`}
          />
          {errors.partnerName && <p className={errorClass}>{errors.partnerName}</p>}
        </div>
        <div>
          <Label htmlFor="creatorEmail" className={labelClass}>
            📧 Your Email
          </Label>
          <Input
            id="creatorEmail"
            type="email"
            placeholder="you@example.com"
            value={creatorEmail}
            onChange={(e) => setCreatorEmail(e.target.value)}
            className={`text-lg ${inputClass}`}
          />
          {errors.creatorEmail && <p className={errorClass}>{errors.creatorEmail}</p>}
        </div>
      </div>
    </motion.div>
  );

  const renderDining = () => (
    <motion.div
      key="step-dining"
      variants={stepVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="space-y-8"
    >
      <div className="text-center">
        <h2 className="text-3xl md:text-5xl font-serif text-white drop-shadow-lg mb-2">
          THE RESTAURANT
        </h2>
        <p className="text-white/70 text-base">Add 2-5 options & pick the winner</p>
      </div>

      <div className="space-y-4">
        <AnimatePresence>
          {restaurants.map((restaurant, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex flex-col sm:flex-row gap-2 items-start"
            >
              <select
                value={restaurant.emoji}
                onChange={(e) => updateRestaurant(index, 'emoji', e.target.value)}
                className={`w-16 h-10 text-center text-xl ${selectClass}`}
              >
                {EMOJI_OPTIONS.map((em) => (
                  <option key={em} value={em}>{em}</option>
                ))}
              </select>
              <Input
                placeholder="Restaurant name"
                value={restaurant.name}
                onChange={(e) => updateRestaurant(index, 'name', e.target.value)}
                className={`flex-1 ${inputClass}`}
              />
              <Input
                placeholder="Cuisine (e.g. Italian)"
                value={restaurant.cuisine}
                onChange={(e) => updateRestaurant(index, 'cuisine', e.target.value)}
                className={`flex-1 ${inputClass}`}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => removeRestaurant(index)}
                className="text-white/50 hover:text-rose shrink-0"
                disabled={restaurants.length <= 2}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </motion.div>
          ))}
        </AnimatePresence>

        {restaurants.length < 5 && (
          <Button
            type="button"
            variant="outline"
            onClick={addRestaurant}
            className="border-white/30 text-white hover:bg-white/10"
          >
            <Plus className="w-4 h-4 mr-1" /> Add Restaurant
          </Button>
        )}
      </div>

      {errors.restaurants && <p className={errorClass}>{errors.restaurants}</p>}

      <div className="pt-4 border-t border-white/20">
        <Label className={labelClass}>🏆 Pick the winner:</Label>
        <select
          value={chosenRestaurant}
          onChange={(e) => setChosenRestaurant(Number(e.target.value))}
          className={`w-full h-10 px-3 ${selectClass}`}
        >
          {restaurants.map((r, i) => (
            <option key={i} value={i}>
              {r.emoji} {r.name || `Restaurant ${i + 1}`}
            </option>
          ))}
        </select>
      </div>
    </motion.div>
  );

  const renderPlan = () => (
    <motion.div
      key="step-plan"
      variants={stepVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="space-y-8"
    >
      <div className="text-center">
        <h2 className="text-3xl md:text-5xl font-serif text-white drop-shadow-lg mb-2">
          THE PLAN
        </h2>
        <p className="text-white/70 text-base">When is it & what will you do?</p>
      </div>

      {/* Date & Time */}
      <div>
        <Label className={labelClass}>📅 Date & Time</Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputClass}
            />
            {errors.date && <p className={errorClass}>{errors.date}</p>}
          </div>
          <div>
            <Input
              id="time"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              className={inputClass}
            />
            {errors.time && <p className={errorClass}>{errors.time}</p>}
          </div>
        </div>
      </div>

      {/* Activities */}
      <div>
        <Label className={labelClass}>✨ Activities (1-6)</Label>
        <div className="space-y-3 mt-2">
          <AnimatePresence>
            {activities.map((activity, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex gap-2 items-center"
              >
                <select
                  value={activity.icon}
                  onChange={(e) => updateActivity(index, 'icon', e.target.value)}
                  className={`w-16 h-10 text-center text-xl ${selectClass}`}
                >
                  {ACTIVITY_EMOJI_OPTIONS.map((em) => (
                    <option key={em} value={em}>{em}</option>
                  ))}
                </select>
                <Input
                  placeholder="Activity description..."
                  value={activity.text}
                  onChange={(e) => updateActivity(index, 'text', e.target.value)}
                  className={`flex-1 ${inputClass}`}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeActivity(index)}
                  className="text-white/50 hover:text-rose shrink-0"
                  disabled={activities.length <= 1}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </motion.div>
            ))}
          </AnimatePresence>

          {activities.length < 6 && (
            <Button
              type="button"
              variant="outline"
              onClick={addActivity}
              className="border-white/30 text-white hover:bg-white/10"
            >
              <Plus className="w-4 h-4 mr-1" /> Add Activity
            </Button>
          )}
        </div>
        {errors.activities && <p className={errorClass}>{errors.activities}</p>}
      </div>
    </motion.div>
  );

  const renderVibePhoto = () => (
    <motion.div
      key="step-vibe"
      variants={stepVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="space-y-8"
    >
      <div className="text-center">
        <h2 className="text-3xl md:text-5xl font-serif text-white drop-shadow-lg mb-2">
          THE VIBE
        </h2>
        <p className="text-white/70 text-base">Set the mood & add a special touch</p>
      </div>

      {/* Music */}
      <div className="space-y-3">
        <Label className={labelClass}>🎵 Music Vibe</Label>
        <Input
          placeholder="e.g. Romantic Jazz Classics"
          value={musicVibe}
          onChange={(e) => setMusicVibe(e.target.value)}
          className={inputClass}
        />
        {errors.music && <p className={errorClass}>{errors.music}</p>}
        <Input
          placeholder="Spotify playlist link (optional)"
          value={spotifyLink}
          onChange={(e) => setSpotifyLink(e.target.value)}
          className={inputClass}
        />
      </div>

      {/* Photo Stamp */}
      <div>
        <Label className={labelClass}>📸 Photo Stamp (optional)</Label>
        <p className="text-white/50 text-sm mb-3">
          Upload a cute photo — it'll appear as a stamp on the invitation!
        </p>

        {imagePreview ? (
          <div className="flex flex-col items-center gap-3">
            <div className="relative">
              <img
                src={imagePreview}
                alt="Couple preview"
                className="w-28 h-28 object-cover rounded-sm border-4 border-white/40 shadow-md rotate-3"
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              onClick={removeImage}
              className="text-white/60 hover:text-rose text-sm"
            >
              <Trash2 className="w-4 h-4 mr-1" /> Remove Photo
            </Button>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/30 rounded-xl cursor-pointer hover:bg-white/5 transition-colors">
            <ImagePlus className="w-8 h-8 text-white/40 mb-2" />
            <span className="text-white/60 text-sm">Click to upload an image</span>
            <span className="text-white/40 text-xs mt-1">(Max 2MB)</span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </label>
        )}

        {errors.coupleImage && <p className={errorClass}>{errors.coupleImage}</p>}
      </div>
    </motion.div>
  );

  const steps = [renderIntro, renderWhoEmail, renderDining, renderPlan, renderVibePhoto];

  return (
    <div
      className="fixed inset-0 overflow-y-auto"
      style={{
        backgroundImage: `url(${bgImg})`,
        backgroundSize: '120% 120%',
        backgroundPosition: 'center',
      }}
    >
      {/* Animated pan effect layer */}
      <div
        className="fixed inset-0 animate-pan-slow"
        style={{
          backgroundImage: `url(${bgImg})`,
          backgroundSize: '150% 150%',
          opacity: 0.4,
        }}
      />

      {/* Gradient overlay for text readability */}
      <div className="fixed inset-0 bg-gradient-to-b from-[#8B5E83]/60 via-[#C4799C]/40 to-[#E8A0BF]/50" />

      {/* Content */}
      <div className="relative z-10 min-h-full flex flex-col items-center justify-center px-4 py-8">
        <div className="w-full max-w-4xl">
          <AnimatePresence mode="wait">
            {steps[currentStep]()}
          </AnimatePresence>

          {/* Navigation buttons (visible on steps 1-4) */}
          {currentStep > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex items-center justify-between mt-10"
            >
              <button
                onClick={handleBack}
                className="flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 border border-white/20 text-white/80 hover:bg-white/20 hover:text-white transition-all backdrop-blur-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>

              {currentStep < TOTAL_STEPS - 1 ? (
                <button
                  onClick={handleNext}
                  className="flex items-center gap-2 px-8 py-3 rounded-full bg-gradient-to-r from-pink-400 to-rose-300 text-white font-medium shadow-[0_0_20px_rgba(255,182,193,0.4)] hover:shadow-[0_0_30px_rgba(255,182,193,0.6)] transition-shadow"
                >
                  Next
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleSubmit}
                  className="flex items-center gap-2 px-8 py-3 rounded-full bg-gradient-to-r from-pink-400 via-rose-300 to-pink-400 text-white font-serif text-lg shadow-[0_0_30px_rgba(255,182,193,0.5)] hover:shadow-[0_0_40px_rgba(255,182,193,0.7)] transition-shadow"
                >
                  <Sparkles className="w-5 h-5" />
                  Generate Invitation
                </motion.button>
              )}
            </motion.div>
          )}

          {/* Progress indicator (visible on steps 1-4) */}
          {currentStep > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex items-center justify-center gap-3 mt-8"
            >
              {STEP_LABELS.slice(1).map((label, i) => {
                const stepIndex = i + 1;
                const isActive = stepIndex === currentStep;
                const isCompleted = stepIndex < currentStep;
                return (
                  <div key={label} className="flex items-center gap-3">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-3 h-3 rounded-full transition-all duration-300 ${
                          isActive
                            ? 'bg-white scale-125 shadow-[0_0_10px_rgba(255,255,255,0.6)]'
                            : isCompleted
                            ? 'bg-white/70'
                            : 'bg-white/25'
                        }`}
                      />
                      <span
                        className={`text-[10px] mt-1.5 transition-all duration-300 ${
                          isActive ? 'text-white font-medium' : 'text-white/40'
                        }`}
                      >
                        {label}
                      </span>
                    </div>
                    {i < STEP_LABELS.length - 2 && (
                      <div
                        className={`w-8 h-px mb-4 transition-all duration-300 ${
                          isCompleted ? 'bg-white/60' : 'bg-white/15'
                        }`}
                      />
                    )}
                  </div>
                );
              })}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};
