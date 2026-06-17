# ChainGuard AI

**AI-Powered Smart Contract Security Auditor** — A full-stack Gen AI project combining MERN, Web3, and OpenAI GPT for automated Solidity vulnerability detection.

![Tech Stack](https://img.shields.io/badge/React-18-blue) ![Node.js](https://img.shields.io/badge/Node.js-Express-green) ![MongoDB](https://img.shields.io/badge/MongoDB-7-green) ![OpenAI](https://img.shields.io/badge/OpenAI-GPT--4o--mini-purple) ![Solidity](https://img.shields.io/badge/Solidity-0.8-orange)

## What It Does

ChainGuard AI analyzes Solidity smart contracts and produces:

- **Security score** (0–100)
- **Vulnerability report** with severity levels (critical → info)
- **Fix recommendations** for each issue found
- **Gas optimization** suggestions
- **Best practice** checklist

Works in **demo mode** without an API key (pattern-based analysis), or with **OpenAI GPT** for deep contextual audits.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, Vite, Tailwind CSS, Ethers.js |
| Backend | Node.js, Express |
| Database | MongoDB (audit history) |
| AI | OpenAI GPT-4o-mini (structured JSON output) |
| Web3 | MetaMask wallet connect, Solidity analysis |

## Quick Start

### Prerequisites

- Node.js 18+
- Docker (optional, for MongoDB)
- OpenAI API key (optional — demo mode works without it)

### 1. Start MongoDB (optional)

```bash
docker compose up -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY (optional)
npm install
npm run dev
```

API runs at `http://localhost:5001`

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`

## Usage

1. Open the app in your browser
2. Click **"Vulnerable Contract"** to load a sample, or paste your own Solidity code
3. Click **Run Security Audit**
4. Review the security score, vulnerabilities, and recommendations
5. Optionally connect MetaMask to link audits to your wallet address

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check + AI status |
| POST | `/api/audit/analyze` | Analyze Solidity code |
| GET | `/api/audit/history` | List past audits |
| GET | `/api/audit/:id` | Get single audit |

### Example Request

```bash
curl -X POST http://localhost:5001/api/audit/analyze \
  -H "Content-Type: application/json" \
  -d '{"sourceCode": "pragma solidity ^0.8.0; contract Test { function bad() external { tx.origin; } }"}'
```

## Resume Bullet Points

Use these on your resume / LinkedIn:

- Built **ChainGuard AI**, a full-stack Gen AI application that audits Solidity smart contracts for security vulnerabilities using OpenAI GPT with structured JSON output
- Designed a MERN architecture with React frontend, Express API, and MongoDB for audit history persistence
- Integrated **MetaMask wallet connection** via Ethers.js to associate on-chain identity with audit reports
- Implemented prompt engineering for LLM-based code analysis covering reentrancy, access control, gas optimization, and OWASP smart contract top 10
- Added graceful fallback to pattern-based analysis when API key is unavailable

## Project Structure

```
├── backend/          # Express API + OpenAI integration
│   └── src/
│       ├── models/   # MongoDB schemas
│       ├── routes/   # API routes
│       └── services/ # AI analysis engine
├── frontend/         # React + Tailwind UI
│   └── src/
│       ├── components/
│       ├── hooks/    # Wallet connection
│       └── services/ # API client
├── contracts/        # Sample Solidity files
└── docker-compose.yml
```

## License

MIT
