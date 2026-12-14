export type ScreenId =
  | 'SPLASH'
  | 'USER_SELECT'
  | 'MENU'
  | 'GUIDE'
  | 'SETTINGS'
  | 'RECORDS'
  | 'PRE'
  | 'GAME'
  | 'POST'
  | 'RESULTS';

export type TextSize = 'normal' | 'large';
export type GameStatus = 'in_progress' | 'completed';
export type AreaId = 'studies' | 'friends' | 'rest';
export type EndReason = 'limit' | 'semester';
export type Extreme = 'min' | 'max';
export type OptionSide = 'left' | 'right';

export type AreaValues = Record<AreaId, number>; // 0..100
export type AreaDelta = Record<AreaId, number>; // múltiplo de 5 en -20..20

export interface CardOption {
  label: string; // máx. 48 caracteres
  delta: AreaDelta;
}

export interface CardDefinition {
  id: string; // p. ej. 'c01'
  tier: 1 | 2 | 3;
  situation: string; // máx. 140 caracteres
  left: CardOption;
  right: CardOption;
}

export interface LikertPair {
  mood: number; // 1..5
  stress: number; // 1..5
}

export interface DecisionRecord {
  week: number; // 1..16
  cardId: string;
  side: OptionSide;
  before: AreaValues;
  delta: AreaDelta;
  after: AreaValues;
  ceded: AreaId[]; // áreas con delta < 0
  rebalance: boolean;
  decisionMs: number;
}

export interface LimitHit {
  area: AreaId;
  extreme: Extreme;
}

export interface UserProfile {
  id: string;
  name: string;
  createdAt: string;
  lastActiveAt: string;
  gamesCount?: number;
}

export interface UsersData {
  version: 1;
  activeUserId: string | null;
  users: UserProfile[];
}

export interface UserSettings {
  version: 1;
  highContrast: boolean;
  textSize: TextSize;
  reduceMotion: boolean;
  audioEnabled: boolean;
  audioVolume: number;
  hasSeenGuide: boolean;
}

export interface GameRecord {
  id: string;
  startedAt: string;
  endedAt: string | null;
  status: GameStatus;
  pre: LikertPair;
  post: LikertPair | null;
  values: AreaValues;
  weeksPlayed: number;
  pendingCardId: string | null;
  decisions: DecisionRecord[];
  endReason: EndReason | null;
  limitHits: LimitHit[];
  cededCounts: Record<AreaId, number>;
  rebalanceCount: number;
  activeMs: number;
  meanDecisionMs: number | null;
}

export interface BalanceActApi {
  getUsers(): Promise<UsersData>;
  getActiveUser(): Promise<UserProfile | null>;
  selectUser(userId: string): Promise<UserProfile>;
  createUser(name: string): Promise<UserProfile>;
  deleteUser(userId: string): Promise<UsersData>;
  getSettings(): Promise<UserSettings>;
  updateSettings(patch: Partial<UserSettings>): Promise<UserSettings>;
  getGames(): Promise<GameRecord[]>;
  saveCheckpoint(game: GameRecord): Promise<GameRecord[]>;
  discardGame(): Promise<GameRecord[]>;
  getStoragePath(): Promise<string>;
}

declare global {
  interface Window {
    balanceActApi: BalanceActApi;
  }
}
