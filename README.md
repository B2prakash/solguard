# SolGuard 🛡️
### Real-time Solana Rug Pull & Scam Detector

[![Solana](https://img.shields.io/badge/Built%20on-Solana-9945FF?style=flat-square)](https://solana.com)
[![GoldRush](https://img.shields.io/badge/Powered%20by-GoldRush-F59E0B?style=flat-square)](https://goldrush.dev)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)
[![Live](https://img.shields.io/badge/Status-Live-brightgreen?style=flat-square)](https://solguard-app.netlify.app)

> "Check before you ape in."

🌐 Live: https://solguard-app.netlify.app
🐙 GitHub: https://github.com/B2prakash/solguard

---

## The Problem

Solana rug pulls and scams cost investors millions
every month. Most traders have no easy way to verify
if a token or wallet is safe before investing.

---

## The Solution

SolGuard analyzes any Solana token or wallet address
using real on-chain data from Covalent GoldRush API
and gives you an instant risk score with clear red
flags in seconds. No technical knowledge needed.

---

## Risk Levels

| Score | Level | Action |
|---|---|---|
| 0-24 | SAFE | Proceed with caution |
| 25-49 | CAUTION | Research more |
| 50-74 | DANGER | Avoid investing |
| 75-100 | EXTREME DANGER | Stay away |

---

## Features

Token Analysis:
- Risk score 0 to 100
- Holder concentration check
- Spam token detection
- Transaction pattern analysis
- Portfolio distribution chart
- AI powered risk explanation

Wallet Trust Score:
- Trust score for OTC trading
- Wallet age verification
- Suspicious activity flags
- Clear trade recommendation

---

## How It Works

1. Paste any Solana token or wallet address
2. GoldRush API fetches real on-chain data
3. Risk algorithm scores 5 signals
4. Gemini AI explains risk in plain English
5. Get results in under 5 seconds

---

## Risk Algorithm

Token scoring adds points for:
- Spam tokens detected plus 30 points
- Very low portfolio value plus 25 points
- Too few transactions plus 20 points
- High transaction failure rate plus 15 points
- Single asset concentration plus 10 points
- Total capped at 100

Wallet trust score equals 100 minus risk score.
Higher trust means safer to trade with.

---

## GoldRush APIs Used

Balances endpoint:
GET /v1/solana-mainnet/address/{address}/balances_v2/

Transactions endpoint:
GET /v1/solana-mainnet/address/{address}/transactions_v3/

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 plus Vite 5 plus TypeScript |
| Styling | Tailwind CSS 3 |
| Animations | Motion library |
| 3D Background | Three.js |
| Charts | Recharts |
| Blockchain Data | Covalent GoldRush API |
| AI Analysis | Google Gemini 1.5 Flash |
| Deployment | Netlify |

---

## Quick Start

Clone the repo:
git clone https://github.com/B2prakash/solguard.git
cd solguard

Install dependencies:
npm install

Create .env file:
VITE_COVALENT_API_KEY=your_goldrush_key
VITE_GEMINI_API_KEY=your_gemini_key

Run locally:
npm run dev

Build for production:
npm run build

---

## Project Structure

src/
├── pages/
│   ├── Landing.tsx
│   ├── TokenAnalysis.tsx
│   └── WalletAnalysis.tsx
├── components/
│   └── ui/
│       ├── dotted-surface.tsx
│       ├── glowing-search-bar.tsx
│       └── neon-button.tsx
├── services/
│   ├── goldRushService.ts
│   └── geminiService.ts
└── lib/
    └── utils.ts

---

## Roadmap

Done:
- Risk score algorithm
- Token analysis page
- Wallet trust score
- AI explanation
- 3D animated UI
- Mobile responsive

Coming soon:
- Wallet monitoring alerts
- Browser extension
- Telegram bot
- Historical rug database

---

## Hackathon

Built for Covalent GoldRush Track
Solana Frontier Hackathon 2026
Demo video posted on X tagging @goldrushdev

---

## Builder

Vedprakash
BE-IT Student, Chandigarh University
GitHub: https://github.com/B2prakash

---

## License

MIT

---

Built for Solana. Powered by Covalent GoldRush.
