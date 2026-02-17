export interface Player {
  id: string;
  username: string;
  isHost: boolean;
  isConnected: boolean;
}

export interface DadinhoSettings {
  dicePerPlayer: number;
}

export interface RoomConfig {
  roomName: string;
  password?: string;
  gameType: 'dadinho';
  gameSettings: DadinhoSettings;
}

export interface RoomState {
  config: RoomConfig;
  players: Player[];
  hostId: string;
}
