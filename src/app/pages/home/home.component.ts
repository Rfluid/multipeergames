import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { GameCardComponent } from './components/game-card/game-card.component';
import { CreateRoomComponent } from './components/create-room/create-room.component';
import { JoinRoomComponent } from './components/join-room/join-room.component';
import { RoomConfig } from '@core/models/room.model';
import { RoomService } from '@core/services/room.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, GameCardComponent, CreateRoomComponent, JoinRoomComponent],
  template: `
    <div class="min-h-screen bg-bg flex flex-col items-center px-4 py-12">
      <header class="text-center mb-12">
        <h1 class="text-4xl font-bold text-text mb-2">MultiPeerGames</h1>
        <p class="text-text-muted">Serverless multiplayer minigames via WebRTC</p>
      </header>

      <div class="w-full max-w-4xl">
        <!-- Game Selection -->
        <section class="mb-8">
          <h2 class="text-lg font-semibold text-text-muted mb-4">Choose a Game</h2>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <app-game-card
              name="Dadinho"
              icon="🎲"
              description="A Liar's Dice variant. Bluff your way to victory!"
              playerRange="2-8 players"
              [active]="true"
              (selected)="selectGame()"
            />
          </div>
        </section>

        <!-- Action Panels -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="rounded-2xl border border-surface-lighter bg-surface p-6">
            <app-create-room (roomCreated)="onRoomCreated($event)" />
          </div>
          <div class="rounded-2xl border border-surface-lighter bg-surface p-6">
            <app-join-room (joined)="onJoined($event)" />
          </div>
        </div>
      </div>
    </div>
  `,
})
export class HomeComponent {
  constructor(
    private router: Router,
    private roomService: RoomService,
  ) {}

  selectGame(): void {
    // Only one game for now
  }

  onRoomCreated(event: { config: RoomConfig; username: string }): void {
    const playerId = crypto.randomUUID();
    this.roomService.initAsHost(playerId, event.username, event.config);
    this.router.navigate(['/room']);
  }

  onJoined(event: { peerId: string; config: any; username: string }): void {
    this.roomService.initAsGuest(event.peerId, event.username, event.config);
    this.router.navigate(['/room']);
  }
}
