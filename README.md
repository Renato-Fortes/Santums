# Santums - Decentralized AI Chat Platform

Santums is a decentralized AI chatbot that rewards users with blockchain tokens for every interaction. Built to run on edge infrastructure and decentralized storage networks, moving away from traditional big tech data centers.

## Decentralization Status

### ✅ Currently Decentralized
- **Token Rewards**: ERC-20 tokens on Ethereum blockchain
- **Smart Contracts**: Deployed on decentralized Ethereum network
- **Frontend**: Can be deployed on IPFS or decentralized hosting

### 🔄 Partially Decentralized
- **AI Processing**: Currently uses OpenAI API (centralized) but can be replaced with:
  - Local AI models (Llama, Mistral)
  - Decentralized AI networks (Bittensor, Gensyn)
  - Edge computing clusters

### ⚠️ Needs Decentralization
- **Data Storage**: Currently in-memory, needs migration to:
  - IPFS for chat history
  - Blockchain storage (Arweave, Filecoin)
  - Edge device clusters

## Features

- 🤖 AI chatbot powered by OpenAI GPT-4o
- 🪙 ERC-20 token rewards (1 RWD per question)
- 💰 Real-time token balance tracking
- 📱 Modern, responsive chat interface
- 🔗 Ethereum blockchain integration
- 📊 Transaction history and status tracking
- 🌐 Testnet support (Goerli)

## Tech Stack

### Frontend
- React 18 with TypeScript
- Tailwind CSS + shadcn/ui components
- TanStack Query for state management
- Wouter for routing

### Backend
- Node.js with Express
- OpenAI SDK for AI responses
- ethers.js for blockchain interactions
- In-memory storage for session data

### Blockchain
- Solidity smart contract (ERC-20)
- OpenZeppelin contracts
- Ethereum Goerli testnet

## Prerequisites

1. **Node.js** (v16 or higher)
2. **Ethereum wallet** with Goerli testnet ETH
3. **OpenAI API key**
4. **Ethereum RPC endpoint** (Infura/Alchemy)

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here

# Blockchain Configuration
RPC_URL=https://goerli.infura.io/v3/your_project_id
PRIVATE_KEY=your_deployer_wallet_private_key
TOKEN_ADDRESS=deployed_reward_token_contract_address

# Server Configuration
PORT=5000
