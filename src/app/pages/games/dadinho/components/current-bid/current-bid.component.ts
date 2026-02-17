import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Bid } from '@core/models/message.model';
import { DiceIconComponent } from '../../../../../shared/components/dice-icon/dice-icon.component';

@Component({
  selector: 'app-current-bid',
  standalone: true,
  imports: [CommonModule, DiceIconComponent],
  template: `
    <div class="flex flex-col items-center gap-2 p-4">
      @if (bid) {
        <span class="text-sm text-text-muted">Current Bid</span>
        <div class="flex items-center gap-3">
          <span class="text-3xl font-bold text-text">{{ bid.quantity }}x</span>
          <app-dice-icon [face]="bid.face" [size]="48" />
        </div>
        <span class="text-xs text-text-muted">by {{ bidderName }}</span>
      } @else {
        <span class="text-text-muted">No bids yet</span>
      }
    </div>
  `,
})
export class CurrentBidComponent {
  @Input() bid: Bid | null = null;
  @Input() bidderName = '';
}
