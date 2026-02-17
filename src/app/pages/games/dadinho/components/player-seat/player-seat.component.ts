import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DadinhoPlayer } from '../../models/dadinho.model';

@Component({
  selector: 'app-player-seat',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      class="flex flex-col items-center gap-1 p-3 rounded-xl transition-all"
      [class.opacity-40]="player.eliminated"
      [class.ring-2]="isActive"
      [class.ring-primary]="isActive"
      [class.ring-offset-2]="isActive"
      [class.ring-offset-surface]="isActive"
    >
      <div
        class="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold"
        [class.bg-primary]="isCurrentPlayer"
        [class.bg-surface-lighter]="!isCurrentPlayer"
        [class.text-white]="isCurrentPlayer"
        [class.text-text]="!isCurrentPlayer"
      >
        {{ player.username.charAt(0).toUpperCase() }}
      </div>
      <span class="text-xs font-medium" [class.text-text]="!player.eliminated" [class.text-text-muted]="player.eliminated">
        {{ player.username }}
      </span>
      <span class="text-xs text-text-muted">
        {{ player.eliminated ? 'Out' : player.diceCount + 'd' }}
      </span>
    </div>
  `,
})
export class PlayerSeatComponent {
  @Input() player!: DadinhoPlayer;
  @Input() isActive = false;
  @Input() isCurrentPlayer = false;
}
