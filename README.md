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

### 🤖 AI Marketplace
- **Upload AI Models**: Share local models, agents, and fine-tuned versions
- **Browse Models**: Discover community-contributed AI models  
- **Model Categories**: Text generation, image analysis, code assistance
- **Version Control**: Track improvements and updates

### 🎯 Training Contributions
- **Contribute Training Data**: Upload datasets to improve models
- **Provide Feedback**: Rate and review model performance
- **Optimization Rewards**: Earn tokens for model improvements
- **Quality Scoring**: Community-driven assessment system

### 🔗 Decentralized Infrastructure
- **IPFS Storage**: Model files stored on decentralized network
- **Local AI Support**: Run models locally with Ollama + Llama2
- **Edge Computing**: Deploy on Raspberry Pi clusters
- **Blockchain Rewards**: ERC-20 tokens for all contributions

### 💰 Token Economics
- **Upload Rewards**: 50 RWD for new model uploads
- **Training Rewards**: 10-25 RWD for quality contributions  
- **Usage Fees**: Model creators earn from community usage
- **Rating Rewards**: 5 RWD for helpful reviews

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
