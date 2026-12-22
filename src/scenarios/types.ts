export type Stage = 'intro' | 'analysis' | 'reveal' | 'personal';
export type ActivityType = 'route' | 'gift-cards' | 'room' | 'catch-eggs' | 'tierlist' | 'find-difference' | 'inventory' | 'runner';

export interface Achievement {
  title: string;
  description: string;
  /** Relative to public/, e.g. assets/achievements/artem/physmath.png. */
  image?: string;
}

export interface Scenario {
  id: string;
  name: string;
  title: string;
  subtitle: string;
  theme: 'city' | 'warm' | 'rose' | 'retro' | 'wood' | 'blueprint' | 'energy' | 'pixel';
  analysis: string[];
  greeting: string;
  achievements: Achievement[];
  interactive: { type: ActivityType; title: string };
}
