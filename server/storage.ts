import { type User, type InsertUser, type ChatSession, type Message, type Reward, type InsertChatSession, type InsertMessage, type InsertReward } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createChatSession(session: InsertChatSession): Promise<ChatSession>;
  getChatSession(id: string): Promise<ChatSession | undefined>;
  getChatSessionByWallet(walletAddress: string): Promise<ChatSession | undefined>;
  
  createMessage(message: InsertMessage): Promise<Message>;
  getMessagesBySession(sessionId: string): Promise<Message[]>;
  
  createReward(reward: InsertReward): Promise<Reward>;
  getRewardsBySession(sessionId: string): Promise<Reward[]>;
  getRewardsByWallet(walletAddress: string): Promise<Reward[]>;
  updateRewardStatus(id: string, status: string, transactionHash?: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private chatSessions: Map<string, ChatSession>;
  private messages: Map<string, Message>;
  private rewards: Map<string, Reward>;

  constructor() {
    this.users = new Map();
    this.chatSessions = new Map();
    this.messages = new Map();
    this.rewards = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createChatSession(insertSession: InsertChatSession): Promise<ChatSession> {
    const id = randomUUID();
    const session: ChatSession = { 
      ...insertSession, 
      id, 
      createdAt: new Date() 
    };
    this.chatSessions.set(id, session);
    return session;
  }

  async getChatSession(id: string): Promise<ChatSession | undefined> {
    return this.chatSessions.get(id);
  }

  async getChatSessionByWallet(walletAddress: string): Promise<ChatSession | undefined> {
    return Array.from(this.chatSessions.values()).find(
      (session) => session.walletAddress.toLowerCase() === walletAddress.toLowerCase()
    );
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = { 
      ...insertMessage, 
      id, 
      createdAt: new Date(),
      sessionId: insertMessage.sessionId || null
    };
    this.messages.set(id, message);
    return message;
  }

  async getMessagesBySession(sessionId: string): Promise<Message[]> {
    return Array.from(this.messages.values())
      .filter((message) => message.sessionId === sessionId)
      .sort((a, b) => (a.createdAt?.getTime() || 0) - (b.createdAt?.getTime() || 0));
  }

  async createReward(insertReward: InsertReward): Promise<Reward> {
    const id = randomUUID();
    const reward: Reward = { 
      ...insertReward, 
      id, 
      createdAt: new Date(),
      status: insertReward.status || 'pending',
      sessionId: insertReward.sessionId || null,
      messageId: insertReward.messageId || null,
      transactionHash: insertReward.transactionHash || null
    };
    this.rewards.set(id, reward);
    return reward;
  }

  async getRewardsBySession(sessionId: string): Promise<Reward[]> {
    return Array.from(this.rewards.values())
      .filter((reward) => reward.sessionId === sessionId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async getRewardsByWallet(walletAddress: string): Promise<Reward[]> {
    return Array.from(this.rewards.values())
      .filter((reward) => reward.walletAddress.toLowerCase() === walletAddress.toLowerCase())
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async updateRewardStatus(id: string, status: string, transactionHash?: string): Promise<void> {
    const reward = this.rewards.get(id);
    if (reward) {
      reward.status = status;
      if (transactionHash) {
        reward.transactionHash = transactionHash;
      }
      this.rewards.set(id, reward);
    }
  }
}

export const storage = new MemStorage();
