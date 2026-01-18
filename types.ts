export enum ConnectionState {
  DISCONNECTED = 'DISCONNECTED',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  ERROR = 'ERROR'
}

export interface AudioConfig {
  sampleRate: number;
}

export enum SupportedLanguage {
  ENGLISH = 'English',
  TAMIL = 'Tamil',
  MIXED = 'Mixed (Tanglish)'
}
