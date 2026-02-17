import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WebRTCService } from '@core/services/webrtc.service';
import { SignalingService } from '@core/services/signaling.service';
import { RoomService } from '@core/services/room.service';

@Component({
  selector: 'app-answer-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-3">
      <h3 class="text-sm font-semibold text-text-muted uppercase tracking-wide">Accept Player</h3>
      <textarea
        [(ngModel)]="answerCode"
        rows="3"
        placeholder="Paste the answer code from the joining player..."
        class="w-full rounded-lg bg-surface-lighter border border-surface-lighter px-4 py-2.5 text-text placeholder-text-muted/50 focus:outline-none focus:border-primary font-mono text-xs"
      ></textarea>
      <button
        (click)="acceptAnswer()"
        [disabled]="!answerCode.trim() || processing"
        class="w-full rounded-lg bg-success/20 px-4 py-3 font-medium text-success transition-colors hover:bg-success/30 disabled:opacity-40"
      >
        {{ processing ? 'Connecting...' : 'Accept Connection' }}
      </button>
      @if (error) {
        <p class="text-sm text-danger">{{ error }}</p>
      }
      @if (successMessage) {
        <p class="text-sm text-success">{{ successMessage }}</p>
      }
    </div>
  `,
})
export class AnswerInputComponent {
  answerCode = '';
  processing = false;
  error = '';
  successMessage = '';

  constructor(
    private webrtc: WebRTCService,
    private signaling: SignalingService,
    private roomService: RoomService,
  ) {}

  async acceptAnswer(): Promise<void> {
    this.processing = true;
    this.error = '';
    this.successMessage = '';

    try {
      const decoded = await this.signaling.decodeAnswer(this.answerCode);

      // Validate password if set
      const config = this.roomService.roomConfig;
      if (config?.password && decoded.player.password !== config.password) {
        this.error = 'Incorrect password.';
        this.processing = false;
        return;
      }

      const allPeerIds = this.webrtc.getAllPeerIds();
      const connectedIds = this.webrtc.getConnectedPeerIds();
      const pendingId = allPeerIds.find((id) => !connectedIds.includes(id));

      if (pendingId) {
        await this.webrtc.handleAnswer(pendingId, decoded.sdp);

        // Wait for connection to open then add player
        const sub = this.webrtc.onPeerConnect$.subscribe((connectedPeerId) => {
          if (connectedPeerId === pendingId) {
            sub.unsubscribe();
            this.roomService.addPlayer({
              id: pendingId,
              username: decoded.player.username,
              isHost: false,
              isConnected: true,
            });
            this.successMessage = `${decoded.player.username} connected!`;
            this.answerCode = '';
          }
        });
      } else {
        this.error = 'No pending invite found. Generate an invite first.';
      }
    } catch {
      this.error = 'Invalid answer code. Please check and try again.';
    } finally {
      this.processing = false;
    }
  }
}
