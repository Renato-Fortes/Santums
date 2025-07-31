import { Router } from "express";
import { storage } from "../storage";
import { insertAiModelSchema, insertTrainingContributionSchema, insertTransactionSchema } from "@shared/schema";
import { ipfsStorage } from "../services/ipfs";

const router = Router();

// Get all AI models
router.get("/models", async (req, res) => {
  try {
    const models = await storage.getAllAiModels();
    res.json(models);
  } catch (error) {
    console.error("Failed to fetch AI models:", error);
    res.status(500).json({ error: "Failed to fetch AI models" });
  }
});

// Upload new AI model
router.post("/models", async (req, res) => {
  try {
    const modelData = insertAiModelSchema.parse(req.body);
    
    // Store model metadata on IPFS (when configured)
    const ipfsHash = await ipfsStorage.storeChatSession({
      type: "ai_model",
      modelData,
      timestamp: new Date().toISOString()
    });
    
    // Create model with IPFS hash
    const model = await storage.createAiModel({
      ...modelData,
      ipfsHash: ipfsHash || `mock_${Date.now()}` // Fallback for development
    });
    
    // Create reward transaction for model upload
    await storage.createTransaction({
      toAddress: modelData.creatorAddress,
      amount: 50, // 50 RWD for model upload
      transactionType: "upload_reward",
      relatedId: model.id,
      description: `Reward for uploading AI model: ${model.name}`
    });
    
    res.json({ 
      model, 
      message: "Model uploaded successfully! 50 RWD reward added to your account.",
      ipfsHash 
    });
  } catch (error) {
    console.error("Failed to upload AI model:", error);
    res.status(500).json({ error: "Failed to upload AI model" });
  }
});

// Get models by creator
router.get("/models/creator/:address", async (req, res) => {
  try {
    const { address } = req.params;
    const models = await storage.getAiModelsByCreator(address);
    res.json(models);
  } catch (error) {
    console.error("Failed to fetch creator models:", error);
    res.status(500).json({ error: "Failed to fetch creator models" });
  }
});

// Submit training contribution
router.post("/contributions", async (req, res) => {
  try {
    const contributionData = insertTrainingContributionSchema.parse(req.body);
    
    // Store contribution on IPFS
    const ipfsHash = await ipfsStorage.storeChatSession({
      type: "training_contribution",
      contributionData,
      timestamp: new Date().toISOString()
    });
    
    const contribution = await storage.createTrainingContribution({
      ...contributionData,
      ipfsHash: ipfsHash || `mock_${Date.now()}`
    });
    
    // Determine reward amount based on contribution type
    let rewardAmount = 10;
    if (contributionData.contributionType === "optimization") rewardAmount = 25;
    if (contributionData.contributionType === "dataset") rewardAmount = 15;
    
    // Create reward transaction
    await storage.createTransaction({
      toAddress: contributionData.contributorAddress,
      amount: rewardAmount,
      transactionType: "training_reward",
      relatedId: contribution.id,
      description: `Reward for ${contributionData.contributionType} contribution`
    });
    
    res.json({ 
      contribution, 
      message: `Training contribution submitted! ${rewardAmount} RWD reward added.`,
      reward: rewardAmount 
    });
  } catch (error) {
    console.error("Failed to submit contribution:", error);
    res.status(500).json({ error: "Failed to submit contribution" });
  }
});

// Get contributions by contributor
router.get("/contributions/contributor/:address", async (req, res) => {
  try {
    const { address } = req.params;
    const contributions = await storage.getTrainingContributionsByContributor(address);
    res.json(contributions);
  } catch (error) {
    console.error("Failed to fetch contributions:", error);
    res.status(500).json({ error: "Failed to fetch contributions" });
  }
});

// Get user transactions/rewards
router.get("/transactions/:address", async (req, res) => {
  try {
    const { address } = req.params;
    const transactions = await storage.getTransactionsByAddress(address);
    res.json(transactions);
  } catch (error) {
    console.error("Failed to fetch transactions:", error);
    res.status(500).json({ error: "Failed to fetch transactions" });
  }
});

// Rate a model
router.post("/models/:id/rate", async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, raterAddress } = req.body;
    
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: "Rating must be between 1 and 5" });
    }
    
    await storage.updateModelRating(id, rating);
    
    // Reward for rating
    await storage.createTransaction({
      toAddress: raterAddress,
      amount: 5,
      transactionType: "rating_reward",
      relatedId: id,
      description: "Reward for rating AI model"
    });
    
    res.json({ message: "Rating submitted! 5 RWD reward added.", rating });
  } catch (error) {
    console.error("Failed to rate model:", error);
    res.status(500).json({ error: "Failed to rate model" });
  }
});

export default router;