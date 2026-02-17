import { RoomState } from './room.model';

export interface Bid {
  playerId: string;
  quantity: number;
  face: number;
}

export interface RoundResult {
  lastBid: Bid;
  allDice: Record<string, number[]>;
  matchingCount: number;
  loserId: string;
  reason: string;
}

export interface MessageEnvelope {
  from: string;
  message: GameMessage;
}

export type GameMessage =
  | { type: 'PLAYER_JOIN'; payload: { id: string; username: string } }
  | { type: 'PLAYER_LEFT'; payload: { id: string } }
  | { type: 'ROOM_STATE'; payload: RoomState }
  | { type: 'GAME_START'; payload: Record<string, never> }
  | { type: 'COMMIT'; payload: { playerId: string; hash: string } }
  | { type: 'BID'; payload: Bid }
  | { type: 'DOUBT'; payload: { playerId: string } }
  | { type: 'REVEAL'; payload: { playerId: string; dice: number[]; salt: string } }
  | { type: 'ROUND_RESULT'; payload: RoundResult }
  | { type: 'GAME_OVER'; payload: { winnerId: string } }
  | { type: 'CHAT'; payload: { playerId: string; text: string } };
