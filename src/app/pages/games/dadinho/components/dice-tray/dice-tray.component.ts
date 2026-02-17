import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DiceIconComponent } from '../../../../../shared/components/dice-icon/dice-icon.component';

@Component({
  selector: 'app-dice-tray',
  standalone: true,
  imports: [CommonModule, DiceIconComponent],
  template: `
    <div class="rounded-xl bg-surface border border-surface-lighter p-4">
      <h3 class="text-sm font-semibold text-text-muted mb-3">Your Dice</h3>
      <div class="flex gap-2 flex-wrap justify-center">
        @for (die of dice; track $index) {
          <div class="transition-transform" [class.animate-bounce]="animating">
            <app-dice-icon [face]="die" [size]="52" />
          </div>
        }
        @if (dice.length === 0) {
          <p class="text-text-muted text-sm">You've been eliminated</p>
        }
      </div>
    </div>
  `,
})
export class DiceTrayComponent {
  @Input() dice: number[] = [];
  @Input() animating = false;
}
