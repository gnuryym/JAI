import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type AnalyzeInput, type AnalyzeResponse } from "@shared/routes";

// GET /api/assessments - History
export function useAssessmentsHistory() {
  return useQuery({
    queryKey: [api.assessments.history.path],
    queryFn: async () => {
      const res = await fetch(api.assessments.history.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch history");
      return api.assessments.history.responses[200].parse(await res.json());
    },
  });
}

// POST /api/assessments/analyze - AI Analysis
export function useAnalyzeAssessment() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: AnalyzeInput) => {
      const res = await fetch(api.assessments.analyze.path, {
        method: api.assessments.analyze.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });

      if (!res.ok) {
        // Try to parse error message if available
        try {
          const errorData = await res.json();
          throw new Error(errorData.message || "Failed to analyze assessment");
        } catch (e) {
          throw new Error("Failed to connect to assessment service");
        }
      }

      return api.assessments.analyze.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      // Invalidate history so it updates if the user goes there
      queryClient.invalidateQueries({ queryKey: [api.assessments.history.path] });
    },
  });
}
