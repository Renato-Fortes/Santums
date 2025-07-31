# AI Chatbot with Token Reward System

## Overview

This is a decentralized AI chatbot application that rewards users with ERC-20 tokens (RWD) for each interaction. The system combines AI-powered conversations with blockchain-based token rewards, creating an incentivized chat experience where users earn cryptocurrency tokens for asking questions.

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

### Database Architecture
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Provider**: Neon Database (serverless PostgreSQL)
- **Schema**: Structured tables for users, chat sessions, messages, and rewards
- **Migration**: Drizzle Kit for schema management

## Key Components

### AI Service Integration
- **Provider**: OpenAI GPT-4o model for conversational AI
- **Implementation**: OpenAI SDK with error handling and response validation
- **Configuration**: System prompts to encourage engagement and token earning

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
3. **AI Processing**: Question sent to OpenAI API for response generation
4. **Message Storage**: Both user question and AI response stored in database
5. **Reward Processing**: Blockchain transaction initiated to send RWD tokens
6. **Status Updates**: Transaction status tracked and displayed to user
7. **Balance Updates**: User's token balance refreshed in real-time

## External Dependencies

### Required Services
- **OpenAI API**: GPT-4o model access for AI responses
- **Ethereum RPC**: Blockchain network connectivity (Infura/Alchemy)
- **Neon Database**: PostgreSQL database hosting

### Environment Variables
- `OPENAI_API_KEY`: OpenAI API authentication
- `DATABASE_URL`: PostgreSQL connection string
- `RPC_URL`: Ethereum network RPC endpoint
- `PRIVATE_KEY`: Deployer wallet private key for token transfers
- `TOKEN_ADDRESS`: ERC-20 token contract address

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

The architecture prioritizes developer experience with TypeScript throughout, modern tooling, and a clear separation of concerns between frontend, backend, and blockchain components.