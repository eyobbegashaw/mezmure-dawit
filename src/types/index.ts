export type ThemeMode = 'light' | 'dark';

export type ScreenName =
  | 'welcome'
  | 'home'
  | 'day'
  | 'section'
  | 'player'
  | 'favorites';

export interface SectionInfo {
  id: string;
  title: string;
}

export interface DayInfo {
  id: string;
  title: string;
  sectionIds: string[];
}

export interface Track {
  id: string;
  name: string;
  section: string;
  title: string;
}

export interface SavedSettings {
  theme: ThemeMode;
  fontSize: number;
  favorites: string[];
}
