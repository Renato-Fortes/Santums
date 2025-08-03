# Santums Deployment Guide

## Overview
This guide covers three deployment approaches for the Santums decentralized AI marketplace:

1. **Replit Deployments** (Easiest - One-click deployment)
2. **Cloudflare Pages + Workers** (Performance optimized)
3. **Build Process Setup** (For any cloud provider)

## Current App Structure
- **Frontend**: React + TypeScript + Vite
- **Backend**: Node.js + Express + TypeScript
- **Database**: PostgreSQL (Neon)
- **External APIs**: OpenAI, Ethereum blockchain

## 1. Replit Deployments

### Steps:
1. Click the "Deploy" button in Replit
2. Choose deployment type:
   - **Autoscale**: Automatically scales based on traffic
   - **Reserved VM**: Fixed resources
   - **Static**: For frontend-only deployments

### Configuration:
- **Run Command**: `npm run dev`
- **Port**: Auto-detected (Vite serves on port from environment)
- **Environment Variables**: Already configured in Replit

### Benefits:
- ✅ One-click deployment
- ✅ Automatic SSL certificates
- ✅ Custom domain support
- ✅ Built-in monitoring
- ✅ Environment variables already set

## 2. Cloudflare Deployment

### Frontend (Cloudflare Pages):

#### Prerequisites:
1. Push code to GitHub/GitLab repository
2. Connect repository to Cloudflare Pages

#### Build Settings:
```
Build command: npm run build
Build output directory: dist
Node.js version: 18
```

#### Environment Variables:
```
VITE_API_URL=https://your-backend-url.workers.dev
```

### Backend (Cloudflare Workers):

#### Option A: Cloudflare Workers (Serverless)
- Convert Express app to Workers format
- Use Cloudflare D1 for database or external PostgreSQL

#### Option B: External Backend
- Deploy backend to Railway, Render, or similar
- Point frontend to backend URL

### Database Options:
1. **Keep Neon PostgreSQL**: External connection
2. **Cloudflare D1**: SQLite-compatible, serverless
3. **PlanetScale**: MySQL serverless database

## 3. Build Process Setup

### Production Build Commands:
```bash
# Install dependencies
npm install

# Build frontend
npm run build

# Start production server
npm start
```

### Docker Configuration (Optional):
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Environment Variables Needed:
```env
NODE_ENV=production
DATABASE_URL=your-production-database-url
OPENAI_API_KEY=your-openai-key
PORT=3000
```

## Security Considerations

### For Production:
1. **HTTPS**: Always use SSL/TLS
2. **CORS**: Configure for your domains
3. **Rate Limiting**: Implement API rate limits
4. **Environment Variables**: Never commit secrets
5. **Database Security**: Use connection pooling

### Blockchain Security:
- Store private keys securely
- Use testnet for development
- Implement proper wallet validation

## Performance Optimization

### Frontend:
- ✅ Vite already optimizes builds
- ✅ Code splitting enabled
- ✅ Asset optimization included

### Backend:
- Add compression middleware
- Implement caching strategies
- Use database connection pooling

## Monitoring & Analytics

### Options:
1. **Replit**: Built-in monitoring
2. **Cloudflare Analytics**: Traffic and performance
3. **External**: Vercel Analytics, Google Analytics

## Next Steps

Choose your preferred deployment method:

### Option 1: Quick Start (Replit)
- Click Deploy button in Replit interface
- Configure custom domain if needed

### Option 2: Performance (Cloudflare)
- Set up GitHub repository
- Configure Cloudflare Pages
- Deploy backend separately

### Option 3: Custom Provider
- Prepare build process
- Configure hosting provider
- Set up CI/CD pipeline