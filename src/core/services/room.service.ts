import { Injectable, OnDestroy } from "@angular/core";
import { BehaviorSubject, Observable, Subscription } from "rxjs";
import { Player, RoomConfig, RoomState } from "@core/models/room.model";
import { MessageBusService } from "./message-bus.service";
import { WebRTCService } from "./webrtc.service";

@Injectable({ providedIn: "root" })
export class RoomService implements OnDestroy {
    private playersSubject = new BehaviorSubject<Player[]>([]);
    private roomConfigSubject = new BehaviorSubject<RoomConfig | null>(null);
    private isHostSubject = new BehaviorSubject<boolean>(false);
    private myPlayerIdSubject = new BehaviorSubject<string>("");
    private subscriptions: Subscription[] = [];

    players$: Observable<Player[]> = this.playersSubject.asObservable();
    roomConfig$: Observable<RoomConfig | null> = this.roomConfigSubject.asObservable();
    isHost$: Observable<boolean> = this.isHostSubject.asObservable();
    myPlayerId$: Observable<string> = this.myPlayerIdSubject.asObservable();

    get players(): Player[] {
        return this.playersSubject.value;
    }
    get roomConfig(): RoomConfig | null {
        return this.roomConfigSubject.value;
    }
    get isHost(): boolean {
        return this.isHostSubject.value;
    }
    get myPlayerId(): string {
        return this.myPlayerIdSubject.value;
    }

    constructor(
        private messageBus: MessageBusService,
        private webrtc: WebRTCService,
    ) {}

    initAsHost(playerId: string, username: string, config: RoomConfig): void {
        this.myPlayerIdSubject.next(playerId);
        this.isHostSubject.next(true);
        this.roomConfigSubject.next(config);

        const hostPlayer: Player = {
            id: playerId,
            username,
            isHost: true,
            isConnected: true,
        };
        this.playersSubject.next([hostPlayer]);

        this.messageBus.initialize(playerId, true);
        this.setupHostListeners();
    }

    initAsGuest(playerId: string, username: string, config: RoomConfig): void {
        this.myPlayerIdSubject.next(playerId);
        this.isHostSubject.next(false);
        this.roomConfigSubject.next(config);

        this.messageBus.initialize(playerId, false);
        this.setupGuestListeners();
    }

    addPlayer(player: Player): void {
        const current = this.playersSubject.value;
        if (!current.find(p => p.id === player.id)) {
            this.playersSubject.next([...current, player]);
            this.broadcastRoomState();
        }
    }

    removePlayer(playerId: string): void {
        const current = this.playersSubject.value.filter(p => p.id !== playerId);
        this.playersSubject.next(current);
        this.messageBus.send({ type: "PLAYER_LEFT", payload: { id: playerId } });
        this.broadcastRoomState();
    }

    broadcastRoomState(): void {
        if (!this.isHost) return;
        const state: RoomState = {
            config: this.roomConfig!,
            players: this.players,
            hostId: this.myPlayerId,
        };
        this.messageBus.send({ type: "ROOM_STATE", payload: state });
    }

    reset(): void {
        this.cleanup();
        this.playersSubject.next([]);
        this.roomConfigSubject.next(null);
        this.isHostSubject.next(false);
        this.myPlayerIdSubject.next("");
    }

    private setupHostListeners(): void {
        const disconnectSub = this.webrtc.onPeerDisconnect$.subscribe(peerId => {
            this.removePlayer(peerId);
        });
        this.subscriptions.push(disconnectSub);

        const joinSub = this.messageBus.ofType("PLAYER_JOIN").subscribe(msg => {
            this.addPlayer({
                id: msg.payload.id,
                username: msg.payload.username,
                isHost: false,
                isConnected: true,
            });
        });
        this.subscriptions.push(joinSub);
    }

    private setupGuestListeners(): void {
        const stateSub = this.messageBus.ofType("ROOM_STATE").subscribe(msg => {
            const state = msg.payload;
            this.playersSubject.next(state.players);
            this.roomConfigSubject.next(state.config);
        });
        this.subscriptions.push(stateSub);

        const leftSub = this.messageBus.ofType("PLAYER_LEFT").subscribe(msg => {
            const current = this.playersSubject.value.filter(p => p.id !== msg.payload.id);
            this.playersSubject.next(current);
        });
        this.subscriptions.push(leftSub);
    }

    private cleanup(): void {
        this.subscriptions.forEach(s => s.unsubscribe());
        this.subscriptions = [];
    }

    ngOnDestroy(): void {
        this.cleanup();
    }
}
