import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-copy-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button
      (click)="copy()"
      class="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
      [class]="copied
        ? 'bg-success/20 text-success'
        : 'bg-primary/20 text-primary-light hover:bg-primary/30'"
    >
      {{ copied ? 'Copied!' : 'Copy' }}
    </button>
  `,
  styles: [`:host { display: inline-block; }`]
})
export class CopyButtonComponent {
  @Input() text = '';
  copied = false;

  async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.text);
      this.copied = true;
      setTimeout(() => (this.copied = false), 2000);
    } catch {
      // Fallback for older browsers
      const textarea = document.createElement('textarea');
      textarea.value = this.text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      this.copied = true;
      setTimeout(() => (this.copied = false), 2000);
    }
  }
}
