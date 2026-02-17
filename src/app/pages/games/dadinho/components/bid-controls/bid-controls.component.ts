import { Component, Input, Output, EventEmitter, OnChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DiceIconComponent } from '../../../../../shared/components/dice-icon/dice-icon.component';
import { Bid } from '@core/models/message.model';

@Component({
  selector: 'app-bid-controls',
  standalone: true,
  imports: [CommonModule, DiceIconComponent],
  template: `
    <div class="space-y-4">
      <!-- Quantity selector -->
      <div>
        <label class="block text-sm text-text-muted mb-2">Quantity</label>
        <div class="flex items-center gap-3">
          <button
            (click)="changeQuantity(-1)"
            [disabled]="quantity <= 1"
            class="w-10 h-10 rounded-lg bg-surface-lighter text-text font-bold text-lg hover:bg-surface-lighter/80 disabled:opacity-30 transition-colors"
          >
            -
          </button>
          <span class="text-2xl font-bold text-text w-12 text-center">{{ quantity }}</span>
          <button
            (click)="changeQuantity(1)"
            [disabled]="quantity >= maxDice"
            class="w-10 h-10 rounded-lg bg-surface-lighter text-text font-bold text-lg hover:bg-surface-lighter/80 disabled:opacity-30 transition-colors"
          >
            +
          </button>
        </div>
      </div>

      <!-- Face selector -->
      <div>
        <label class="block text-sm text-text-muted mb-2">Face</label>
        <div class="flex gap-2">
          @for (f of [1, 2, 3, 4, 5, 6]; track f) {
            <button
              (click)="selectFace(f)"
              class="rounded-lg p-1 transition-all"
              [class.ring-2]="face === f"
              [class.ring-primary]="face === f"
              [class.opacity-100]="face === f"
              [class.opacity-60]="face !== f"
              [class.hover:opacity-80]="face !== f"
            >
              <app-dice-icon [face]="f" [size]="40" />
            </button>
          }
        </div>
      </div>

      <!-- Action buttons -->
      <div class="flex gap-3">
        <button
          (click)="onBid()"
          [disabled]="!isBidValid"
          class="flex-1 rounded-lg bg-primary px-4 py-3 font-semibold text-white transition-colors hover:bg-primary-light disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Place Bid
        </button>
        @if (canDoubt) {
          <button
            (click)="doubt.emit()"
            class="flex-1 rounded-lg bg-danger px-4 py-3 font-semibold text-white transition-colors hover:bg-danger/80"
          >
            Doubt!
          </button>
        }
      </div>
    </div>
  `,
})
export class BidControlsComponent implements OnChanges {
  @Input() currentBid: Bid | null = null;
  @Input() maxDice = 30;
  @Input() canDoubt = false;
  @Input() validateFn: ((current: Bid | null, proposed: Bid) => boolean) | null = null;

  @Output() bidPlaced = new EventEmitter<{ quantity: number; face: number }>();
  @Output() doubt = new EventEmitter<void>();

  quantity = 1;
  face = 2;

  get isBidValid(): boolean {
    if (!this.validateFn) return true;
    return this.validateFn(this.currentBid, {
      playerId: '',
      quantity: this.quantity,
      face: this.face,
    });
  }

  ngOnChanges(): void {
    if (this.currentBid) {
      this.quantity = this.currentBid.quantity;
      this.face = this.currentBid.face;
      // Auto-increment to next valid bid
      if (this.face < 6) {
        this.face = this.currentBid.face + 1;
      } else {
        this.quantity = this.currentBid.quantity + 1;
        this.face = 2;
      }
    }
  }

  changeQuantity(delta: number): void {
    this.quantity = Math.max(1, Math.min(this.maxDice, this.quantity + delta));
  }

  selectFace(f: number): void {
    this.face = f;
  }

  onBid(): void {
    if (this.isBidValid) {
      this.bidPlaced.emit({ quantity: this.quantity, face: this.face });
    }
  }
}
