import { Injectable, OnDestroy } from "@angular/core";
import { Subject, Observable, Subscription } from "rxjs";
import { filter, map } from "rxjs/operators";
import { GameMessage, MessageEnvelope } from "@core/models/message.model";
import { WebRTCService } from "./webrtc.service";

@Injectable({ providedIn: "root" })
export class MessageBusService implements OnDestroy {
    private isHost = false;
    private myId = "";
    private messagesSubject = new Subject<MessageEnvelope>();
    private subscriptions: Subscription[] = [];

    messages$: Observable<MessageEnvelope> = this.messagesSubject.asObservable();

    constructor(private webrtc: WebRTCService) {}

    initialize(myId: string, isHost: boolean): void {
        this.myId = myId;
        this.isHost = isHost;
        this.cleanup();

        const sub = this.webrtc.onMessage$.subscribe(({ peerId, data }) => {
            const envelope: MessageEnvelope = { from: peerId, message: data };

            if (this.isHost) {
                // Host: process locally and relay to all other peers
                this.messagesSubject.next(envelope);
                this.webrtc.broadcast(data, peerId);
            } else {
                // Guest: just process locally (all messages come from host)
                this.messagesSubject.next(envelope);
            }
        });

        this.subscriptions.push(sub);
    }

    send(message: GameMessage): void {
        if (this.isHost) {
            // Host: broadcast to all peers and process locally
            this.webrtc.broadcast(message);
            this.messagesSubject.next({ from: this.myId, message });
        } else {
            // Guest: send to host only (host will relay)
            const hostPeerIds = this.webrtc.getConnectedPeerIds();
            if (hostPeerIds.length > 0) {
                this.webrtc.send(hostPeerIds[0], message);
            }
            // Also emit locally for own state updates
            this.messagesSubject.next({ from: this.myId, message });
        }
    }

    ofType<T extends GameMessage["type"]>(type: T): Observable<Extract<GameMessage, { type: T }>> {
        return this.messages$.pipe(
            map(envelope => envelope.message),
            filter((msg): msg is Extract<GameMessage, { type: T }> => msg.type === type),
        );
    }

    private cleanup(): void {
        this.subscriptions.forEach(s => s.unsubscribe());
        this.subscriptions = [];
    }

    ngOnDestroy(): void {
        this.cleanup();
        this.messagesSubject.complete();
    }
}
