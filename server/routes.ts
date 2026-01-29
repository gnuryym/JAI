import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { openai } from "./replit_integrations/image/client"; // Reusing the OpenAI client setup
import { registerChatRoutes } from "./replit_integrations/chat";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Register the integration chat routes
  registerChatRoutes(app);

  app.post(api.assessments.analyze.path, async (req, res) => {
    try {
      const { text, image } = api.assessments.analyze.input.parse(req.body);

      // Construct messages for OpenAI
      const messages: any[] = [
        {
          role: "system",
          content: `You are AmanAI, an ethically oriented AI for early health assessment. 
          Your goal is to provide preliminary health evaluation. 
          Analyze the user's symptoms and/or image.
          
          Output JSON format:
          {
            "riskLevel": "low" | "medium" | "high",
            "possibleIssues": ["issue 1", "issue 2"],
            "recommendation": "detailed recommendation...",
            "emergency": boolean, // true if high risk or critical
            "followUpQuestions": ["question 1", "question 2"], // if info is insufficient
            "fullAnalysis": "Your friendly, medical-professional tone explanation..."
          }

          Emergency Criteria: Severe bleeding, difficulty breathing, chest pain, high fever (>40C), unconsciousness, etc.
          If emergency: Set emergency=true, riskLevel="high", and recommend calling emergency services immediately.
          `
        }
      ];

      const userContent: any[] = [];
      if (text) userContent.push({ type: "text", text });
      if (image) {
        userContent.push({
          type: "image_url",
          image_url: {
            url: `data:image/jpeg;base64,${image}`
          }
        });
      }

      messages.push({ role: "user", content: userContent });

      const response = await openai.chat.completions.create({
        model: "gpt-5.2", // Supports vision
        messages: messages,
        response_format: { type: "json_object" },
        max_completion_tokens: 1000,
      });

      const resultText = response.choices[0].message.content || "{}";
      const analysis = JSON.parse(resultText);

      // Validate result against expected structure (basic check)
      const validatedAnalysis = {
        riskLevel: analysis.riskLevel || "low",
        possibleIssues: analysis.possibleIssues || [],
        recommendation: analysis.recommendation || "Consult a doctor.",
        emergency: analysis.emergency || false,
        followUpQuestions: analysis.followUpQuestions || [],
        fullAnalysis: analysis.fullAnalysis || "Analysis complete."
      };

      // Store in DB
      await storage.createAssessment({
        symptoms: text || "Image analysis",
        imageUrl: image ? "Image uploaded" : null, // Don't store full base64 in DB for now
        riskLevel: validatedAnalysis.riskLevel,
        recommendation: validatedAnalysis.recommendation,
      });

      res.json(validatedAnalysis);

    } catch (err) {
      console.error("Analysis failed:", err);
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid input" });
      } else {
        res.status(500).json({ message: "Analysis failed" });
      }
    }
  });

  app.get(api.assessments.history.path, async (req, res) => {
    const history = await storage.getAssessments();
    res.json(history);
  });

  return httpServer;
}
