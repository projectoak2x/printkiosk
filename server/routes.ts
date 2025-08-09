import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertPrintJobSchema, insertUploadSessionSchema, insertUploadedFileSchema, insertPaymentSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import { randomUUID } from "crypto";

const upload = multer({ 
  dest: 'uploads/',
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Get print queue status
  app.get("/api/print-queue", async (req, res) => {
    try {
      const pendingJobs = await storage.getPrintJobsByStatus("pending");
      res.json({ 
        queueLength: pendingJobs.length,
        jobs: pendingJobs
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to get print queue" });
    }
  });

  // Create print job
  app.post("/api/print-jobs", async (req, res) => {
    try {
      const jobData = insertPrintJobSchema.parse(req.body);
      const job = await storage.createPrintJob(jobData);
      res.json(job);
    } catch (error) {
      res.status(400).json({ message: "Invalid job data" });
    }
  });

  // Get print job
  app.get("/api/print-jobs/:id", async (req, res) => {
    try {
      const job = await storage.getPrintJob(req.params.id);
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      res.json(job);
    } catch (error) {
      res.status(500).json({ message: "Failed to get job" });
    }
  });

  // Update print job status
  app.patch("/api/print-jobs/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      const job = await storage.updatePrintJobStatus(req.params.id, status);
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      res.json(job);
    } catch (error) {
      res.status(500).json({ message: "Failed to update job status" });
    }
  });

  // Create upload session
  app.post("/api/upload-sessions", async (req, res) => {
    try {
      const sessionId = randomUUID();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
      const qrCode = `${process.env.BASE_URL || 'http://localhost:5000'}/upload/${sessionId}`;
      
      const sessionData = {
        qrCode,
        expiresAt,
        isActive: true
      };
      
      const session = await storage.createUploadSession(sessionData);
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to create upload session" });
    }
  });

  // Get upload session
  app.get("/api/upload-sessions/:id", async (req, res) => {
    try {
      const session = await storage.getUploadSession(req.params.id);
      if (!session) {
        return res.status(404).json({ message: "Session not found" });
      }
      if (!session.isActive || session.expiresAt < new Date()) {
        return res.status(410).json({ message: "Session expired" });
      }
      res.json(session);
    } catch (error) {
      res.status(500).json({ message: "Failed to get session" });
    }
  });

  // Upload file to session
  app.post("/api/upload-sessions/:id/files", upload.single('file'), async (req, res) => {
    try {
      const session = await storage.getUploadSession(req.params.id);
      if (!session || !session.isActive || session.expiresAt < new Date()) {
        return res.status(410).json({ message: "Session expired" });
      }

      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const fileData = {
        sessionId: req.params.id,
        fileName: req.file.originalname,
        fileSize: req.file.size,
        fileType: req.file.mimetype,
        filePath: req.file.path
      };

      const file = await storage.createUploadedFile(fileData);
      res.json(file);
    } catch (error) {
      res.status(500).json({ message: "Failed to upload file" });
    }
  });

  // Get files for session
  app.get("/api/upload-sessions/:id/files", async (req, res) => {
    try {
      const files = await storage.getUploadedFilesBySession(req.params.id);
      res.json(files);
    } catch (error) {
      res.status(500).json({ message: "Failed to get files" });
    }
  });

  // Create payment
  app.post("/api/payments", async (req, res) => {
    try {
      const paymentData = insertPaymentSchema.parse(req.body);
      const payment = await storage.createPayment(paymentData);
      res.json(payment);
    } catch (error) {
      res.status(400).json({ message: "Invalid payment data" });
    }
  });

  // Update payment status
  app.patch("/api/payments/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      const payment = await storage.updatePaymentStatus(req.params.id, status);
      if (!payment) {
        return res.status(404).json({ message: "Payment not found" });
      }
      res.json(payment);
    } catch (error) {
      res.status(500).json({ message: "Failed to update payment status" });
    }
  });

  // Calculate print cost
  app.post("/api/calculate-cost", async (req, res) => {
    try {
      const { paperSize, colorMode, copies, pages = 1 } = req.body;
      
      // Pricing in PHP (Philippine Peso)
      const basePrices = {
        color: { A4: 5.00, A3: 8.00, Letter: 5.00, Legal: 6.00 },
        bw: { A4: 2.00, A3: 3.00, Letter: 2.00, Legal: 2.50 }
      };
      
      const basePrice = basePrices[colorMode]?.[paperSize] || basePrices.color.A4;
      const totalCost = basePrice * pages * copies;
      
      res.json({ 
        basePrice, 
        totalCost: totalCost.toFixed(2),
        currency: 'PHP'
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to calculate cost" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
