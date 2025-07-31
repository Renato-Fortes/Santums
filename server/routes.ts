import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { getChatbotResponse } from "./services/openai";
import { blockchainService } from "./services/blockchain";
import { decentralizedAI } from "./services/decentralized-ai";
import { ipfsStorage } from "./services/ipfs";
import { federatedLearningService } from "./services/federated-learning";
import { insertChatSessionSchema, insertMessageSchema, insertRewardSchema } from "@shared/schema";
import { z } from "zod";
import marketplaceRoutes from "./routes/marketplace";
import federatedRoutes from "./routes/federated";
import modelsRoutes from "./routes/models";
import trainingRoutes from "./routes/training";

const askRequestSchema = z.object({
  message: z.string().min(1, "Message cannot be empty"),
  walletAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/, "Invalid Ethereum address"),
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Register marketplace routes
  app.use("/api", marketplaceRoutes);
  
  // Register federated learning routes
  app.use("/api/federated", federatedRoutes);
  
  // Register models routes
  app.use("/api/models", modelsRoutes);
  
  // Register training routes
  app.use("/api/training", trainingRoutes);
  
  // Health check endpoint with decentralization status
  app.get("/api/health", async (req, res) => {
    const aiStatus = decentralizedAI.getServiceStatus();
    const blockchainConfigured = blockchainService.isBlockchainConfigured();
    const ipfsConfigured = ipfsStorage.isDecentralizedStorageAvailable();
    const federatedStats = await federatedLearningService.getNetworkStats();
    
    res.json({ 
      status: "ok", 
      timestamp: new Date().toISOString(),
      decentralization: {
        ai: aiStatus,
        blockchain: blockchainConfigured,
        storage: ipfsConfigured,
        federatedLearning: 'enabled',
        level: calculateDecentralizationLevel(aiStatus, blockchainConfigured, ipfsConfigured)
      },
      networkStats: federatedStats
    });
  });

  function calculateDecentralizationLevel(aiStatus: any, blockchain: boolean, storage: boolean): string {
    let score = 0;
    if (aiStatus.preferredMode === 'decentralized') score++;
    if (blockchain) score++;
    if (storage) score++;
    
    if (score === 3) return 'Fully Decentralized';
    if (score === 2) return 'Mostly Decentralized';
    if (score === 1) return 'Partially Decentralized';
    return 'Centralized';
  }

  // Main chat endpoint
  app.post("/api/ask", async (req, res) => {
    try {
      const { message, walletAddress } = askRequestSchema.parse(req.body);
      
      console.log(`Q: ${message}, Wallet: ${walletAddress}`);
      
      // Get or create chat session
      let session = await storage.getChatSessionByWallet(walletAddress);
      if (!session) {
        session = await storage.createChatSession({ walletAddress });
      }
      
      // Store user message
      const userMessage = await storage.createMessage({
        sessionId: session.id,
        content: message,
        role: "user"
      });
      
      // Get AI response (decentralized when possible)
      const aiResult = await decentralizedAI.getChatResponse(message);
      const aiResponse = aiResult.content;
      
      // Store AI message
      const aiMessage = await storage.createMessage({
        sessionId: session.id,
        content: aiResponse,
        role: "assistant"
      });
      
      // Create reward record
      const reward = await storage.createReward({
        sessionId: session.id,
        messageId: aiMessage.id,
        walletAddress,
        amount: "1.0",
        status: "pending"
      });
      
      // Send blockchain reward (async)
      blockchainService.sendRewardToken(walletAddress, "1")
        .then(async (txHash) => {
          await storage.updateRewardStatus(reward.id, "completed", txHash);
          console.log(`1 RWD sent to ${walletAddress} (tx hash: ${txHash})`);
        })
        .catch(async (error) => {
          await storage.updateRewardStatus(reward.id, "failed");
          console.error("Failed to send reward:", error.message);
        });
      
      console.log(`A: ${aiResponse}, 1 RWD reward initiated for ${walletAddress}`);
      console.log(`AI Model: ${aiResult.model} (${aiResult.isDecentralized ? 'Decentralized' : 'Centralized'})`);
      
      res.json({
        response: aiResponse,
        reward: {
          amount: "1",
          status: "pending",
          transactionHash: null
        }
      });
      
    } catch (error: any) {
      console.error("Chat error:", error);
      res.status(400).json({ 
        error: error.message || "Failed to process chat request" 
      });
    }
  });

  // Get chat history
  app.get("/api/chat/:walletAddress", async (req, res) => {
    try {
      const { walletAddress } = req.params;
      
      if (!walletAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({ error: "Invalid wallet address" });
      }
      
      const session = await storage.getChatSessionByWallet(walletAddress);
      if (!session) {
        return res.json({ messages: [], rewards: [] });
      }
      
      const messages = await storage.getMessagesBySession(session.id);
      const rewards = await storage.getRewardsBySession(session.id);
      
      res.json({ messages, rewards });
      
    } catch (error: any) {
      console.error("Chat history error:", error);
      res.status(500).json({ error: "Failed to get chat history" });
    }
  });

  // Get token balance
  app.get("/api/balance/:walletAddress", async (req, res) => {
    try {
      const { walletAddress } = req.params;
      
      if (!walletAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({ error: "Invalid wallet address" });
      }
      
      const balance = await blockchainService.getTokenBalance(walletAddress);
      const rewards = await storage.getRewardsByWallet(walletAddress);
      
      const sessionRewards = rewards.filter(r => {
        const today = new Date();
        const rewardDate = r.createdAt || new Date();
        return rewardDate.toDateString() === today.toDateString();
      });
      
      res.json({
        balance: balance,
        sessionEarnings: sessionRewards.length,
        totalQuestions: rewards.length
      });
      
    } catch (error: any) {
      console.error("Balance error:", error);
      res.status(500).json({ error: "Failed to get balance" });
    }
  });

  // Get recent rewards
  app.get("/api/rewards/:walletAddress", async (req, res) => {
    try {
      const { walletAddress } = req.params;
      
      if (!walletAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
        return res.status(400).json({ error: "Invalid wallet address" });
      }
      
      const rewards = await storage.getRewardsByWallet(walletAddress);
      const recentRewards = rewards.slice(0, 10); // Get last 10 rewards
      
      res.json({ rewards: recentRewards });
      
    } catch (error: any) {
      console.error("Rewards error:", error);
      res.status(500).json({ error: "Failed to get rewards" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
