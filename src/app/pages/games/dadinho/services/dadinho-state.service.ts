import { Injectable, OnDestroy } from '@angular/core';
import { BehaviorSubject, Observable, Subscription } from 'rxjs';
import { DadinhoState, DadinhoPlayer, BidHistoryEntry, RoundResultDisplay } from '../models/dadinho.model';
import { Bid, RoundResult } from '@core/models/message.model';
import { Player } from '@core/models/room.model';
import { CryptoService } from '@core/services/crypto.service';
import { MessageBusService } from '@core/services/message-bus.service';
import { RoomService } from '@core/services/room.service';

@Injectable()
export class DadinhoStateService implements OnDestroy {
  private stateSubject = new BehaviorSubject<DadinhoState>({
    phase: 'WAITING',
    players: [],
    currentBid: null,
    currentPlayerIndex: 0,
    roundNumber: 0,
    localDice: [],
    localSalt: '',
    bidHistory: [],
    roundResult: null,
    winnerId: null,
  });

  state$: Observable<DadinhoState> = this.stateSubject.asObservable();
  private subscriptions: Subscription[] = [];
  private commitments = new Map<string, string>();
  private reveals = new Map<string, { dice: number[]; salt: string }>();

  get state(): DadinhoState { return this.stateSubject.value; }

  constructor(
    private crypto: CryptoService,
    private messageBus: MessageBusService,
    private roomService: RoomService,
  ) {}

  initialize(): void {
    const roomPlayers = this.roomService.players;
    const dicePerPlayer = this.roomService.roomConfig?.gameSettings?.dicePerPlayer ?? 5;

    const players: DadinhoPlayer[] = roomPlayers.map((p) => ({
      id: p.id,
      username: p.username,
      diceCount: dicePerPlayer,
      eliminated: false,
    }));

    this.updateState({ players });
    this.setupListeners();
    this.startRound();
  }

  private setupListeners(): void {
    const commitSub = this.messageBus.ofType('COMMIT').subscribe((msg) => {
      this.commitments.set(msg.payload.playerId, msg.payload.hash);
      this.checkAllCommitted();
    });

    const bidSub = this.messageBus.ofType('BID').subscribe((msg) => {
      if (msg.payload.playerId === this.roomService.myPlayerId) return;
      this.handleBid(msg.payload);
    });

    const doubtSub = this.messageBus.ofType('DOUBT').subscribe((msg) => {
      if (msg.payload.playerId === this.roomService.myPlayerId) return;
      this.handleDoubt(msg.payload.playerId);
    });

    const revealSub = this.messageBus.ofType('REVEAL').subscribe((msg) => {
      if (msg.payload.playerId === this.roomService.myPlayerId) return;
      this.reveals.set(msg.payload.playerId, { dice: msg.payload.dice, salt: msg.payload.salt });
      this.checkAllRevealed();
    });

    const resultSub = this.messageBus.ofType('ROUND_RESULT').subscribe((msg) => {
      if (!this.roomService.isHost) {
        this.applyRoundResult(msg.payload);
      }
    });

    const gameOverSub = this.messageBus.ofType('GAME_OVER').subscribe((msg) => {
      this.updateState({ phase: 'GAME_OVER', winnerId: msg.payload.winnerId });
    });

    const disconnectSub = this.messageBus.ofType('PLAYER_LEFT').subscribe((msg) => {
      this.eliminatePlayer(msg.payload.id);
    });

    this.subscriptions.push(commitSub, bidSub, doubtSub, revealSub, resultSub, gameOverSub, disconnectSub);
  }

  startRound(): void {
    this.commitments.clear();
    this.reveals.clear();

    const diceCount = this.getMyPlayer()?.diceCount ?? 0;
    if (diceCount === 0) {
      this.updateState({ phase: 'BIDDING', localDice: [], localSalt: '' });
      return;
    }

    const localDice = this.crypto.rollDice(diceCount);
    const localSalt = this.crypto.generateSalt();

    this.updateState({
      phase: 'COMMITTING',
      currentBid: null,
      bidHistory: [],
      roundResult: null,
      roundNumber: this.state.roundNumber + 1,
      localDice,
      localSalt,
    });

    // Send commitment
    this.crypto.commit(localDice, localSalt).then((hash) => {
      this.commitments.set(this.roomService.myPlayerId, hash);
      this.messageBus.send({
        type: 'COMMIT',
        payload: { playerId: this.roomService.myPlayerId, hash },
      });
      this.checkAllCommitted();
    });
  }

  private checkAllCommitted(): void {
    const activePlayers = this.state.players.filter((p) => !p.eliminated);
    if (this.commitments.size >= activePlayers.length) {
      this.updateState({ phase: 'BIDDING' });
    }
  }

  placeBid(quantity: number, face: number): void {
    const bid: Bid = { playerId: this.roomService.myPlayerId, quantity, face };
    if (!this.isValidBid(this.state.currentBid, bid)) return;

    this.handleBid(bid);
    this.messageBus.send({ type: 'BID', payload: bid });
  }

  private handleBid(bid: Bid): void {
    const player = this.state.players.find((p) => p.id === bid.playerId);
    const entry: BidHistoryEntry = {
      playerId: bid.playerId,
      username: player?.username ?? 'Unknown',
      type: 'bid',
      bid,
    };

    const nextIndex = this.getNextActivePlayerIndex(
      this.state.players.findIndex((p) => p.id === bid.playerId)
    );

    this.updateState({
      currentBid: bid,
      currentPlayerIndex: nextIndex,
      bidHistory: [...this.state.bidHistory, entry],
    });
  }

  callDoubt(): void {
    if (!this.state.currentBid) return;
    const playerId = this.roomService.myPlayerId;
    this.handleDoubt(playerId);
    this.messageBus.send({ type: 'DOUBT', payload: { playerId } });
  }

  private handleDoubt(doubterId: string): void {
    const player = this.state.players.find((p) => p.id === doubterId);
    const entry: BidHistoryEntry = {
      playerId: doubterId,
      username: player?.username ?? 'Unknown',
      type: 'doubt',
    };

    this.updateState({
      phase: 'REVEALING',
      bidHistory: [...this.state.bidHistory, entry],
    });

    // Reveal own dice
    this.reveals.set(this.roomService.myPlayerId, {
      dice: this.state.localDice,
      salt: this.state.localSalt,
    });
    this.messageBus.send({
      type: 'REVEAL',
      payload: {
        playerId: this.roomService.myPlayerId,
        dice: this.state.localDice,
        salt: this.state.localSalt,
      },
    });
    this.checkAllRevealed();
  }

  private async checkAllRevealed(): Promise<void> {
    const activePlayers = this.state.players.filter((p) => !p.eliminated);
    if (this.reveals.size < activePlayers.length) return;

    // Verify all commitments
    for (const player of activePlayers) {
      const reveal = this.reveals.get(player.id);
      const commitment = this.commitments.get(player.id);
      if (reveal && commitment) {
        const valid = await this.crypto.verify(reveal.dice, reveal.salt, commitment);
        if (!valid) {
          // Cheating detected - player auto-loses
          if (this.roomService.isHost) {
            this.resolveRound(player.id, 'Commitment mismatch - cheating detected');
            return;
          }
        }
      }
    }

    if (this.roomService.isHost) {
      this.resolveRoundNormally();
    }
  }

  private resolveRoundNormally(): void {
    const bid = this.state.currentBid!;
    const allDice: Record<string, number[]> = {};
    for (const [id, reveal] of this.reveals) {
      allDice[id] = reveal.dice;
    }

    const matchingCount = this.countMatching(allDice, bid.face);
    const doubter = this.state.bidHistory[this.state.bidHistory.length - 1];

    // If matching count >= bid quantity, doubter loses; otherwise bidder loses
    const loserId = matchingCount >= bid.quantity ? doubter.playerId : bid.playerId;
    const reason = matchingCount >= bid.quantity
      ? `Bid was correct! ${matchingCount} dice match (bid: ${bid.quantity}). Doubter loses a die.`
      : `Bid was wrong! Only ${matchingCount} dice match (bid: ${bid.quantity}). Bidder loses a die.`;

    this.resolveRound(loserId, reason, allDice, matchingCount);
  }

  private resolveRound(loserId: string, reason: string, allDice?: Record<string, number[]>, matchingCount?: number): void {
    const bid = this.state.currentBid!;
    if (!allDice) {
      allDice = {};
      for (const [id, reveal] of this.reveals) {
        allDice[id] = reveal.dice;
      }
    }
    if (matchingCount === undefined) {
      matchingCount = this.countMatching(allDice, bid.face);
    }

    const result: RoundResult = {
      lastBid: bid,
      allDice,
      matchingCount,
      loserId,
      reason,
    };

    this.messageBus.send({ type: 'ROUND_RESULT', payload: result });
    this.applyRoundResult(result);
  }

  private applyRoundResult(result: RoundResult): void {
    const players = this.state.players.map((p) => {
      if (p.id === result.loserId) {
        const newCount = p.diceCount - 1;
        return { ...p, diceCount: newCount, eliminated: newCount <= 0 };
      }
      return p;
    });

    // Update players with revealed dice
    const playersWithReveals = players.map((p) => ({
      ...p,
      revealedDice: result.allDice[p.id],
    }));

    const bidder = this.state.players.find((p) => p.id === result.lastBid.playerId);
    const lastEntry = this.state.bidHistory[this.state.bidHistory.length - 1];
    const doubter = this.state.players.find((p) => p.id === lastEntry?.playerId);
    const loser = this.state.players.find((p) => p.id === result.loserId);

    const roundResult: RoundResultDisplay = {
      ...result,
      loserUsername: loser?.username ?? 'Unknown',
      bidderUsername: bidder?.username ?? 'Unknown',
      doubterUsername: doubter?.username ?? 'Unknown',
    };

    this.updateState({
      phase: 'ROUND_RESULT',
      players: playersWithReveals,
      roundResult,
    });

    // Check for game over
    const remaining = playersWithReveals.filter((p) => !p.eliminated);
    if (remaining.length <= 1 && this.roomService.isHost) {
      const winnerId = remaining[0]?.id ?? '';
      this.messageBus.send({ type: 'GAME_OVER', payload: { winnerId } });
      this.updateState({ phase: 'GAME_OVER', winnerId });
    } else {
      // Set next round starter to the loser (if still alive)
      const loserIdx = playersWithReveals.findIndex((p) => p.id === result.loserId);
      if (loserIdx >= 0 && !playersWithReveals[loserIdx].eliminated) {
        this.updateState({ currentPlayerIndex: loserIdx });
      } else {
        this.updateState({ currentPlayerIndex: this.getNextActivePlayerIndex(loserIdx) });
      }
    }
  }

  continueToNextRound(): void {
    if (this.state.phase === 'GAME_OVER') return;
    this.startRound();
  }

  countMatching(allDice: Record<string, number[]>, face: number): number {
    let count = 0;
    for (const dice of Object.values(allDice)) {
      for (const d of dice) {
        if (face === 1) {
          if (d === 1) count++;
        } else {
          if (d === face || d === 1) count++;
        }
      }
    }
    return count;
  }

  isValidBid(current: Bid | null, proposed: Bid): boolean {
    const totalDice = this.state.players
      .filter((p) => !p.eliminated)
      .reduce((sum, p) => sum + p.diceCount, 0);

    if (proposed.quantity < 1 || proposed.quantity > totalDice) return false;
    if (proposed.face < 1 || proposed.face > 6) return false;

    if (!current) return true;

    const currentIsBago = current.face === 1;
    const proposedIsBago = proposed.face === 1;

    if (currentIsBago && proposedIsBago) {
      // Bago -> Bago: must increase quantity
      return proposed.quantity > current.quantity;
    }

    if (!currentIsBago && !proposedIsBago) {
      // Normal -> Normal: higher quantity, or same quantity with higher face
      if (proposed.quantity > current.quantity) return true;
      if (proposed.quantity === current.quantity && proposed.face > current.face) return true;
      return false;
    }

    if (!currentIsBago && proposedIsBago) {
      // Normal -> Bago: proposed.quantity >= ceil(current.quantity / 2)
      return proposed.quantity >= Math.ceil(current.quantity / 2);
    }

    // Bago -> Normal: proposed.quantity >= 2 * current.quantity + 1
    return proposed.quantity >= 2 * current.quantity + 1;
  }

  isMyTurn(): boolean {
    const me = this.roomService.myPlayerId;
    const activePlayer = this.state.players[this.state.currentPlayerIndex];
    return activePlayer?.id === me && this.state.phase === 'BIDDING';
  }

  getMyPlayer(): DadinhoPlayer | undefined {
    return this.state.players.find((p) => p.id === this.roomService.myPlayerId);
  }

  getTotalDice(): number {
    return this.state.players
      .filter((p) => !p.eliminated)
      .reduce((sum, p) => sum + p.diceCount, 0);
  }

  private getNextActivePlayerIndex(fromIndex: number): number {
    const players = this.state.players;
    let idx = (fromIndex + 1) % players.length;
    let iterations = 0;
    while (players[idx].eliminated && iterations < players.length) {
      idx = (idx + 1) % players.length;
      iterations++;
    }
    return idx;
  }

  private eliminatePlayer(playerId: string): void {
    const players = this.state.players.map((p) =>
      p.id === playerId ? { ...p, eliminated: true, diceCount: 0 } : p
    );
    this.updateState({ players });

    const remaining = players.filter((p) => !p.eliminated);
    if (remaining.length <= 1 && this.roomService.isHost) {
      const winnerId = remaining[0]?.id ?? '';
      this.messageBus.send({ type: 'GAME_OVER', payload: { winnerId } });
      this.updateState({ phase: 'GAME_OVER', winnerId });
    }
  }

  private updateState(partial: Partial<DadinhoState>): void {
    this.stateSubject.next({ ...this.state, ...partial });
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((s) => s.unsubscribe());
  }
}
