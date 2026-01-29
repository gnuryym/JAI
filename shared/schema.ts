import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Re-export chat models from the integration
export * from "./models/chat";

export const assessments = pgTable("assessments", {
  id: serial("id").primaryKey(),
  symptoms: text("symptoms").notNull(),
  imageUrl: text("image_url"), // Optional image
  riskLevel: text("risk_level"), // low, medium, high
  recommendation: text("recommendation"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertAssessmentSchema = createInsertSchema(assessments).omit({ 
  id: true, 
  createdAt: true 
});

export type Assessment = typeof assessments.$inferSelect;
export type InsertAssessment = z.infer<typeof insertAssessmentSchema>;

export type AssessmentResponse = {
  riskLevel: "low" | "medium" | "high";
  possibleIssues: string[];
  recommendation: string;
  emergency: boolean;
  followUpQuestions?: string[];
};
