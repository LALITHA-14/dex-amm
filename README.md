# DEX AMM Project

A simple Decentralized Exchange using an Automated Market Maker (AMM) model.

## Features
- Add liquidity
- Remove liquidity
- Swap Token A ↔ Token B
- Constant product pricing logic

## Tech Stack
- Solidity
- Hardhat
- Ethers.js
- OpenZeppelin

## Setup
```bash
npm install
```

## Commands
```bash
npx hardhat compile
npx hardhat test
npx hardhat run scripts/deploy.js
```

## Project Structure
```bash
dex-amm/
├── contracts/       # Solidity contracts (TokenA, TokenB, DEX)
├── scripts/         # Deployment scripts
├── test/            # Test scripts
├── node_modules/    # Node packages
├── hardhat.config.js
├── package.json
├── package-lock.json
└── README.md
```

## Sample Output
```bash
TokenA: 0x5FbDB2315678afecb367f032d93F642f64180aa3
TokenB: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
DEX:    0x9fE46736679d2D9a65F0992F2272dE9f3C7fa6e0

Tests:
  DEX AMM
    ✓ should add liquidity
    ✓ should swap token A for token B
```
