import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, numeric, boolean, integer, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

// User Profiles - Wallet-linked identities for marketplace
export const userProfiles = pgTable("user_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  walletAddress: text("wallet_address").notNull().unique(),
  username: text("username"),
  reputation: integer("reputation").default(0),
  totalEarned: integer("total_earned").default(0),
  ipfsProfile: text("ipfs_profile"), // IPFS hash for profile data
  createdAt: timestamp("created_at").defaultNow(),
});

// AI Models - Tokenized AI assets on decentralized storage
export const aiModels = pgTable("ai_models", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
  creatorAddress: text("creator_address").notNull(),
  ipfsHash: text("ipfs_hash").notNull(), // Model file on IPFS
  tokenId: text("token_id"), // NFT token ID
  category: text("category"), // e.g., "text", "image", "code"
  isPublic: boolean("is_public").default(true),
  downloadCount: integer("download_count").default(0),
  rating: integer("rating").default(0), // 1-5 stars
  version: text("version").default("1.0.0"),
  fileSize: integer("file_size"), // Size in bytes
  createdAt: timestamp("created_at").defaultNow(),
});

// Training Contributions - Decentralized training data and improvements
export const trainingContributions = pgTable("training_contributions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  modelId: varchar("model_id").references(() => aiModels.id),
  contributorAddress: text("contributor_address").notNull(),
  contributionType: text("contribution_type"), // "dataset", "feedback", "optimization", "rating"
  ipfsHash: text("ipfs_hash"), // Contribution data on IPFS
  rewardEarned: integer("reward_earned").default(0),
  qualityScore: integer("quality_score"), // 1-10 quality rating
  status: text("status").default("pending"), // "pending", "approved", "rejected"
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Model Versions - Version history on decentralized storage
export const modelVersions = pgTable("model_versions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  modelId: varchar("model_id").references(() => aiModels.id),
  version: text("version").notNull(),
  ipfsHash: text("ipfs_hash").notNull(),
  arweaveId: text("arweave_id"), // Permanent storage on Arweave
  changes: text("changes"), // Description of changes
  performanceMetrics: jsonb("performance_metrics"), // Accuracy, speed, etc.
  createdAt: timestamp("created_at").defaultNow(),
});

export const chatSessions = pgTable("chat_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  walletAddress: text("wallet_address").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => chatSessions.id),
  content: text("content").notNull(),
  role: text("role").notNull(), // 'user' or 'assistant'
  createdAt: timestamp("created_at").defaultNow(),
});

export const rewards = pgTable("rewards", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: varchar("session_id").references(() => chatSessions.id),
  messageId: varchar("message_id").references(() => messages.id),
  walletAddress: text("wallet_address").notNull(),
  amount: numeric("amount", { precision: 18, scale: 8 }).notNull(),
  transactionHash: text("transaction_hash"),
  status: text("status").notNull().default('pending'), // 'pending', 'completed', 'failed'
  createdAt: timestamp("created_at").defaultNow(),
});

// Marketplace Transactions - Comprehensive token rewards and payments
export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  fromAddress: text("from_address"),
  toAddress: text("to_address").notNull(),
  amount: integer("amount").notNull(),
  transactionType: text("transaction_type"), // "upload_reward", "training_reward", "usage_payment", "rating_reward"
  relatedId: varchar("related_id"), // ID of model, contribution, etc.
  transactionHash: text("transaction_hash"),
  status: text("status").default("pending"), // "pending", "completed", "failed"
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas for existing tables
export const insertChatSessionSchema = createInsertSchema(chatSessions).omit({
  id: true,
  createdAt: true,
});

export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  createdAt: true,
});

export const insertRewardSchema = createInsertSchema(rewards).omit({
  id: true,
  createdAt: true,
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

// Insert schemas for marketplace tables
export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({
  id: true,
  createdAt: true,
});

export const insertAiModelSchema = createInsertSchema(aiModels).omit({
  id: true,
  createdAt: true,
});

export const insertTrainingContributionSchema = createInsertSchema(trainingContributions).omit({
  id: true,
  createdAt: true,
});

export const insertModelVersionSchema = createInsertSchema(modelVersions).omit({
  id: true,
  createdAt: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  createdAt: true,
});

// Type definitions for existing tables
export type InsertChatSession = z.infer<typeof insertChatSessionSchema>;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type InsertReward = z.infer<typeof insertRewardSchema>;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type ChatSession = typeof chatSessions.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Reward = typeof rewards.$inferSelect;
export type User = typeof users.$inferSelect;

// Type definitions for marketplace tables
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type InsertAiModel = z.infer<typeof insertAiModelSchema>;
export type InsertTrainingContribution = z.infer<typeof insertTrainingContributionSchema>;
export type InsertModelVersion = z.infer<typeof insertModelVersionSchema>;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

export type UserProfile = typeof userProfiles.$inferSelect;
export type AiModel = typeof aiModels.$inferSelect;
export type TrainingContribution = typeof trainingContributions.$inferSelect;
export type ModelVersion = typeof modelVersions.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
