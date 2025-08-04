# Santums - Decentralized AI Chat Platform

## Overview

Santums is a decentralized AI marketplace where users can upload, train, and improve AI models/agents, earning tokens for contributions. Built to run on edge infrastructure and decentralized storage networks, moving away from traditional big tech data centers. The platform enables users to share AI models, contribute training data, and earn cryptocurrency tokens for meaningful contributions to the AI ecosystem - not just simple Q&A interactions.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

The application follows a modern full-stack architecture with three main tiers:

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design system variables
- **State Management**: TanStack Query for server state and caching
- **Routing**: Wouter for lightweight client-side routing
- **Build Tool**: Vite for fast development and optimized builds

### Backend Architecture
- **Runtime**: Node.js with Express framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful endpoints with JSON communication
- **Storage**: In-memory storage with interface for future database migration
- **External Services**: Integration with OpenAI API and Ethereum blockchain

### Storage Architecture
- **Current**: PostgreSQL database with full marketplace schema
- **Decentralized**: IPFS integration for AI models, training data, and metadata
- **Database**: Complete schema for users, AI models, training contributions, transactions
- **Hybrid**: Database for structured data, IPFS for files and decentralized storage
- **Migration**: Successfully migrated from in-memory to persistent database storage

## Key Components

### AI Service Integration
- **Primary**: Decentralized AI service with local model support (Ollama + Llama2)
- **Fallback**: OpenAI GPT-4o model for conversational AI
- **Federated Learning**: Full implementation inspired by Bittensor, Fetch.ai, SingularityNET
- **Edge Computing**: Device registration and distributed AI training coordination
- **Privacy-First**: Zero-knowledge proofs and compute-to-data architecture
- **Implementation**: Hybrid approach - local AI when available, OpenAI as backup
- **Configuration**: System prompts to encourage engagement and token earning
- **Decentralization**: Automatic detection of local AI models for edge computing

### Blockchain Integration
- **Network**: Ethereum testnet (Goerli) for development
- **Token Standard**: ERC-20 compatible reward token (RWD)
- **Library**: ethers.js for blockchain interactions
- **Wallet Integration**: Support for Ethereum wallet addresses

### Reward System
- **Token Economics**: 1 RWD token per question asked
- **Transaction Flow**: Automatic token transfer after AI response
- **Status Tracking**: Pending, completed, and failed transaction states
- **Balance Management**: Real-time token balance queries

### Chat System
- **Session Management**: Persistent chat sessions linked to wallet addresses
- **Message Storage**: User and assistant messages with timestamps
- **Real-time Updates**: Automatic UI updates for new messages and rewards

## Data Flow

1. **User Interaction**: User enters wallet address and submits a question
2. **Session Management**: System creates or retrieves existing chat session
3. **AI Processing**: Question processed by local AI model or fallback to OpenAI API
4. **Message Storage**: Both user question and AI response stored (IPFS when configured)
5. **Reward Processing**: Blockchain transaction initiated to send RWD tokens
6. **Status Updates**: Transaction status tracked and displayed to user
7. **Balance Updates**: User's token balance refreshed in real-time
8. **Decentralization Monitoring**: System reports current decentralization level

## External Dependencies

### Required Services (Centralized Mode)
- **OpenAI API**: GPT-4o model access for AI responses (fallback)
- **Ethereum RPC**: Blockchain network connectivity (Infura/Alchemy)

### Decentralized Alternatives & Advanced Features
- **Local AI**: Ollama + Llama2 for edge AI processing
- **IPFS**: Decentralized storage for chat data and model files
- **Edge Computing**: Raspberry Pi clusters for distributed processing
- **Federated Learning**: Device registration, task coordination, privacy-preserving training
- **Zero-Knowledge Proofs**: Verify computations without exposing private data
- **Multi-Agent Systems**: Inspired by Fetch.ai's autonomous agent coordination

### Environment Variables

#### Core (Required)
- `OPENAI_API_KEY`: OpenAI API authentication (fallback AI)

#### Blockchain (Optional - Mock Mode Available)
- `RPC_URL`: Ethereum network RPC endpoint
- `PRIVATE_KEY`: Deployer wallet private key for token transfers
- `TOKEN_ADDRESS`: ERC-20 token contract address

#### Decentralization (Optional)
- `IPFS_ENDPOINT`: IPFS node endpoint for decentralized storage
- `IPFS_PROJECT_ID`: Infura IPFS project ID (optional)
- `IPFS_PROJECT_SECRET`: Infura IPFS project secret (optional)

### Smart Contract Requirements
- ERC-20 token contract deployed on testnet
- Sufficient token supply in deployer wallet
- Gas fees (testnet ETH) for transaction execution

## Deployment Strategy

### Development Environment
- **Local Development**: Vite dev server with hot module replacement
- **Database**: Local PostgreSQL or Neon development database
- **Blockchain**: Ethereum testnet (Goerli) for safe testing

### Production Considerations
- **Build Process**: Vite production build with asset optimization
- **Server Deployment**: Node.js server with Express static file serving
- **Database Migration**: Drizzle migrations for schema updates
- **Environment Security**: Secure storage of private keys and API credentials
- **Monitoring**: Health check endpoints for service status monitoring

### Scalability Considerations
- **Database**: Ready for migration from in-memory to PostgreSQL
- **Caching**: TanStack Query provides client-side caching
- **Rate Limiting**: Can be implemented for API protection
- **Load Balancing**: Express server can be horizontally scaled

The architecture prioritizes decentralization while maintaining developer experience with TypeScript throughout, modern tooling, and a clear separation of concerns between frontend, backend, blockchain, and decentralized infrastructure components.

## Deployment Status

### Current Implementation
- ✅ **Production Deployment**: Live on Replit with SSL certificates
- ✅ **Database**: PostgreSQL fully operational and persistent
- ✅ **AI Processing**: OpenAI integration working (local AI ready)
- ✅ **Frontend**: Modern React UI with responsive design
- ✅ **GitHub Ready**: Repository prepared with professional documentation

### Decentralization Features
- ✅ **Blockchain**: ERC-20 tokens on Ethereum (ready for configuration)
- ✅ **Smart Contracts**: Framework deployed (needs API keys)
- ⚠️ **IPFS Storage**: Integration ready (optional enhancement)
- ✅ **Federated Learning**: Service initialized and operational

### Recent Achievements (August 2025)
- Successfully deployed live application to the internet
- Created comprehensive GitHub publication package
- Established multi-platform deployment configurations
- Verified all core features working in production environment

### Next Steps
1. GitHub repository publication
2. Custom domain configuration (optional)
3. Blockchain API keys setup for token rewards
4. Advanced decentralization features implementation