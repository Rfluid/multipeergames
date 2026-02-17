import { Injectable } from "@angular/core";
import { RoomConfig } from "@core/models/room.model";
import { compress, decompress } from "@core/utils/compression.util";

export interface InvitePayload {
    sdp: RTCSessionDescriptionInit;
    config: RoomConfig;
}

export interface AnswerPayload {
    sdp: RTCSessionDescriptionInit;
    player: { username: string; password?: string };
}

@Injectable({ providedIn: "root" })
export class SignalingService {
    async encodeInvite(sdp: RTCSessionDescriptionInit, config: RoomConfig): Promise<string> {
        const payload: InvitePayload = { sdp, config };
        return compress(JSON.stringify(payload));
    }

    async decodeInvite(code: string): Promise<InvitePayload> {
        const json = await decompress(code.trim());
        return JSON.parse(json) as InvitePayload;
    }

    async encodeAnswer(
        sdp: RTCSessionDescriptionInit,
        player: { username: string; password?: string },
    ): Promise<string> {
        const payload: AnswerPayload = { sdp, player };
        return compress(JSON.stringify(payload));
    }

    async decodeAnswer(code: string): Promise<AnswerPayload> {
        const json = await decompress(code.trim());
        return JSON.parse(json) as AnswerPayload;
    }
}
