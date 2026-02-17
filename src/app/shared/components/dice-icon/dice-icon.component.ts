import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dice-icon',
  standalone: true,
  imports: [CommonModule],
  template: `
    <svg [attr.width]="size" [attr.height]="size" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect x="2" y="2" width="96" height="96" rx="16" ry="16"
            [attr.fill]="highlighted ? '#fbbf24' : '#e2e0ea'" stroke="#363252" stroke-width="3"/>
      @switch (face) {
        @case (1) {
          <circle cx="50" cy="50" r="10" fill="#1e1b2e"/>
        }
        @case (2) {
          <circle cx="30" cy="30" r="10" fill="#1e1b2e"/>
          <circle cx="70" cy="70" r="10" fill="#1e1b2e"/>
        }
        @case (3) {
          <circle cx="30" cy="30" r="10" fill="#1e1b2e"/>
          <circle cx="50" cy="50" r="10" fill="#1e1b2e"/>
          <circle cx="70" cy="70" r="10" fill="#1e1b2e"/>
        }
        @case (4) {
          <circle cx="30" cy="30" r="10" fill="#1e1b2e"/>
          <circle cx="70" cy="30" r="10" fill="#1e1b2e"/>
          <circle cx="30" cy="70" r="10" fill="#1e1b2e"/>
          <circle cx="70" cy="70" r="10" fill="#1e1b2e"/>
        }
        @case (5) {
          <circle cx="30" cy="30" r="10" fill="#1e1b2e"/>
          <circle cx="70" cy="30" r="10" fill="#1e1b2e"/>
          <circle cx="50" cy="50" r="10" fill="#1e1b2e"/>
          <circle cx="30" cy="70" r="10" fill="#1e1b2e"/>
          <circle cx="70" cy="70" r="10" fill="#1e1b2e"/>
        }
        @case (6) {
          <circle cx="30" cy="26" r="10" fill="#1e1b2e"/>
          <circle cx="70" cy="26" r="10" fill="#1e1b2e"/>
          <circle cx="30" cy="50" r="10" fill="#1e1b2e"/>
          <circle cx="70" cy="50" r="10" fill="#1e1b2e"/>
          <circle cx="30" cy="74" r="10" fill="#1e1b2e"/>
          <circle cx="70" cy="74" r="10" fill="#1e1b2e"/>
        }
      }
    </svg>
  `,
  styles: [`:host { display: inline-block; line-height: 0; }`]
})
export class DiceIconComponent {
  @Input() face: number = 1;
  @Input() size: number = 40;
  @Input() highlighted: boolean = false;
}
