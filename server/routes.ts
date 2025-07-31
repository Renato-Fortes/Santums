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
  modelId: z.string().optional(),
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
      const { message, walletAddress, modelId } = askRequestSchema.parse(req.body);
      
      // Calculate reward amount based on model
      const rewardAmount = getRewardAmountForModel(modelId);
      
      console.log(`Q: ${message}, Wallet: ${walletAddress}, Model: ${modelId || 'gpt-4o'}`);
      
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
      
      // Get AI response based on selected model
      let aiResponse: string;
      let aiModel: string;
      
      if (modelId && modelId !== "gpt-4o") {
        // Use marketplace model (simulated for now)
        aiResponse = await getMarketplaceModelResponse(modelId, message);
        aiModel = getModelName(modelId);
      } else {
        // Use decentralized AI or OpenAI fallback
        const aiResult = await decentralizedAI.getChatResponse(message);
        aiResponse = aiResult.content;
        aiModel = aiResult.model;
      }
      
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
        amount: rewardAmount,
        status: "pending"
      });
      
      // Send blockchain reward (async)
      blockchainService.sendRewardToken(walletAddress, rewardAmount)
        .then(async (txHash) => {
          await storage.updateRewardStatus(reward.id, "completed", txHash);
          console.log(`${rewardAmount} RWD sent to ${walletAddress} (tx hash: ${txHash})`);
        })
        .catch(async (error) => {
          await storage.updateRewardStatus(reward.id, "failed");
          console.error("Failed to send reward:", error.message);
        });
      
      console.log(`A: ${aiResponse}`);
      console.log(`Model: ${aiModel}, Reward: ${rewardAmount} RWD`);
      
      res.json({
        response: aiResponse,
        reward: {
          amount: rewardAmount,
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

  // Helper functions for model handling
  function getRewardAmountForModel(modelId?: string): string {
    if (!modelId || modelId === "gpt-4o") return "1";
    if (modelId === "3") return "3"; // VisionAI Ultra gives more tokens
    return "2"; // Other marketplace models
  }

  function getModelName(modelId: string): string {
    const models: { [key: string]: string } = {
      "1": "CodeAssist Pro",
      "2": "TextCraft GPT", 
      "3": "VisionAI Ultra",
      "gpt-4o": "GPT-4o"
    };
    return models[modelId] || "Unknown Model";
  }

  async function getMarketplaceModelResponse(modelId: string, message: string): Promise<string> {
    // Simulate different model responses based on their specialization
    const models: { [key: string]: (msg: string) => Promise<string> } = {
      "1": async (msg) => {
        // CodeAssist Pro - specialized for coding
        if (msg.toLowerCase().includes('code') || msg.toLowerCase().includes('programming')) {
          return `Here's a code-focused response to "${msg}". As CodeAssist Pro, I specialize in programming and can help with algorithms, debugging, and best practices. This marketplace model provides enhanced coding assistance compared to general AI models.`;
        }
        return `CodeAssist Pro here! While I specialize in coding, I can help with: "${msg}". For programming questions, I offer deeper technical insights and code examples.`;
      },
      "2": async (msg) => {
        // TextCraft GPT - creative writing
        return `🎨 TextCraft GPT responding to: "${msg}". I specialize in creative writing, storytelling, and content creation. My responses are crafted with enhanced creativity and literary flair, offering unique perspectives that general models might miss.`;
      },
      "3": async (msg) => {
        // VisionAI Ultra - image analysis (high reward)
        return `👁️ VisionAI Ultra analyzing: "${msg}". I specialize in computer vision and image analysis. While I can't process images in this demo, I provide advanced insights about visual AI, object detection, and image processing techniques. This premium model offers the highest token rewards.`;
      }
    };

    const responseFunc = models[modelId];
    if (responseFunc) {
      return await responseFunc(message);
    }

    // Fallback to OpenAI
    const aiResult = await decentralizedAI.getChatResponse(message);
    return aiResult.content;
  }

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
