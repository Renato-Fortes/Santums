import { 
  type User, 
  type InsertUser, 
  type ChatSession, 
  type Message, 
  type Reward, 
  type UserProfile,
  type AiModel,
  type TrainingContribution,
  type Transaction,
  type InsertChatSession, 
  type InsertMessage, 
  type InsertReward,
  type InsertUserProfile,
  type InsertAiModel,
  type InsertTrainingContribution,
  type InsertTransaction,
  users,
  userProfiles,
  aiModels,
  trainingContributions,
  transactions,
  chatSessions,
  messages,
  rewards
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // User management
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // User profiles for marketplace
  getUserProfile(walletAddress: string): Promise<UserProfile | undefined>;
  createUserProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateUserReputation(walletAddress: string, reputationChange: number): Promise<void>;
  
  // Chat sessions (legacy)
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  getChatSession(id: string): Promise<ChatSession | undefined>;
  getChatSessionByWallet(walletAddress: string): Promise<ChatSession | undefined>;
  
  createMessage(message: InsertMessage): Promise<Message>;
  getMessagesBySession(sessionId: string): Promise<Message[]>;
  
  createReward(reward: InsertReward): Promise<Reward>;
  getRewardsBySession(sessionId: string): Promise<Reward[]>;
  getRewardsByWallet(walletAddress: string): Promise<Reward[]>;
  updateRewardStatus(id: string, status: string, transactionHash?: string): Promise<void>;
  
  // AI Models marketplace
  createAiModel(model: InsertAiModel): Promise<AiModel>;
  getAiModel(id: string): Promise<AiModel | undefined>;
  getAiModelsByCreator(creatorAddress: string): Promise<AiModel[]>;
  getAllAiModels(): Promise<AiModel[]>;
  updateModelRating(id: string, rating: number): Promise<void>;
  incrementModelDownloads(id: string): Promise<void>;
  
  // Training contributions
  createTrainingContribution(contribution: InsertTrainingContribution): Promise<TrainingContribution>;
  getTrainingContributionsByModel(modelId: string): Promise<TrainingContribution[]>;
  getTrainingContributionsByContributor(contributorAddress: string): Promise<TrainingContribution[]>;
  updateContributionStatus(id: string, status: string, qualityScore?: number): Promise<void>;
  
  // Transactions
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getTransactionsByAddress(address: string): Promise<Transaction[]>;
  updateTransactionStatus(id: string, status: string, transactionHash?: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  constructor() {
    console.log('Database storage initialized - using decentralized PostgreSQL database');
  }

  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // User profiles for marketplace
  async getUserProfile(walletAddress: string): Promise<UserProfile | undefined> {
    const [profile] = await db.select().from(userProfiles).where(eq(userProfiles.walletAddress, walletAddress));
    return profile || undefined;
  }

  async createUserProfile(insertProfile: InsertUserProfile): Promise<UserProfile> {
    const [profile] = await db.insert(userProfiles).values(insertProfile).returning();
    return profile;
  }

  async updateUserReputation(walletAddress: string, reputationChange: number): Promise<void> {
    await db.update(userProfiles)
      .set({ reputation: reputationChange })
      .where(eq(userProfiles.walletAddress, walletAddress));
  }

  async createChatSession(insertSession: InsertChatSession): Promise<ChatSession> {
    const [session] = await db.insert(chatSessions).values(insertSession).returning();
    return session;
  }

  async getChatSession(id: string): Promise<ChatSession | undefined> {
    const [session] = await db.select().from(chatSessions).where(eq(chatSessions.id, id));
    return session || undefined;
  }

  async getChatSessionByWallet(walletAddress: string): Promise<ChatSession | undefined> {
    const [session] = await db.select().from(chatSessions).where(eq(chatSessions.walletAddress, walletAddress));
    return session || undefined;
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const [message] = await db.insert(messages).values(insertMessage).returning();
    return message;
  }

  async getMessagesBySession(sessionId: string): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.sessionId, sessionId));
  }

  async createReward(insertReward: InsertReward): Promise<Reward> {
    const [reward] = await db.insert(rewards).values(insertReward).returning();
    return reward;
  }

  async getRewardsBySession(sessionId: string): Promise<Reward[]> {
    return await db.select().from(rewards).where(eq(rewards.sessionId, sessionId));
  }

  async getRewardsByWallet(walletAddress: string): Promise<Reward[]> {
    return await db.select().from(rewards).where(eq(rewards.walletAddress, walletAddress));
  }

  async updateRewardStatus(id: string, status: string, transactionHash?: string): Promise<void> {
    await db.update(rewards)
      .set({ status, transactionHash })
      .where(eq(rewards.id, id));
  }

  // AI Models marketplace methods
  async createAiModel(insertModel: InsertAiModel): Promise<AiModel> {
    const [model] = await db.insert(aiModels).values(insertModel).returning();
    return model;
  }

  async getAiModel(id: string): Promise<AiModel | undefined> {
    const [model] = await db.select().from(aiModels).where(eq(aiModels.id, id));
    return model || undefined;
  }

  async getAiModelsByCreator(creatorAddress: string): Promise<AiModel[]> {
    return await db.select().from(aiModels).where(eq(aiModels.creatorAddress, creatorAddress));
  }

  async getAllAiModels(): Promise<AiModel[]> {
    return await db.select().from(aiModels).orderBy(desc(aiModels.createdAt));
  }

  async updateModelRating(id: string, rating: number): Promise<void> {
    await db.update(aiModels)
      .set({ rating })
      .where(eq(aiModels.id, id));
  }

  async incrementModelDownloads(id: string): Promise<void> {
    await db.update(aiModels)
      .set({ downloadCount: 1 })
      .where(eq(aiModels.id, id));
  }

  // Training contributions methods
  async createTrainingContribution(insertContribution: InsertTrainingContribution): Promise<TrainingContribution> {
    const [contribution] = await db.insert(trainingContributions).values(insertContribution).returning();
    return contribution;
  }

  async getTrainingContributionsByModel(modelId: string): Promise<TrainingContribution[]> {
    return await db.select().from(trainingContributions).where(eq(trainingContributions.modelId, modelId));
  }

  async getTrainingContributionsByContributor(contributorAddress: string): Promise<TrainingContribution[]> {
    return await db.select().from(trainingContributions).where(eq(trainingContributions.contributorAddress, contributorAddress));
  }

  async updateContributionStatus(id: string, status: string, qualityScore?: number): Promise<void> {
    await db.update(trainingContributions)
      .set({ status, qualityScore })
      .where(eq(trainingContributions.id, id));
  }

  // Transaction methods
  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const [transaction] = await db.insert(transactions).values(insertTransaction).returning();
    return transaction;
  }

  async getTransactionsByAddress(address: string): Promise<Transaction[]> {
    return await db.select().from(transactions).where(eq(transactions.toAddress, address));
  }

  async updateTransactionStatus(id: string, status: string, transactionHash?: string): Promise<void> {
    await db.update(transactions)
      .set({ status, transactionHash })
      .where(eq(transactions.id, id));
  }
}

export const storage = new DatabaseStorage();
