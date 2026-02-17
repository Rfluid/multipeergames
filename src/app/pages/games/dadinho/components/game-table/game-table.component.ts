import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DadinhoPlayer } from '../../models/dadinho.model';
import { Bid } from '@core/models/message.model';
import { PlayerSeatComponent } from '../player-seat/player-seat.component';
import { CurrentBidComponent } from '../current-bid/current-bid.component';

@Component({
  selector: 'app-game-table',
  standalone: true,
  imports: [CommonModule, PlayerSeatComponent, CurrentBidComponent],
  template: `
    <div class="relative mx-auto" [style.width.px]="tableSize" [style.height.px]="tableSize">
      <!-- Center bid display -->
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-surface-lighter border border-surface-lighter"
           [style.width.px]="tableSize * 0.45" [style.height.px]="tableSize * 0.45"
           style="display: flex; align-items: center; justify-content: center;">
        <app-current-bid [bid]="currentBid" [bidderName]="getBidderName()" />
      </div>

      <!-- Player seats positioned in a circle -->
      @for (player of players; track player.id; let i = $index) {
        <div
          class="absolute -translate-x-1/2 -translate-y-1/2"
          [style.left.px]="getPlayerX(i)"
          [style.top.px]="getPlayerY(i)"
        >
          <app-player-seat
            [player]="player"
            [isActive]="i === activePlayerIndex"
            [isCurrentPlayer]="player.id === currentPlayerId"
          />
        </div>
      }
    </div>
  `,
})
export class GameTableComponent {
  @Input() players: DadinhoPlayer[] = [];
  @Input() currentBid: Bid | null = null;
  @Input() activePlayerIndex = 0;
  @Input() currentPlayerId = '';

  get tableSize(): number {
    return Math.min(400, 300 + this.players.length * 15);
  }

  getPlayerX(index: number): number {
    const angle = (2 * Math.PI * index) / this.players.length - Math.PI / 2;
    const radius = this.tableSize * 0.42;
    return this.tableSize / 2 + radius * Math.cos(angle);
  }

  getPlayerY(index: number): number {
    const angle = (2 * Math.PI * index) / this.players.length - Math.PI / 2;
    const radius = this.tableSize * 0.42;
    return this.tableSize / 2 + radius * Math.sin(angle);
  }

  getBidderName(): string {
    if (!this.currentBid) return '';
    return this.players.find((p) => p.id === this.currentBid!.playerId)?.username ?? '';
  }
}
