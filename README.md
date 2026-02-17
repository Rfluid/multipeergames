# MultiPeerGames

Serverless multiplayer minigames in the browser using WebRTC peer-to-peer connections. No servers, no accounts, no installs — just share a code and play.

## How It Works

MultiPeerGames uses **WebRTC DataChannels** for direct peer-to-peer communication between players. There is no signaling server — connection is established through **manual copy-paste** of invite/answer codes (compressed SDP offers encoded as base64 strings).

The network uses a **star topology**: the host relays all messages to connected peers. This keeps the protocol simple while supporting multiple players.

### Connection Flow

```
Host                                    Guest
 │                                        │
 ├─ Create Room                           │
 ├─ Generate Invite Code ──── copy ─────> │
 │                                        ├─ Paste Invite Code
 │                                        ├─ Enter Username
 │                                        ├─ Generate Answer Code
 │ <──────────────────── copy ────────────┤
 ├─ Paste Answer Code                     │
 ├─ Connection Established ◄─────────────►┤
 │                                        │
```

### Anti-Cheat

Dice rolls use a **cryptographic commitment scheme**:

1. Each player rolls dice locally and computes a SHA-256 hash of their dice + a random salt
2. All players broadcast their hashes before bidding begins
3. When dice are revealed, the hash is verified against the commitment
4. If a player's reveal doesn't match their commitment, they are penalized

## Games

### Dadinho (Liar's Dice)

A Brazilian variant of Liar's Dice where players bluff about the total dice on the table. See [full rules](docs/rules/dadinho.md).

**Key rules:**

- Each player starts with N dice (configurable, default 5)
- Players take turns bidding on the total count of a face value across all players' hidden dice
- Ones ("Bagos") are wild — they count as any face value
- Bids must escalate: higher quantity, or same quantity with a higher face
- Converting between Bagos and normal faces follows strict ratios (Normal to Bago: `ceil(X/2)`, Bago to Normal: `2X+1`)
- Call "Doubt!" to challenge the last bid — all dice are revealed
- Whoever was wrong loses a die. Reach 0 and you're eliminated
- Last player standing wins

**Supports 2-8 players.**

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Install & Run

```bash
npm install
npm start
```

Open `http://localhost:4200` in your browser.

### Playing a Game

1. **Host** creates a room (sets room name, dice per player, optional password)
2. **Host** clicks "Generate Invite Code" and sends the code to a friend
3. **Guest** pastes the invite code, enters a username, and clicks "Generate Answer Code"
4. **Guest** sends the answer code back to the host
5. **Host** pastes the answer code to complete the connection
6. Repeat steps 2-5 for additional players
7. **Host** clicks "Start Game" when everyone is in the lobby

### Building for Production

```bash
npm run build
```

Output is in `dist/multipeergames/`. It's fully static — deploy to any file host (GitHub Pages, Netlify, Vercel, S3, etc.).

## Project Structure

```
src/
├── core/                          # Core services & utilities (no UI)
│   ├── services/
│   │   ├── webrtc.service.ts      # RTCPeerConnection management
│   │   ├── signaling.service.ts   # Encode/decode SDP offers & answers
│   │   ├── message-bus.service.ts # Star-topology message relay
│   │   ├── room.service.ts       # Room state management
│   │   └── crypto.service.ts     # Commitment scheme (SHA-256)
│   ├── models/                    # Shared interfaces & types
│   └── utils/                     # Compression utilities
├── app/
│   ├── shared/components/         # Reusable UI (DiceIcon, CopyButton)
│   ├── pages/
│   │   ├── home/                  # Landing page (create/join room)
│   │   ├── room/                  # Lobby (player list, invite flow)
│   │   └── games/dadinho/         # Dadinho game
│   │       ├── services/          # Game state machine
│   │       ├── models/            # Game-specific types
│   │       └── components/        # Game UI components
│   └── app.routes.ts
└── styles.scss                     # Tailwind CSS + theme
```

## Tech Stack

- **Angular 19** — standalone components, signal-ready architecture
- **WebRTC** — peer-to-peer data channels
- **Tailwind CSS v4** — utility-first styling
- **Web Crypto API** — SHA-256 hashing, secure random dice rolls
- **CompressionStream API** — gzip compression for invite codes

Zero runtime dependencies beyond Angular and RxJS.
