import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Plus, Trash2, Heart, Sparkles } from 'lucide-react';
import type { DateDetails, Restaurant } from '@/data/types';

interface CreatorScreenProps {
  onGenerate: (data: DateDetails) => void | Promise<void>;
}

const EMOJI_OPTIONS = ['🍝', '🥐', '🍱', '🍣', '🥩', '🍕', '🌮', '🍜', '🥗', '🍷', '🍰', '🦞'];
const ACTIVITY_EMOJI_OPTIONS = ['🍽️', '🌅', '🍨', '🎬', '🎶', '🌹', '💃', '🚶', '🎭', '☕', '🌙', '🎳', '🛶', '🎡'];

export const CreatorScreen = ({ onGenerate }: CreatorScreenProps) => {
  const [partnerName, setPartnerName] = useState('');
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

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!partnerName.trim()) newErrors.partnerName = 'Partner name is required';

    const validRestaurants = restaurants.filter(r => r.name.trim());
    if (validRestaurants.length < 2) newErrors.restaurants = 'At least 2 restaurants are required';

    restaurants.forEach((r, i) => {
      if (r.name.trim() && !r.cuisine.trim()) {
        newErrors[`restaurant_cuisine_${i}`] = 'Cuisine type is required';
      }
    });

    if (!date) newErrors.date = 'Date is required';
    if (!time) newErrors.time = 'Time is required';

    const validActivities = activities.filter(a => a.text.trim());
    if (validActivities.length < 1) newErrors.activities = 'At least 1 activity is required';

    if (!musicVibe.trim()) newErrors.music = 'Music vibe is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Form submitting...", { partnerName, restaurants, date, time, activities, musicVibe });

    // Specific validation alerts
    if (!partnerName.trim()) {
      alert("Please enter your partner's name 💕");
      return;
    }

    const validRestaurants = restaurants.filter(r => r.name.trim());
    if (validRestaurants.length < 2) {
      alert("Please add at least 2 restaurants to choose from 🍽️");
      return;
    }

    for (const r of restaurants) {
      if (r.name.trim() && (!r.name.trim() || !r.cuisine.trim())) {
        alert("Please fill in the Name and Cuisine for all restaurants 🍝");
        return;
      }
    }

    if (!date || !time) {
      alert("Please select a date and time 📅");
      return;
    }

    const validActivitiesCheck = activities.filter(a => a.text.trim());
    if (validActivitiesCheck.length < 1) {
      alert("Please add at least one activity ✨");
      return;
    }

    if (!validate()) {
      return;
    }

    const filteredRestaurants = restaurants.filter(r => r.name.trim());
    const filteredActivities = activities.filter(a => a.text.trim());

    // Ensure chosenRestaurant index is valid after filtering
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

  return (
    <div className="min-h-screen bg-warm-white py-8 px-4 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
        <motion.div
          animate={{ y: [0, -15, 0] }}
          transition={{ repeat: Infinity, duration: 4 }}
          className="absolute top-[10%] left-[8%] text-4xl"
        >💕</motion.div>
        <motion.div
          animate={{ y: [0, -20, 0] }}
          transition={{ repeat: Infinity, duration: 5, delay: 1 }}
          className="absolute top-[30%] right-[10%] text-3xl"
        >💖</motion.div>
        <motion.div
          animate={{ y: [0, -10, 0] }}
          transition={{ repeat: Infinity, duration: 3.5, delay: 0.5 }}
          className="absolute bottom-[20%] left-[15%] text-5xl"
        >❤️</motion.div>
        <motion.div
          animate={{ y: [0, -18, 0] }}
          transition={{ repeat: Infinity, duration: 4.5, delay: 2 }}
          className="absolute top-[60%] right-[20%] text-3xl"
        >💗</motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-2xl mx-auto relative z-10"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
          >
            <Heart className="w-12 h-12 text-deep-rose mx-auto mb-3 fill-deep-rose" />
          </motion.div>
          <h1 className="text-3xl md:text-5xl font-serif text-deep-rose mb-2">
            Create Your Valentine
          </h1>
          <p className="text-text-light text-lg">
            Fill in the details for your perfect Valentine's invitation
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Partner Name */}
          <Card className="border-rose/40 shadow-sm bg-white/70 backdrop-blur-sm">
            <CardContent className="p-6">
              <Label htmlFor="partnerName" className="text-lg font-serif text-deep-rose mb-2 block">
                💝 Who is this for?
              </Label>
              <Input
                id="partnerName"
                placeholder="Enter your Valentine's name..."
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
                className="text-lg border-rose/30 focus:border-deep-rose focus:ring-deep-rose/20 bg-white"
              />
              {errors.partnerName && (
                <p className="text-red-500 text-sm mt-1">{errors.partnerName}</p>
              )}
            </CardContent>
          </Card>

          {/* Restaurants */}
          <Card className="border-rose/40 shadow-sm bg-white/70 backdrop-blur-sm">
            <CardContent className="p-6">
              <Label className="text-lg font-serif text-deep-rose mb-4 block">
                🍽️ Restaurant Options
              </Label>
              <p className="text-text-light text-sm mb-4">
                Add 2-5 restaurant options. You'll pick the winner below.
              </p>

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
                      {/* Emoji picker */}
                      <select
                        value={restaurant.emoji}
                        onChange={(e) => updateRestaurant(index, 'emoji', e.target.value)}
                        className="w-16 h-10 text-center text-xl bg-white border border-rose/30 rounded-md cursor-pointer"
                      >
                        {EMOJI_OPTIONS.map((em) => (
                          <option key={em} value={em}>{em}</option>
                        ))}
                      </select>
                      <Input
                        placeholder="Restaurant name"
                        value={restaurant.name}
                        onChange={(e) => updateRestaurant(index, 'name', e.target.value)}
                        className="flex-1 border-rose/30 focus:border-deep-rose bg-white"
                      />
                      <Input
                        placeholder="Cuisine (e.g. Italian)"
                        value={restaurant.cuisine}
                        onChange={(e) => updateRestaurant(index, 'cuisine', e.target.value)}
                        className="flex-1 border-rose/30 focus:border-deep-rose bg-white"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeRestaurant(index)}
                        className="text-text-light hover:text-red-500 shrink-0"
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
                    className="border-rose/40 text-deep-rose hover:bg-rose/20"
                  >
                    <Plus className="w-4 h-4 mr-1" /> Add Restaurant
                  </Button>
                )}
              </div>

              {errors.restaurants && (
                <p className="text-red-500 text-sm mt-2">{errors.restaurants}</p>
              )}

              {/* Choose winner */}
              <div className="mt-4 pt-4 border-t border-rose/20">
                <Label className="text-sm font-medium text-text-dark mb-2 block">
                  🏆 Pick the winner:
                </Label>
                <select
                  value={chosenRestaurant}
                  onChange={(e) => setChosenRestaurant(Number(e.target.value))}
                  className="w-full h-10 px-3 bg-white border border-rose/30 rounded-md text-text-dark"
                >
                  {restaurants.map((r, i) => (
                    <option key={i} value={i}>
                      {r.emoji} {r.name || `Restaurant ${i + 1}`}
                    </option>
                  ))}
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Date & Time */}
          <Card className="border-rose/40 shadow-sm bg-white/70 backdrop-blur-sm">
            <CardContent className="p-6">
              <Label className="text-lg font-serif text-deep-rose mb-4 block">
                📅 Date & Time
              </Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date" className="text-sm text-text-dark mb-1 block">Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="border-rose/30 focus:border-deep-rose bg-white"
                  />
                  {errors.date && <p className="text-red-500 text-sm mt-1">{errors.date}</p>}
                </div>
                <div>
                  <Label htmlFor="time" className="text-sm text-text-dark mb-1 block">Time</Label>
                  <Input
                    id="time"
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="border-rose/30 focus:border-deep-rose bg-white"
                  />
                  {errors.time && <p className="text-red-500 text-sm mt-1">{errors.time}</p>}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Activities */}
          <Card className="border-rose/40 shadow-sm bg-white/70 backdrop-blur-sm">
            <CardContent className="p-6">
              <Label className="text-lg font-serif text-deep-rose mb-4 block">
                ✨ Activities
              </Label>
              <p className="text-text-light text-sm mb-4">Add 1-6 activities for your date.</p>

              <div className="space-y-3">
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
                        className="w-16 h-10 text-center text-xl bg-white border border-rose/30 rounded-md cursor-pointer"
                      >
                        {ACTIVITY_EMOJI_OPTIONS.map((em) => (
                          <option key={em} value={em}>{em}</option>
                        ))}
                      </select>
                      <Input
                        placeholder="Activity description..."
                        value={activity.text}
                        onChange={(e) => updateActivity(index, 'text', e.target.value)}
                        className="flex-1 border-rose/30 focus:border-deep-rose bg-white"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeActivity(index)}
                        className="text-text-light hover:text-red-500 shrink-0"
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
                    className="border-rose/40 text-deep-rose hover:bg-rose/20"
                  >
                    <Plus className="w-4 h-4 mr-1" /> Add Activity
                  </Button>
                )}
              </div>

              {errors.activities && (
                <p className="text-red-500 text-sm mt-2">{errors.activities}</p>
              )}
            </CardContent>
          </Card>

          {/* Music */}
          <Card className="border-rose/40 shadow-sm bg-white/70 backdrop-blur-sm">
            <CardContent className="p-6">
              <Label className="text-lg font-serif text-deep-rose mb-4 block">
                🎵 Music Vibe
              </Label>
              <div className="space-y-3">
                <Input
                  placeholder="e.g. Romantic Jazz Classics"
                  value={musicVibe}
                  onChange={(e) => setMusicVibe(e.target.value)}
                  className="border-rose/30 focus:border-deep-rose bg-white"
                />
                {errors.music && <p className="text-red-500 text-sm mt-1">{errors.music}</p>}
                <Input
                  placeholder="Spotify playlist link (optional)"
                  value={spotifyLink}
                  onChange={(e) => setSpotifyLink(e.target.value)}
                  className="border-rose/30 focus:border-deep-rose bg-white"
                />
              </div>
            </CardContent>
          </Card>

          {/* Submit */}
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              type="submit"
              className="w-full bg-deep-rose hover:bg-deep-rose/90 text-white py-7 text-xl rounded-2xl shadow-lg font-serif"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              Generate Invitation
            </Button>
          </motion.div>
        </form>
      </motion.div>
    </div>
  );
};
