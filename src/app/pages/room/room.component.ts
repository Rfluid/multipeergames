import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { RoomService } from '@core/services/room.service';
import { MessageBusService } from '@core/services/message-bus.service';
import { Player } from '@core/models/room.model';
import { PlayerListComponent } from './components/player-list/player-list.component';
import { InvitePanelComponent } from './components/invite-panel/invite-panel.component';
import { AnswerInputComponent } from './components/answer-input/answer-input.component';

@Component({
  selector: 'app-room',
  standalone: true,
  imports: [CommonModule, PlayerListComponent, InvitePanelComponent, AnswerInputComponent],
  template: `
    <div class="min-h-screen bg-bg flex flex-col items-center px-4 py-8">
      <div class="w-full max-w-2xl">
        <div class="flex items-center justify-between mb-8">
          <div>
            <h1 class="text-2xl font-bold text-text">{{ roomName }}</h1>
            <p class="text-sm text-text-muted">Lobby</p>
          </div>
          <button
            (click)="leaveRoom()"
            class="rounded-lg bg-surface-lighter px-4 py-2 text-sm text-text-muted hover:text-text transition-colors"
          >
            Leave
          </button>
        </div>

        <div class="space-y-6">
          <app-player-list [players]="players" />

          @if (isHost) {
            <app-invite-panel />
            <app-answer-input />

            <button
              (click)="startGame()"
              [disabled]="players.length < 2"
              class="w-full rounded-lg bg-primary px-6 py-4 text-lg font-bold text-white transition-colors hover:bg-primary-light disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Start Game
            </button>
          } @else {
            <div class="rounded-lg bg-surface-lighter p-6 text-center">
              <p class="text-text-muted">Waiting for host to start the game...</p>
            </div>
          }
        </div>
      </div>
    </div>
  `,
})
export class RoomComponent implements OnInit, OnDestroy {
  players: Player[] = [];
  isHost = false;
  roomName = '';
  private subscriptions: Subscription[] = [];

  constructor(
    private roomService: RoomService,
    private messageBus: MessageBusService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    if (!this.roomService.roomConfig) {
      this.router.navigate(['/']);
      return;
    }

    this.roomName = this.roomService.roomConfig.roomName;

    const playersSub = this.roomService.players$.subscribe((p) => (this.players = p));
    const hostSub = this.roomService.isHost$.subscribe((h) => (this.isHost = h));
    this.subscriptions.push(playersSub, hostSub);

    // Guest: listen for game start
    if (!this.roomService.isHost) {
      const startSub = this.messageBus.ofType('GAME_START').subscribe(() => {
        this.router.navigate(['/game/dadinho']);
      });
      this.subscriptions.push(startSub);
    }
  }

  startGame(): void {
    this.messageBus.send({ type: 'GAME_START', payload: {} });
    this.router.navigate(['/game/dadinho']);
  }

  leaveRoom(): void {
    this.roomService.reset();
    this.router.navigate(['/']);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((s) => s.unsubscribe());
  }
}
