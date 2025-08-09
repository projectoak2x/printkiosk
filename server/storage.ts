import { 
  type User, 
  type InsertUser,
  type PrintJob,
  type InsertPrintJob,
  type UploadSession,
  type InsertUploadSession,
  type UploadedFile,
  type InsertUploadedFile,
  type Payment,
  type InsertPayment
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createPrintJob(job: InsertPrintJob): Promise<PrintJob>;
  getPrintJob(id: string): Promise<PrintJob | undefined>;
  updatePrintJobStatus(id: string, status: string): Promise<PrintJob | undefined>;
  getPrintJobsByStatus(status: string): Promise<PrintJob[]>;
  
  createUploadSession(session: InsertUploadSession): Promise<UploadSession>;
  getUploadSession(id: string): Promise<UploadSession | undefined>;
  getActiveUploadSessions(): Promise<UploadSession[]>;
  expireUploadSession(id: string): Promise<void>;
  
  createUploadedFile(file: InsertUploadedFile): Promise<UploadedFile>;
  getUploadedFilesBySession(sessionId: string): Promise<UploadedFile[]>;
  
  createPayment(payment: InsertPayment): Promise<Payment>;
  getPayment(id: string): Promise<Payment | undefined>;
  updatePaymentStatus(id: string, status: string): Promise<Payment | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private printJobs: Map<string, PrintJob>;
  private uploadSessions: Map<string, UploadSession>;
  private uploadedFiles: Map<string, UploadedFile>;
  private payments: Map<string, Payment>;

  constructor() {
    this.users = new Map();
    this.printJobs = new Map();
    this.uploadSessions = new Map();
    this.uploadedFiles = new Map();
    this.payments = new Map();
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

  async createPrintJob(insertJob: InsertPrintJob): Promise<PrintJob> {
    const id = randomUUID();
    const job: PrintJob = { 
      ...insertJob, 
      id, 
      createdAt: new Date()
    };
    this.printJobs.set(id, job);
    return job;
  }

  async getPrintJob(id: string): Promise<PrintJob | undefined> {
    return this.printJobs.get(id);
  }

  async updatePrintJobStatus(id: string, status: string): Promise<PrintJob | undefined> {
    const job = this.printJobs.get(id);
    if (job) {
      const updatedJob = { ...job, status };
      this.printJobs.set(id, updatedJob);
      return updatedJob;
    }
    return undefined;
  }

  async getPrintJobsByStatus(status: string): Promise<PrintJob[]> {
    return Array.from(this.printJobs.values()).filter(job => job.status === status);
  }

  async createUploadSession(insertSession: InsertUploadSession): Promise<UploadSession> {
    const id = randomUUID();
    const session: UploadSession = { 
      ...insertSession, 
      id, 
      createdAt: new Date()
    };
    this.uploadSessions.set(id, session);
    return session;
  }

  async getUploadSession(id: string): Promise<UploadSession | undefined> {
    return this.uploadSessions.get(id);
  }

  async getActiveUploadSessions(): Promise<UploadSession[]> {
    return Array.from(this.uploadSessions.values()).filter(session => 
      session.isActive && session.expiresAt > new Date()
    );
  }

  async expireUploadSession(id: string): Promise<void> {
    const session = this.uploadSessions.get(id);
    if (session) {
      const updatedSession = { ...session, isActive: false };
      this.uploadSessions.set(id, updatedSession);
    }
  }

  async createUploadedFile(insertFile: InsertUploadedFile): Promise<UploadedFile> {
    const id = randomUUID();
    const file: UploadedFile = { 
      ...insertFile, 
      id, 
      createdAt: new Date()
    };
    this.uploadedFiles.set(id, file);
    return file;
  }

  async getUploadedFilesBySession(sessionId: string): Promise<UploadedFile[]> {
    return Array.from(this.uploadedFiles.values()).filter(file => file.sessionId === sessionId);
  }

  async createPayment(insertPayment: InsertPayment): Promise<Payment> {
    const id = randomUUID();
    const payment: Payment = { 
      ...insertPayment, 
      id, 
      createdAt: new Date()
    };
    this.payments.set(id, payment);
    return payment;
  }

  async getPayment(id: string): Promise<Payment | undefined> {
    return this.payments.get(id);
  }

  async updatePaymentStatus(id: string, status: string): Promise<Payment | undefined> {
    const payment = this.payments.get(id);
    if (payment) {
      const updatedPayment = { ...payment, status };
      this.payments.set(id, updatedPayment);
      return updatedPayment;
    }
    return undefined;
  }
}

export const storage = new MemStorage();
