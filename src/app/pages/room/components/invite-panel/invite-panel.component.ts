import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WebRTCService } from '@core/services/webrtc.service';
import { SignalingService } from '@core/services/signaling.service';
import { RoomService } from '@core/services/room.service';
import { CopyButtonComponent } from '../../../../shared/components/copy-button/copy-button.component';

@Component({
  selector: 'app-invite-panel',
  standalone: true,
  imports: [CommonModule, CopyButtonComponent],
  template: `
    <div class="space-y-3">
      <h3 class="text-sm font-semibold text-text-muted uppercase tracking-wide">Invite Players</h3>

      @if (!inviteCode) {
        <button
          (click)="generateInvite()"
          [disabled]="generating"
          class="w-full rounded-lg bg-secondary/20 px-4 py-3 font-medium text-secondary-light transition-colors hover:bg-secondary/30 disabled:opacity-40"
        >
          {{ generating ? 'Generating...' : 'Generate Invite Code' }}
        </button>
      } @else {
        <div>
          <textarea
            [value]="inviteCode"
            readonly
            rows="3"
            class="w-full rounded-lg bg-surface-lighter border border-surface-lighter px-4 py-2.5 text-text font-mono text-xs"
          ></textarea>
          <div class="mt-2 flex gap-2">
            <app-copy-button [text]="inviteCode" />
            <button
              (click)="resetInvite()"
              class="px-4 py-2 rounded-lg text-sm font-medium bg-surface-lighter text-text-muted hover:text-text transition-colors"
            >
              New Invite
            </button>
          </div>
        </div>
      }
    </div>
  `,
})
export class InvitePanelComponent {
  inviteCode = '';
  generating = false;
  private pendingPeerId = '';

  constructor(
    private webrtc: WebRTCService,
    private signaling: SignalingService,
    private roomService: RoomService,
  ) {}

  async generateInvite(): Promise<void> {
    this.generating = true;
    try {
      this.pendingPeerId = crypto.randomUUID();
      const offer = await this.webrtc.createOffer(this.pendingPeerId);
      this.inviteCode = await this.signaling.encodeInvite(offer, this.roomService.roomConfig!);
    } catch (e) {
      console.error('Failed to generate invite', e);
    } finally {
      this.generating = false;
    }
  }

  resetInvite(): void {
    if (this.pendingPeerId) {
      this.webrtc.closeConnection(this.pendingPeerId);
    }
    this.inviteCode = '';
    this.pendingPeerId = '';
  }
}
