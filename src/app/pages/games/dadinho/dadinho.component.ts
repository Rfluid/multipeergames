import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { DadinhoStateService } from './services/dadinho-state.service';
import { DadinhoState } from './models/dadinho.model';
import { RoomService } from '@core/services/room.service';
import { GameTableComponent } from './components/game-table/game-table.component';
import { DiceTrayComponent } from './components/dice-tray/dice-tray.component';
import { BidPanelComponent } from './components/bid-panel/bid-panel.component';
import { BidHistoryComponent } from './components/bid-history/bid-history.component';
import { RoundResultComponent } from './components/round-result/round-result.component';
import { Bid } from '@core/models/message.model';

@Component({
  selector: 'app-dadinho',
  standalone: true,
  imports: [
    CommonModule,
    GameTableComponent,
    DiceTrayComponent,
    BidPanelComponent,
    BidHistoryComponent,
    RoundResultComponent,
  ],
  providers: [DadinhoStateService],
  template: `
    <div class="min-h-screen bg-bg flex flex-col items-center px-4 py-6">
      <div class="w-full max-w-4xl">
        <!-- Header -->
        <div class="flex items-center justify-between mb-6">
          <div>
            <h1 class="text-xl font-bold text-text">Dadinho</h1>
            <p class="text-sm text-text-muted">
              Round {{ state.roundNumber }}
              @if (state.phase === 'COMMITTING') { - Rolling dice... }
              @if (state.phase === 'BIDDING') { - {{ getCurrentPlayerName() }}'s turn }
              @if (state.phase === 'REVEALING') { - Revealing dice... }
            </p>
          </div>
        </div>

        <!-- Game Table -->
        <div class="flex justify-center mb-6">
          <app-game-table
            [players]="state.players"
            [currentBid]="state.currentBid"
            [activePlayerIndex]="state.currentPlayerIndex"
            [currentPlayerId]="myPlayerId"
          />
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <!-- Left column: dice tray + bid panel -->
          <div class="space-y-4">
            <app-dice-tray
              [dice]="state.localDice"
              [animating]="state.phase === 'COMMITTING'"
            />

            @if (gameService.isMyTurn() && state.phase === 'BIDDING') {
              <app-bid-panel
                [currentBid]="state.currentBid"
                [maxDice]="gameService.getTotalDice()"
                [canDoubt]="!!state.currentBid"
                [validateFn]="validateBid"
                (bidPlaced)="onBidPlaced($event)"
                (doubt)="onDoubt()"
              />
            } @else if (state.phase === 'BIDDING') {
              <div class="rounded-xl bg-surface border border-surface-lighter p-4 text-center">
                <p class="text-text-muted">Waiting for {{ getCurrentPlayerName() }}...</p>
              </div>
            }
          </div>

          <!-- Right column: bid history -->
          <div>
            <app-bid-history [history]="state.bidHistory" />
          </div>
        </div>

        <!-- Round result overlay -->
        @if (state.phase === 'ROUND_RESULT' || state.phase === 'GAME_OVER') {
          <app-round-result
            [result]="state.roundResult"
            [gameOver]="state.phase === 'GAME_OVER'"
            [playerMap]="playerMap"
            (continueGame)="onContinue()"
            (backToLobby)="onBackToLobby()"
          />
        }

        <!-- Game Over banner -->
        @if (state.phase === 'GAME_OVER' && !state.roundResult) {
          <div class="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div class="bg-surface rounded-2xl border border-surface-lighter p-8 text-center">
              <h2 class="text-3xl font-bold text-secondary mb-4">Game Over!</h2>
              <p class="text-text text-lg mb-6">{{ getWinnerName() }} wins!</p>
              <button
                (click)="onBackToLobby()"
                class="rounded-lg bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-light"
              >
                Back to Lobby
              </button>
            </div>
          </div>
        }
      </div>
    </div>
  `,
})
export class DadinhoComponent implements OnInit, OnDestroy {
  state: DadinhoState = {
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
  };

  myPlayerId = '';
  playerMap: Record<string, string> = {};
  validateBid: (current: Bid | null, proposed: Bid) => boolean;

  private subscription?: Subscription;

  constructor(
    public gameService: DadinhoStateService,
    private roomService: RoomService,
    private router: Router,
  ) {
    this.validateBid = this.gameService.isValidBid.bind(this.gameService);
  }

  ngOnInit(): void {
    if (!this.roomService.roomConfig) {
      this.router.navigate(['/']);
      return;
    }

    this.myPlayerId = this.roomService.myPlayerId;
    this.gameService.initialize();

    this.subscription = this.gameService.state$.subscribe((s) => {
      this.state = s;
      this.playerMap = {};
      for (const p of s.players) {
        this.playerMap[p.id] = p.username;
      }
    });
  }

  getCurrentPlayerName(): string {
    return this.state.players[this.state.currentPlayerIndex]?.username ?? '';
  }

  getWinnerName(): string {
    const winner = this.state.players.find((p) => p.id === this.state.winnerId);
    return winner?.username ?? '';
  }

  onBidPlaced(event: { quantity: number; face: number }): void {
    this.gameService.placeBid(event.quantity, event.face);
  }

  onDoubt(): void {
    this.gameService.callDoubt();
  }

  onContinue(): void {
    this.gameService.continueToNextRound();
  }

  onBackToLobby(): void {
    this.router.navigate(['/room']);
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }
}
