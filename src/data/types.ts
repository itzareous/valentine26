export interface Restaurant {
  name: string;
  cuisine: string;
  emoji: string;
}

export interface DateDetails {
  partnerName: string;
  restaurants: Restaurant[];
  chosenRestaurant: number; // index into restaurants array
  dateTime: { date: string; time: string };
  activities: { icon: string; text: string }[];
  music: { vibe: string; spotifyLink?: string };
}
