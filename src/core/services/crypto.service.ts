import { Injectable } from "@angular/core";

@Injectable({ providedIn: "root" })
export class CryptoService {
    generateSalt(): string {
        return crypto.randomUUID();
    }

    rollDice(count: number): number[] {
        const values = new Uint32Array(count);
        crypto.getRandomValues(values);
        return Array.from(values).map(v => (v % 6) + 1);
    }

    async commit(dice: number[], salt: string): Promise<string> {
        const data = JSON.stringify({ dice, salt });
        const encoder = new TextEncoder();
        const hashBuffer = await crypto.subtle.digest("SHA-256", encoder.encode(data));
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
    }

    async verify(dice: number[], salt: string, hash: string): Promise<boolean> {
        const computed = await this.commit(dice, salt);
        return computed === hash;
    }
}
