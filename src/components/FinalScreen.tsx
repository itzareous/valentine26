import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Calendar as CalendarIcon, MapPin, Clock, Music, RefreshCw, Sparkles } from 'lucide-react';
import type { DateDetails } from '@/data/types';

interface FinalScreenProps {
  data: DateDetails;
}

export const FinalScreen = ({ data }: FinalScreenProps) => {
  const handleAddToCalendar = () => {
    // Simple ICS generation
    const { date, time } = data.dateTime;
    const startTime = new Date(`${date} ${time}`).toISOString().replace(/-|:|\.\d\d\d/g, "");
    // End time 3 hours later roughly
    const endDate = new Date(new Date(`${date} ${time}`).getTime() + 3 * 60 * 60 * 1000)
      .toISOString()
      .replace(/-|:|\.\d\d\d/g, "");

    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
DTSTART:${startTime}
DTEND:${endDate}
SUMMARY:Valentine's Day with ${data.partnerName}
DESCRIPTION:${data.activities.map(a => a.text).join('\\n')}
LOCATION:${data.restaurants[data.chosenRestaurant].name}
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', 'valentines_date.ics');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-warm-white p-6 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(10)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-rose text-opacity-50"
            initial={{ 
              x: Math.random() * window.innerWidth, 
              y: window.innerHeight + 100 
            }}
            animate={{ 
              y: -100, 
              x: Math.random() * window.innerWidth 
            }}
            transition={{ 
              duration: 10 + Math.random() * 10, 
              repeat: Infinity, 
              ease: "linear",
              delay: Math.random() * 10
            }}
            style={{ fontSize: 20 + Math.random() * 30 }}
          >
            {Math.random() > 0.5 ? '❤️' : '💖'}
          </motion.div>
        ))}
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-lg z-10"
      >
        <Card className="bg-white/80 backdrop-blur-sm border-2 border-rose shadow-xl overflow-hidden">
          <div className="bg-deep-rose text-white p-6 text-center">
            <h1 className="text-3xl font-serif font-bold">It's a Date!</h1>
            <p className="opacity-90 mt-2">I can't wait to celebrate with you</p>
          </div>
          
          <CardContent className="p-8 space-y-6">
            
            <div className="flex items-start gap-4">
              <div className="bg-rose/20 p-3 rounded-full text-deep-rose">
                <MapPin className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-text-dark">Where</h3>
                <p className="text-lg text-text-light">
                  {data.restaurants[data.chosenRestaurant].name}
                  <span className="ml-2 text-xl">{data.restaurants[data.chosenRestaurant].emoji}</span>
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-rose/20 p-3 rounded-full text-deep-rose">
                <CalendarIcon className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-text-dark">When</h3>
                <p className="text-lg text-text-light">{data.dateTime.date} at {data.dateTime.time}</p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="bg-rose/20 p-3 rounded-full text-deep-rose">
                <Music className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-semibold text-text-dark">Vibe</h3>
                <p className="text-lg text-text-light">{data.music.vibe}</p>
                {data.music.spotifyLink && (
                  <a 
                    href={data.music.spotifyLink} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-deep-rose text-sm underline mt-1 block hover:text-deep-rose/80"
                  >
                    Open Spotify Playlist
                  </a>
                )}
              </div>
            </div>

            <div className="pt-6 border-t border-rose/20">
              <h3 className="font-serif text-xl text-deep-rose mb-4 text-center">Our Plan</h3>
              <div className="space-y-3">
                {data.activities.map((activity, i) => (
                  <div key={i} className="flex items-center gap-3 text-text-light">
                    <span className="text-xl">{activity.icon}</span>
                    <span>{activity.text}</span>
                  </div>
                ))}
              </div>
            </div>

            <Button 
              onClick={handleAddToCalendar}
              className="w-full bg-deep-rose hover:bg-deep-rose/90 text-white mt-4 py-6 text-lg rounded-xl shadow-md"
            >
              Add to Calendar 📅
            </Button>

            {/* Couple Photo Stamp */}
            {data.coupleImage && (
              <motion.div
                initial={{ opacity: 0, rotate: -5, scale: 0.8 }}
                animate={{ opacity: 1, rotate: 3, scale: 1 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="flex justify-center mt-6"
              >
                <img
                  src={data.coupleImage}
                  alt="Our photo"
                  className="w-28 h-28 object-cover rounded-sm border-4 border-white shadow-md rotate-3"
                />
              </motion.div>
            )}

          </CardContent>
        </Card>
        
        <div className="mt-8 text-center flex flex-col sm:flex-row items-center justify-center gap-3">
             <Button variant="ghost" className="text-text-light hover:text-deep-rose text-sm" onClick={() => window.location.reload()}>
                <RefreshCw className="w-4 h-4 mr-2" /> Start Over
             </Button>
             <Button 
               variant="outline" 
               className="border-deep-rose/40 text-deep-rose hover:bg-rose/20 text-sm"
               onClick={() => {
                 window.location.href = window.location.origin + window.location.pathname;
               }}
             >
                <Sparkles className="w-4 h-4 mr-2" /> ✨ Create your own
             </Button>
        </div>
      </motion.div>
    </div>
  );
};
