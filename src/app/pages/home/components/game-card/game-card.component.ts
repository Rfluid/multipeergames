import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-game-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button
      (click)="selected.emit()"
      class="group relative w-full rounded-2xl border-2 border-surface-lighter bg-surface p-6 text-left transition-all hover:border-primary hover:shadow-lg"
      [ngClass]="active ? 'border-primary shadow-lg' : ''"
    >
      <div class="text-3xl mb-3">{{ icon }}</div>
      <h3 class="text-lg font-bold text-text mb-1">{{ name }}</h3>
      <p class="text-sm text-text-muted">{{ description }}</p>
      <div class="mt-3 text-xs text-text-muted">{{ playerRange }}</div>
    </button>
  `,
})
export class GameCardComponent {
  @Input() name = '';
  @Input() icon = '';
  @Input() description = '';
  @Input() playerRange = '';
  @Input() active = false;
  @Output() selected = new EventEmitter<void>();
}
