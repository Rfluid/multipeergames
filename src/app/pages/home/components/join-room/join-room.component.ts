import { Component, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SignalingService, InvitePayload } from '@core/services/signaling.service';
import { WebRTCService } from '@core/services/webrtc.service';
import { CopyButtonComponent } from '../../../../shared/components/copy-button/copy-button.component';

@Component({
  selector: 'app-join-room',
  standalone: true,
  imports: [CommonModule, FormsModule, CopyButtonComponent],
  template: `
    <div class="space-y-4">
      <h2 class="text-xl font-bold text-text">Join Room</h2>

      @if (step === 'paste') {
        <div>
          <label class="block text-sm text-text-muted mb-1">Paste Invite Code</label>
          <textarea
            [(ngModel)]="inviteCode"
            rows="4"
            placeholder="Paste the invite code here..."
            class="w-full rounded-lg bg-surface-lighter border border-surface-lighter px-4 py-2.5 text-text placeholder-text-muted/50 focus:outline-none focus:border-primary font-mono text-xs"
          ></textarea>
        </div>
        <button
          (click)="decodeInvite()"
          [disabled]="!inviteCode.trim()"
          class="w-full rounded-lg bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-light disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Decode Invite
        </button>
        @if (error) {
          <p class="text-sm text-danger">{{ error }}</p>
        }
      }

      @if (step === 'info') {
        <div class="rounded-lg bg-surface-lighter p-4 space-y-2">
          <p class="text-sm"><span class="text-text-muted">Room:</span> <span class="text-text font-medium">{{ invite?.config?.roomName }}</span></p>
          <p class="text-sm"><span class="text-text-muted">Game:</span> <span class="text-text font-medium">Dadinho</span></p>
          <p class="text-sm"><span class="text-text-muted">Dice/Player:</span> <span class="text-text font-medium">{{ invite?.config?.gameSettings?.dicePerPlayer }}</span></p>
        </div>

        <div>
          <label class="block text-sm text-text-muted mb-1">Your Username</label>
          <input
            [(ngModel)]="username"
            type="text"
            placeholder="Enter your username"
            class="w-full rounded-lg bg-surface-lighter border border-surface-lighter px-4 py-2.5 text-text placeholder-text-muted/50 focus:outline-none focus:border-primary"
          />
        </div>

        @if (invite?.config?.password) {
          <div>
            <label class="block text-sm text-text-muted mb-1">Room Password</label>
            <input
              [(ngModel)]="password"
              type="password"
              placeholder="Enter room password"
              class="w-full rounded-lg bg-surface-lighter border border-surface-lighter px-4 py-2.5 text-text placeholder-text-muted/50 focus:outline-none focus:border-primary"
            />
          </div>
        }

        <button
          (click)="generateAnswer()"
          [disabled]="!username.trim() || generating"
          class="w-full rounded-lg bg-primary px-6 py-3 font-semibold text-white transition-colors hover:bg-primary-light disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {{ generating ? 'Generating...' : 'Generate Answer Code' }}
        </button>
      }

      @if (step === 'answer') {
        <div>
          <label class="block text-sm text-text-muted mb-1">Copy this Answer Code and send it to the host</label>
          <textarea
            [value]="answerCode"
            readonly
            rows="4"
            class="w-full rounded-lg bg-surface-lighter border border-surface-lighter px-4 py-2.5 text-text font-mono text-xs"
          ></textarea>
          <div class="mt-2">
            <app-copy-button [text]="answerCode" />
          </div>
        </div>
        <p class="text-sm text-text-muted">Waiting for host to accept your connection...</p>
      }
    </div>
  `,
})
export class JoinRoomComponent {
  @Output() joined = new EventEmitter<{ peerId: string; config: any; username: string }>();

  step: 'paste' | 'info' | 'answer' = 'paste';
  inviteCode = '';
  username = '';
  password = '';
  answerCode = '';
  error = '';
  generating = false;
  invite: InvitePayload | null = null;
  private peerId = '';

  constructor(
    private signaling: SignalingService,
    private webrtc: WebRTCService,
  ) {}

  async decodeInvite(): Promise<void> {
    try {
      this.error = '';
      this.invite = await this.signaling.decodeInvite(this.inviteCode);
      this.step = 'info';
    } catch {
      this.error = 'Invalid invite code. Please check and try again.';
    }
  }

  async generateAnswer(): Promise<void> {
    if (!this.invite) return;
    this.generating = true;

    try {
      this.peerId = crypto.randomUUID();
      const answerSdp = await this.webrtc.createAnswer(this.peerId, this.invite.sdp);
      this.answerCode = await this.signaling.encodeAnswer(answerSdp, {
        username: this.username.trim(),
        ...(this.password ? { password: this.password } : {}),
      });
      this.step = 'answer';

      // Listen for connection to complete
      const sub = this.webrtc.onPeerConnect$.subscribe(() => {
        sub.unsubscribe();
        this.joined.emit({
          peerId: this.peerId,
          config: this.invite!.config,
          username: this.username.trim(),
        });
      });
    } catch {
      this.error = 'Failed to generate answer. Please try again.';
    } finally {
      this.generating = false;
    }
  }
}
