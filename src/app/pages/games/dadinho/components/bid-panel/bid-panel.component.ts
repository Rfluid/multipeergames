import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Bid } from '@core/models/message.model';
import { BidControlsComponent } from '../bid-controls/bid-controls.component';

@Component({
  selector: 'app-bid-panel',
  standalone: true,
  imports: [CommonModule, BidControlsComponent],
  template: `
    <div class="rounded-xl bg-surface border border-surface-lighter p-4">
      <h3 class="text-sm font-semibold text-text-muted mb-3">Your Turn</h3>
      <app-bid-controls
        [currentBid]="currentBid"
        [maxDice]="maxDice"
        [canDoubt]="canDoubt"
        [validateFn]="validateFn"
        (bidPlaced)="bidPlaced.emit($event)"
        (doubt)="doubt.emit()"
      />
    </div>
  `,
})
export class BidPanelComponent {
  @Input() currentBid: Bid | null = null;
  @Input() maxDice = 30;
  @Input() canDoubt = false;
  @Input() validateFn: ((current: Bid | null, proposed: Bid) => boolean) | null = null;
  @Output() bidPlaced = new EventEmitter<{ quantity: number; face: number }>();
  @Output() doubt = new EventEmitter<void>();
}
