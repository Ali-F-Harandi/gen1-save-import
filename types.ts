export interface Pokemon {
  index: number; // The Gen 1 Internal Index
  speciesId: number; // The National Dex ID (for sprites)
  name: string;
  nickname: string;
  level: number;
  hp: number;
  maxHp?: number; // Optional because PC box mons don't store max HP
  type1: string;
  type2: string;
  moves: string[];
  attack?: number;
  defense?: number;
  speed?: number;
  special?: number;
}

export interface Box {
  id: number;
  name: string;
  pokemon: Pokemon[];
}

export interface SaveData {
  trainerName: string;
  trainerId: number;
  money: number;
  rivalName: string;
  timePlayed?: string;
  badges: boolean[]; // Array of 8 booleans
  pokedexOwned: boolean[]; // Indices 1-151
  pokedexSeen: boolean[]; // Indices 1-151
  party: Pokemon[];
  boxes: Box[];
}

export enum AnalysisState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  COMPLETE = 'COMPLETE',
  ERROR = 'ERROR'
}