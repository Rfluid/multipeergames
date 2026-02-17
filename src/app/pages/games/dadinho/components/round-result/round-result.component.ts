import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RoundResultDisplay } from '../../models/dadinho.model';
import { DiceIconComponent } from '../../../../../shared/components/dice-icon/dice-icon.component';

@Component({
  selector: 'app-round-result',
  standalone: true,
  imports: [CommonModule, DiceIconComponent],
  template: `
    @if (result) {
      <div class="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
        <div class="bg-surface rounded-2xl border border-surface-lighter p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto">
          <h2 class="text-xl font-bold text-text mb-4">Round Result</h2>

          <!-- Bid info -->
          <div class="flex items-center gap-2 mb-4 text-text">
            <span>Bid:</span>
            <span class="font-bold">{{ result.lastBid.quantity }}x</span>
            <app-dice-icon [face]="result.lastBid.face" [size]="28" />
            <span class="text-text-muted">by {{ result.bidderUsername }}</span>
          </div>

          <!-- Revealed dice per player -->
          <div class="space-y-3 mb-4">
            @for (entry of diceEntries; track entry.playerId) {
              <div class="rounded-lg bg-surface-lighter p-3">
                <div class="text-sm font-medium text-text mb-1">{{ entry.username }}</div>
                <div class="flex gap-1 flex-wrap">
                  @for (die of entry.dice; track $index) {
                    <app-dice-icon
                      [face]="die"
                      [size]="28"
                      [highlighted]="isMatch(die)"
                    />
                  }
                </div>
              </div>
            }
          </div>

          <!-- Result summary -->
          <div class="rounded-lg bg-surface-lighter p-4 mb-4">
            <p class="text-text">
              <span class="font-bold">{{ result.matchingCount }}</span> matching dice found.
            </p>
            <p class="text-sm text-text-muted mt-1">{{ result.reason }}</p>
          </div>

          <div class="rounded-lg bg-danger/10 p-3 mb-4">
            <p class="text-danger font-semibold">{{ result.loserUsername }} loses a die!</p>
          </div>

          @if (!gameOver) {
            <button
              (click)="continueGame.emit()"
              class="w-full rounded-lg bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-light"
            >
              Continue
            </button>
          } @else {
            <button
              (click)="backToLobby.emit()"
              class="w-full rounded-lg bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-light"
            >
              Back to Lobby
            </button>
          }
        </div>
      </div>
    }
  `,
})
export class RoundResultComponent {
  @Input() result: RoundResultDisplay | null = null;
  @Input() gameOver = false;
  @Input() playerMap: Record<string, string> = {};
  @Output() continueGame = new EventEmitter<void>();
  @Output() backToLobby = new EventEmitter<void>();

  get diceEntries(): { playerId: string; username: string; dice: number[] }[] {
    if (!this.result) return [];
    return Object.entries(this.result.allDice).map(([playerId, dice]) => ({
      playerId,
      username: this.playerMap[playerId] ?? playerId.slice(0, 8),
      dice,
    }));
  }

  isMatch(die: number): boolean {
    if (!this.result) return false;
    const face = this.result.lastBid.face;
    if (face === 1) return die === 1;
    return die === face || die === 1;
  }
}
