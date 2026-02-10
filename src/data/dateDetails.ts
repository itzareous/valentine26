import type { DateDetails } from './types';

export const dateDetails: DateDetails = {
  partnerName: "Sarah",
  restaurants: [
    { name: "Bella Notte", cuisine: "Italian", emoji: "🍝" },
    { name: "Le Jardin", cuisine: "French", emoji: "🥐" },
    { name: "Sakura House", cuisine: "Japanese", emoji: "🍱" }
  ],
  chosenRestaurant: 1, // Index
  dateTime: {
    date: "February 14, 2025",
    time: "7:00 PM"
  },
  activities: [
    { icon: "🍽️", text: "Dinner at Le Jardin" },
    { icon: "🌅", text: "Sunset walk by the river" },
    { icon: "🍨", text: "Dessert at your favorite spot" }
  ],
  music: {
    vibe: "Romantic Jazz Classics",
    spotifyLink: "https://open.spotify.com/playlist/37i9dQZF1DXbITWG1ZJK8t" 
  }
}
