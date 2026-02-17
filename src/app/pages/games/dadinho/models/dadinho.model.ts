import { Bid } from '@core/models/message.model';
import { GameState } from '@core/models/game.model';

export interface DadinhoPlayer {
  id: string;
  username: string;
  diceCount: number;
  eliminated: boolean;
  commitment?: string;
  revealedDice?: number[];
  revealedSalt?: string;
}

export interface DadinhoState {
  phase: GameState;
  players: DadinhoPlayer[];
  currentBid: Bid | null;
  currentPlayerIndex: number;
  roundNumber: number;
  localDice: number[];
  localSalt: string;
  bidHistory: BidHistoryEntry[];
  roundResult: RoundResultDisplay | null;
  winnerId: string | null;
}

export interface BidHistoryEntry {
  playerId: string;
  username: string;
  type: 'bid' | 'doubt';
  bid?: Bid;
}

export interface RoundResultDisplay {
  lastBid: Bid;
  allDice: Record<string, number[]>;
  matchingCount: number;
  loserId: string;
  loserUsername: string;
  reason: string;
  bidderUsername: string;
  doubterUsername: string;
}
