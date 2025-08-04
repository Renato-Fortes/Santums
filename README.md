# Santums - Decentralized AI Marketplace

A cutting-edge decentralized AI marketplace featuring federated learning, privacy-preserving training, and tokenized model improvements. Built with modern web technologies and blockchain integration.

![Santums Interface](https://img.shields.io/badge/Status-Live%20Deployment-brightgreen)
![Tech Stack](https://img.shields.io/badge/Stack-React%2BNode.js%2BPostgreSQL-blue)
![Blockchain](https://img.shields.io/badge/Blockchain-Ethereum%20Compatible-purple)

## 🚀 Features

### Core Functionality
- **AI Chat with Token Rewards**: Chat with AI models and earn RWD tokens
- **Model Marketplace**: Upload, discover, and download AI models
- **Federated Learning**: Participate in distributed AI training
- **Token Economics**: Earn cryptocurrency for contributions

### Advanced Features
- **Privacy-Preserving Training**: Zero-knowledge proofs for secure computation
- **Edge Computing**: Support for local AI model deployment
- **IPFS Integration**: Decentralized storage for models and data
- **Multi-Device Training**: Coordinate training across edge devices

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and builds
- **Tailwind CSS** with custom design system
- **shadcn/ui** component library
- **TanStack Query** for state management
- **Wouter** for routing

### Backend
- **Node.js** with Express framework
- **TypeScript** throughout
- **PostgreSQL** with Drizzle ORM
- **WebSocket** support for real-time features

### Blockchain & AI
- **ethers.js** for Ethereum integration
- **OpenAI API** for AI capabilities
- **Local AI** support (Ollama + Llama2)
- **ERC-20** token standard compliance

## 🏗 Architecture

```
┌─────────────────┬─────────────────┬─────────────────┐
│    Frontend     │     Backend     │   Blockchain    │
│                 │                 │                 │
│  React + Vite   │  Node.js + TS   │   Ethereum      │
│  Tailwind CSS   │   Express       │   ERC-20       │
│  TanStack Query │   PostgreSQL    │   Smart         │
│  shadcn/ui      │   Drizzle ORM   │   Contracts     │
└─────────────────┴─────────────────┴─────────────────┘
           │                 │                 │
           └─────────────────┼─────────────────┘
                             │
                    ┌─────────────────┐
                    │ Decentralized   │
                    │ Infrastructure  │
                    │                 │
                    │ IPFS + Local AI │
                    │ Edge Computing  │
                    │ Federated ML    │
                    └─────────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- OpenAI API key

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/santums.git
   cd santums
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment setup**
   ```bash
   cp .env.example .env
   # Fill in your API keys and database URL
   ```

4. **Database setup**
   ```bash
   npm run db:push
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```

Visit `http://localhost:5000` to see the application.

### Production Build
```bash
npm run build
npm start
```

## 🌐 Deployment

### Replit Deployments (Recommended)
- One-click deployment from Replit
- Automatic SSL certificates
- Built-in monitoring

### Cloudflare Pages + Workers
```bash
# Frontend to Cloudflare Pages
npm run build

# Backend to Cloudflare Workers
npx wrangler deploy
```

### Docker
```bash
docker build -t santums .
docker run -p 3000:3000 santums
```

## 🔧 Configuration

### Environment Variables

#### Required
```env
OPENAI_API_KEY=your_openai_api_key
DATABASE_URL=your_postgresql_url
```

#### Optional (Blockchain)
```env
RPC_URL=https://goerli.infura.io/v3/your_project_id
PRIVATE_KEY=your_wallet_private_key
TOKEN_ADDRESS=your_token_contract_address
```

#### Optional (Decentralization)
```env
IPFS_ENDPOINT=https://ipfs.infura.io:5001
IPFS_PROJECT_ID=your_ipfs_project_id
IPFS_PROJECT_SECRET=your_ipfs_project_secret
```

## 💰 Token Economics

- **Chat Rewards**: 1 RWD token per AI interaction
- **Model Upload**: 50 RWD tokens for sharing models
- **Training Contributions**: 15-25 RWD tokens per contribution
- **Community Participation**: Additional rewards for active users

## 🔒 Security Features

- **Zero-Knowledge Proofs**: Private computation verification
- **Secure Wallet Integration**: Web3 wallet connectivity
- **Privacy-Preserving Training**: Data never leaves user devices
- **Decentralized Governance**: Community-driven decisions

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📚 Documentation

- [API Documentation](docs/api.md)
- [Deployment Guide](deployment-guide.md)
- [Decentralization Roadmap](docs/DECENTRALIZATION_ROADMAP.md)
- [Contributing Guide](CONTRIBUTING.md)

## 🛣 Roadmap

### Current Status
- ✅ Core marketplace functionality
- ✅ AI chat with token rewards
- ✅ PostgreSQL database integration
- ✅ Modern UI with responsive design
- ✅ Production deployment ready

### Upcoming Features
- 🔄 Full blockchain integration
- 🔄 IPFS decentralized storage
- 🔄 Local AI model support
- 🔄 Advanced federated learning
- 🔄 Mobile application

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Replit** for hosting and deployment infrastructure
- **OpenAI** for AI model access
- **Ethereum** community for blockchain standards
- **Open source** contributors and maintainers

## 📞 Support

- **GitHub Issues**: Report bugs and feature requests
- **Documentation**: Comprehensive guides and API docs
- **Community**: Join our Discord for discussions

---

**Built with ❤️ for the decentralized future of AI**

*Santums - Where AI meets blockchain for a truly decentralized marketplace*