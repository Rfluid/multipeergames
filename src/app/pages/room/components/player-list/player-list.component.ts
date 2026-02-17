import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Player } from '@core/models/room.model';

@Component({
  selector: 'app-player-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="space-y-2">
      <h3 class="text-sm font-semibold text-text-muted uppercase tracking-wide">Players ({{ players.length }})</h3>
      @for (player of players; track player.id) {
        <div class="flex items-center gap-3 rounded-lg bg-surface-lighter px-4 py-3">
          <div
            class="h-2.5 w-2.5 rounded-full"
            [class.bg-success]="player.isConnected"
            [class.bg-danger]="!player.isConnected"
          ></div>
          <span class="text-text font-medium">{{ player.username }}</span>
          @if (player.isHost) {
            <span class="ml-auto rounded-full bg-primary/20 px-2 py-0.5 text-xs text-primary-light">Host</span>
          }
        </div>
      }
    </div>
  `,
})
export class PlayerListComponent {
  @Input() players: Player[] = [];
}
