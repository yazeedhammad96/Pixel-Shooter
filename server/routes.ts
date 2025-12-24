import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.get(api.scores.list.path, async (req, res) => {
    const leaderboard = await storage.getLeaderboard();
    res.json(leaderboard);
  });

  app.post(api.scores.create.path, async (req, res) => {
    try {
      const input = api.scores.create.input.parse(req.body);
      const score = await storage.createScore(input);
      res.status(201).json(score);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Seed data
  const existing = await storage.getLeaderboard();
  if (existing.length === 0) {
    await storage.createScore({ username: "AAA", score: 1000, accuracy: 80 });
    await storage.createScore({ username: "COP", score: 800, accuracy: 75 });
    await storage.createScore({ username: "NEO", score: 500, accuracy: 60 });
  }

  return httpServer;
}
