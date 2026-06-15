# MantleGuard AI

**AI-powered smart contract audit assistant for Mantle Network** — built for [Mantle Turing Test Hackathon 2026](https://dorahacks.io/hackathon/mantleturingtesthackathon2026) · **Track: AI DevTools**

## Problem

Developers deploying on Mantle lack fast, verifiable security feedback. Manual audits are slow and off-chain reports aren't trustless.

## Solution

MantleGuard AI runs an autonomous analysis agent that scans contract bytecode, computes a risk score, and **permanently records the AI inference on Mantle** via `recordAIAudit()` — creating an on-chain, auditable benchmark of AI security analysis.

## Architecture

```
User → Frontend (React) → AI Engine (bytecode pattern analysis)
                              ↓
                    MantleGuardAI.sol (Mantle Sepolia)
                    - recordAIAudit() writes findingsHash + riskScore on-chain
                    - Events: AIAuditRecorded
```

## Deployed Contract

| Network | Address |
|---------|---------|
| Mantle Sepolia | `DEPLOY_AND_REPLACE` |

Explorer: https://explorer.sepolia.mantle.xyz

## Quick Start

### 1. Install

```bash
npm install
cd frontend && npm install && cd ..
```

### 2. Deploy contract (Mantle Sepolia)

Get testnet MNT: https://faucet.testnet.mantle.xyz

```bash
cp .env.example .env
# Edit .env — add PRIVATE_KEY (wallet with Mantle Sepolia MNT)

npm run compile
npm run deploy
```

### 3. Verify contract

```bash
npm run verify
```

Or verify manually on [Mantle Explorer](https://explorer.sepolia.mantle.xyz) → Contract → Verify.

### 4. Run frontend locally

```bash
npm run dev
```

### 5. Deploy frontend (Vercel — 2 min)

```bash
cd frontend
npx vercel --prod
```

Set root directory to `frontend` if deploying via Vercel dashboard.

## Demo Flow (for video)

1. Connect MetaMask → Mantle Sepolia
2. Paste any Mantle contract address (e.g. your deployed MantleGuardAI address)
3. Click **Run AI Audit → Record On-Chain**
4. AI analyzes bytecode → risk score shown
5. Transaction confirms → Record ID + tx link on explorer

## Tech Stack

- **Smart Contract:** Solidity 0.8.20, Hardhat
- **Frontend:** React, Vite, ethers.js v6
- **Network:** Mantle Sepolia Testnet (Chain ID 5003)
- **AI:** Pattern-based bytecode analyzer (extensible to LLM API)

## Hackathon Compliance

- ✅ Smart contract on Mantle Testnet
- ✅ AI-powered on-chain function (`recordAIAudit`)
- ✅ Open-source GitHub repo + README
- ✅ Public frontend demo
- ✅ Track: AI DevTools

## Team

Solo builder — Mantle Turing Test Hackathon 2026

## License

MIT
