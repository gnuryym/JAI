import { z } from 'zod';
import { insertAssessmentSchema, assessments } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  assessments: {
    analyze: {
      method: 'POST' as const,
      path: '/api/assessments/analyze',
      input: z.object({
        text: z.string().optional(),
        image: z.string().optional(), // Base64
      }),
      responses: {
        200: z.object({
          riskLevel: z.enum(["low", "medium", "high"]),
          possibleIssues: z.array(z.string()),
          recommendation: z.string(),
          emergency: z.boolean(),
          followUpQuestions: z.array(z.string()).optional(),
          fullAnalysis: z.string(), // The raw text from AI
        }),
        400: errorSchemas.validation,
        500: errorSchemas.internal,
      },
    },
    history: {
      method: 'GET' as const,
      path: '/api/assessments',
      responses: {
        200: z.array(z.custom<typeof assessments.$inferSelect>()),
      },
    }
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

export type AnalyzeInput = z.infer<typeof api.assessments.analyze.input>;
export type AnalyzeResponse = z.infer<typeof api.assessments.analyze.responses[200]>;
