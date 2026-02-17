import { Component, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RoomConfig } from '@core/models/room.model';

@Component({
  selector: 'app-create-room',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="space-y-4">
      <h2 class="text-xl font-bold text-text">Create Room</h2>

      <div>
        <label class="block text-sm text-text-muted mb-1">Room Name</label>
        <input
          [(ngModel)]="roomName"
          type="text"
          placeholder="My Game Room"
          class="w-full rounded-lg bg-surface-lighter border border-surface-lighter px-4 py-2.5 text-text placeholder-text-muted/50 focus:outline-none focus:border-primary"
        />
      </div>

      <div>
        <label class="block text-sm text-text-muted mb-1">Your Username</label>
        <input
          [(ngModel)]="username"
          type="text"
          placeholder="Player 1"
          class="w-full rounded-lg bg-surface-lighter border border-surface-lighter px-4 py-2.5 text-text placeholder-text-muted/50 focus:outline-none focus:border-primary"
        />
      </div>

      <div>
        <label class="block text-sm text-text-muted mb-1">Dice per Player</label>
        <input
          [(ngModel)]="dicePerPlayer"
          type="number"
          min="1"
          max="10"
          class="w-full rounded-lg bg-surface-lighter border border-surface-lighter px-4 py-2.5 text-text focus:outline-none focus:border-primary"
        />
      </div>

      <div>
        <label class="block text-sm text-text-muted mb-1">Password (optional)</label>
        <input
          [(ngModel)]="password"
          type="password"
          placeholder="Leave empty for no password"
          class="w-full rounded-lg bg-surface-lighter border border-surface-lighter px-4 py-2.5 text-text placeholder-text-muted/50 focus:outline-none focus:border-primary"
        />
      </div>

      <button
        (click)="create()"
        [disabled]="!roomName.trim() || !username.trim()"
        class="w-full rounded-lg bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-light disabled:opacity-40 disabled:cursor-not-allowed"
      >
        Create Room
      </button>
    </div>
  `,
})
export class CreateRoomComponent {
  @Output() roomCreated = new EventEmitter<{ config: RoomConfig; username: string }>();

  roomName = '';
  username = '';
  dicePerPlayer = 5;
  password = '';

  create(): void {
    const config: RoomConfig = {
      roomName: this.roomName.trim(),
      gameType: 'dadinho',
      gameSettings: { dicePerPlayer: this.dicePerPlayer },
      ...(this.password ? { password: this.password } : {}),
    };
    this.roomCreated.emit({ config, username: this.username.trim() });
  }
}
