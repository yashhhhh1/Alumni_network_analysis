import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertAlumniSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get all alumni
  app.get("/api/alumni", async (_req, res) => {
    try {
      const alumni = await storage.getAllAlumni();
      res.json(alumni);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch alumni" });
    }
  });

  // Get alumni by ID
  app.get("/api/alumni/:id", async (req, res) => {
    try {
      const alumni = await storage.getAlumniById(req.params.id);
      if (!alumni) {
        return res.status(404).json({ error: "Alumni not found" });
      }
      res.json(alumni);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch alumni" });
    }
  });

  // Create a single alumni
  app.post("/api/alumni", async (req, res) => {
    try {
      const validatedData = insertAlumniSchema.parse(req.body);
      const alumni = await storage.createAlumni(validatedData);
      res.status(201).json(alumni);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid alumni data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create alumni" });
    }
  });

  // Bulk create alumni (for CSV upload)
  app.post("/api/alumni/bulk", async (req, res) => {
    try {
      const alumniListSchema = z.array(insertAlumniSchema);
      const validatedData = alumniListSchema.parse(req.body);
      const alumni = await storage.createManyAlumni(validatedData);
      res.status(201).json(alumni);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid alumni data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create alumni" });
    }
  });

  // Delete all alumni (for reset functionality)
  app.delete("/api/alumni", async (_req, res) => {
    try {
      await storage.deleteAllAlumni();
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete alumni" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
