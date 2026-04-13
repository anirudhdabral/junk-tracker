export type EntryType = 'solid' | 'liquid' | 'both';
export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'late night';
export type Trigger = 'bored' | 'stress' | 'social' | 'craving' | 'convenience' | 'other';
export type Location = 'home' | 'office' | 'outside' | 'other';

export interface JunkEntry {
  id: string;
  item: string;
  type: EntryType;
  price: number;
  timeOfDay: TimeOfDay;
  trigger: Trigger;
  location: Location;
  healthScore: number; // 1-5
  moodBefore: number; // 1-5
  moodAfter: number; // 1-5
  couldBeAvoided: boolean;
  createdAt: number; // timestamp
}

export const TRIGGERS: Trigger[] = ['bored', 'stress', 'social', 'craving', 'convenience', 'other'];
export const LOCATIONS: Location[] = ['home', 'office', 'outside', 'other'];
export const TIMES_OF_DAY: TimeOfDay[] = ['morning', 'afternoon', 'evening', 'late night'];
export const TYPES: EntryType[] = ['solid', 'liquid', 'both'];
export const HEALTH_SCORES = [1, 2, 3, 4, 5];
