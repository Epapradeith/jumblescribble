export interface Player {
  id: string;
  name: string;
  score: number;
}

export interface Room {
  code: string;
  host: string;
  players: Player[];
  category: string;
  gameState: 'waiting' | 'playing' | 'finished';
  currentMovieMaster: number;
  currentMovie: {
    original: string;
    scrambled: string;
    hints: number;
  } | null;
  timer: number;
  messages: Message[];
}

export interface Message {
  userName: string;
  message: string;
  timestamp: number;
}