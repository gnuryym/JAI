import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, AlertCircle, Info } from "lucide-react";
import type { AnalyzeResponse } from "@shared/routes";
import { cn } from "@/lib/utils";

interface AssessmentResultProps {
  result: AnalyzeResponse;
}

export function AssessmentResult({ result }: AssessmentResultProps) {
  const { riskLevel, possibleIssues, recommendation, emergency, followUpQuestions } = result;

  const riskColors = {
    low: "bg-emerald-100 text-emerald-800 border-emerald-200",
    medium: "bg-amber-100 text-amber-800 border-amber-200",
    high: "bg-red-100 text-red-800 border-red-200",
  };

  const riskIcons = {
    low: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
    medium: <AlertCircle className="w-5 h-5 text-amber-600" />,
    high: <AlertTriangle className="w-5 h-5 text-red-600" />,
  };

  return (
    <div className="space-y-4 w-full">
      {/* Emergency Alert */}
      {emergency && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-xl border-2 border-red-500 bg-red-50 p-4 shadow-xl shadow-red-500/10 flex items-start gap-4"
        >
          <div className="p-2 bg-red-100 rounded-full shrink-0 animate-pulse">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <h3 className="font-bold text-red-900 text-lg">Medical Emergency Detected</h3>
            <p className="text-red-700 mt-1">
              Based on your symptoms, please seek immediate medical attention or call emergency services right now. Do not wait.
            </p>
          </div>
        </motion.div>
      )}

      {/* Main Assessment Card */}
      <div className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-border/50 bg-muted/30 flex items-center justify-between">
          <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Analysis Result</span>
          <div className={cn("px-3 py-1 rounded-full text-sm font-bold border flex items-center gap-2", riskColors[riskLevel])}>
            {riskIcons[riskLevel]}
            <span className="capitalize">{riskLevel} Risk</span>
          </div>
        </div>

        <div className="p-5 space-y-6">
          {/* Possible Issues */}
          <div>
            <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <Info className="w-4 h-4 text-primary" />
              Potential Concerns
            </h4>
            <div className="flex flex-wrap gap-2">
              {possibleIssues.map((issue, i) => (
                <span key={i} className="px-3 py-1.5 bg-secondary/50 text-secondary-foreground rounded-lg text-sm font-medium border border-secondary">
                  {issue}
                </span>
              ))}
            </div>
          </div>

          {/* Recommendation */}
          <div>
            <h4 className="font-semibold text-foreground mb-2">Recommendation</h4>
            <p className="text-muted-foreground leading-relaxed">
              {recommendation}
            </p>
          </div>

          {/* Follow-up Questions */}
          {followUpQuestions && followUpQuestions.length > 0 && (
            <div className="pt-4 border-t border-border/50">
              <h4 className="text-sm font-medium text-muted-foreground mb-3">Suggested follow-up questions:</h4>
              <ul className="space-y-2">
                {followUpQuestions.map((q, i) => (
                  <li key={i} className="text-sm text-primary italic">"{q}"</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
