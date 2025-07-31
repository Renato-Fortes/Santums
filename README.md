# AI Chatbot with Token Reward System

A decentralized AI chatbot application that rewards users with ERC-20 tokens (RWD) for each interaction. Built with React, Node.js, Express, OpenAI API, and Ethereum smart contracts.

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
