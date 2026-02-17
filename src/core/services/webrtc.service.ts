import { Injectable, OnDestroy } from "@angular/core";
import { Subject, Observable } from "rxjs";
import { GameMessage } from "@core/models/message.model";

const ICE_SERVERS: RTCIceServer[] = [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
];

const DATA_CHANNEL_NAME = "game";

@Injectable({ providedIn: "root" })
export class WebRTCService implements OnDestroy {
    private connections = new Map<string, RTCPeerConnection>();
    private channels = new Map<string, RTCDataChannel>();

    private messageSubject = new Subject<{ peerId: string; data: GameMessage }>();
    private peerDisconnectSubject = new Subject<string>();
    private peerConnectSubject = new Subject<string>();

    onMessage$: Observable<{ peerId: string; data: GameMessage }> =
        this.messageSubject.asObservable();
    onPeerDisconnect$: Observable<string> = this.peerDisconnectSubject.asObservable();
    onPeerConnect$: Observable<string> = this.peerConnectSubject.asObservable();

    async createOffer(peerId: string): Promise<RTCSessionDescriptionInit> {
        const pc = this.createConnection(peerId);
        const channel = pc.createDataChannel(DATA_CHANNEL_NAME);
        this.setupChannel(peerId, channel);

        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);

        await this.waitForIceGathering(pc);
        return pc.localDescription!.toJSON();
    }

    async handleAnswer(peerId: string, sdp: RTCSessionDescriptionInit): Promise<void> {
        const pc = this.connections.get(peerId);
        if (!pc) throw new Error(`No connection found for peer ${peerId}`);
        await pc.setRemoteDescription(new RTCSessionDescription(sdp));
    }

    async createAnswer(
        peerId: string,
        offerSdp: RTCSessionDescriptionInit,
    ): Promise<RTCSessionDescriptionInit> {
        const pc = this.createConnection(peerId);

        pc.ondatachannel = event => {
            this.setupChannel(peerId, event.channel);
        };

        await pc.setRemoteDescription(new RTCSessionDescription(offerSdp));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);

        await this.waitForIceGathering(pc);
        return pc.localDescription!.toJSON();
    }

    send(peerId: string, message: GameMessage): void {
        const channel = this.channels.get(peerId);
        if (channel && channel.readyState === "open") {
            channel.send(JSON.stringify(message));
        }
    }

    broadcast(message: GameMessage, excludePeerId?: string): void {
        for (const [peerId, channel] of this.channels) {
            if (peerId !== excludePeerId && channel.readyState === "open") {
                channel.send(JSON.stringify(message));
            }
        }
    }

    getAllPeerIds(): string[] {
        return Array.from(this.connections.keys());
    }

    getConnectedPeerIds(): string[] {
        return Array.from(this.channels.entries())
            .filter(([, ch]) => ch.readyState === "open")
            .map(([id]) => id);
    }

    closeConnection(peerId: string): void {
        this.channels.get(peerId)?.close();
        this.channels.delete(peerId);
        this.connections.get(peerId)?.close();
        this.connections.delete(peerId);
    }

    ngOnDestroy(): void {
        for (const peerId of this.connections.keys()) {
            this.closeConnection(peerId);
        }
        this.messageSubject.complete();
        this.peerDisconnectSubject.complete();
        this.peerConnectSubject.complete();
    }

    private createConnection(peerId: string): RTCPeerConnection {
        if (this.connections.has(peerId)) {
            this.closeConnection(peerId);
        }

        const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });

        pc.onconnectionstatechange = () => {
            if (
                pc.connectionState === "disconnected" ||
                pc.connectionState === "failed" ||
                pc.connectionState === "closed"
            ) {
                this.peerDisconnectSubject.next(peerId);
                this.closeConnection(peerId);
            }
        };

        this.connections.set(peerId, pc);
        return pc;
    }

    private setupChannel(peerId: string, channel: RTCDataChannel): void {
        this.channels.set(peerId, channel);

        channel.onopen = () => {
            this.peerConnectSubject.next(peerId);
        };

        channel.onmessage = event => {
            try {
                const data = JSON.parse(event.data) as GameMessage;
                this.messageSubject.next({ peerId, data });
            } catch {
                console.error("Failed to parse message from peer", peerId);
            }
        };

        channel.onclose = () => {
            this.channels.delete(peerId);
        };
    }

    private waitForIceGathering(pc: RTCPeerConnection): Promise<void> {
        return new Promise(resolve => {
            if (pc.iceGatheringState === "complete") {
                resolve();
                return;
            }
            const check = () => {
                if (pc.iceGatheringState === "complete") {
                    pc.removeEventListener("icegatheringstatechange", check);
                    resolve();
                }
            };
            pc.addEventListener("icegatheringstatechange", check);
            // Timeout fallback after 5 seconds
            setTimeout(() => {
                pc.removeEventListener("icegatheringstatechange", check);
                resolve();
            }, 5000);
        });
    }
}
