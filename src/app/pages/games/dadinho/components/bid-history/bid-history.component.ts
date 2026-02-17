import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BidHistoryEntry } from '../../models/dadinho.model';
import { DiceIconComponent } from '../../../../../shared/components/dice-icon/dice-icon.component';

@Component({
  selector: 'app-bid-history',
  standalone: true,
  imports: [CommonModule, DiceIconComponent],
  template: `
    <div class="rounded-xl bg-surface border border-surface-lighter p-4">
      <h3 class="text-sm font-semibold text-text-muted mb-3">Bid History</h3>
      <div class="max-h-48 overflow-y-auto space-y-2 scrollbar-thin">
        @for (entry of history; track $index) {
          <div
            class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm"
            [ngClass]="entry.type === 'doubt' ? 'bg-red-500/10' : 'bg-surface-lighter'"
          >
            <span class="font-medium text-text">{{ entry.username }}</span>
            @if (entry.type === 'bid' && entry.bid) {
              <span class="text-text-muted">bid</span>
              <span class="font-bold text-text">{{ entry.bid.quantity }}x</span>
              <app-dice-icon [face]="entry.bid.face" [size]="20" />
            } @else {
              <span class="text-danger font-semibold">called Doubt!</span>
            }
          </div>
        }
        @if (history.length === 0) {
          <p class="text-text-muted text-sm text-center">No bids yet</p>
        }
      </div>
    </div>
  `,
})
export class BidHistoryComponent {
  @Input() history: BidHistoryEntry[] = [];
}
