import { type User, type InsertUser, type ConversionJob, type InsertConversionJob } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createConversionJob(job: InsertConversionJob): Promise<ConversionJob>;
  getConversionJob(id: string): Promise<ConversionJob | undefined>;
  updateConversionJob(id: string, updates: Partial<ConversionJob>): Promise<ConversionJob | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private conversionJobs: Map<string, ConversionJob>;

  constructor() {
    this.users = new Map();
    this.conversionJobs = new Map();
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

  async createConversionJob(insertJob: InsertConversionJob): Promise<ConversionJob> {
    const id = randomUUID();
    const job: ConversionJob = { 
      ...insertJob, 
      id,
      status: insertJob.status || 'processing',
      eventCount: insertJob.eventCount || null,
      fileSize: insertJob.fileSize || null,
      icsData: insertJob.icsData || null,
      columnMapping: insertJob.columnMapping || null,
      errorMessage: insertJob.errorMessage || null,
      createdAt: new Date()
    };
    this.conversionJobs.set(id, job);
    return job;
  }

  async getConversionJob(id: string): Promise<ConversionJob | undefined> {
    return this.conversionJobs.get(id);
  }

  async updateConversionJob(id: string, updates: Partial<ConversionJob>): Promise<ConversionJob | undefined> {
    const job = this.conversionJobs.get(id);
    if (!job) return undefined;
    
    const updatedJob = { ...job, ...updates };
    this.conversionJobs.set(id, updatedJob);
    return updatedJob;
  }
}

export const storage = new MemStorage();
