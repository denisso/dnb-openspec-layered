export type NLevel = 1 | 2 | 3 | 4;
export type IntervalMs = 2500 | 2000 | 1500;
export type SessionLength = 20 | 40 | 60;
export type LetterSetSize = 5 | 9;
export type VoiceType = 'female' | 'male';

export type GamePhase = 'idle' | 'running' | 'stopped' | 'complete';

export interface TrialItem {
  pos: number;
  letter: string;
}

export interface ChannelStats {
  hits: number;
  misses: number;
  fa: number;
}

export interface BlockStats {
  pos: ChannelStats;
  snd: ChannelStats;
}

export interface GameSettings {
  audioEnabled: boolean;
  visualHints: boolean;
  letterSetSize: LetterSetSize;
  voiceType: VoiceType;
  sessionLength: SessionLength;
}