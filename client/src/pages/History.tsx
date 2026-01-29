import { Layout } from "@/components/Layout";
import { useAssessmentsHistory } from "@/hooks/use-assessments";
import { Loader2, Calendar, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Link } from "wouter";

export default function History() {
  const { data: assessments, isLoading, error } = useAssessmentsHistory();

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Assessment History</h2>
          <span className="text-sm text-muted-foreground bg-white px-3 py-1 rounded-full border shadow-sm">
            {assessments?.length || 0} Records
          </span>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary" />
            <p>Loading your history...</p>
          </div>
        ) : error ? (
          <div className="p-8 rounded-2xl bg-destructive/5 border border-destructive/20 text-center">
            <p className="text-destructive font-medium">Failed to load history</p>
            <p className="text-sm text-muted-foreground mt-1">Please try refreshing the page</p>
          </div>
        ) : assessments?.length === 0 ? (
          <div className="text-center py-20 bg-white/50 rounded-3xl border border-dashed border-border">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">No assessments yet</h3>
            <p className="text-muted-foreground mt-1 mb-6 max-w-xs mx-auto">
              Start a new chat to get your first health assessment.
            </p>
            <Link href="/">
              <button className="px-6 py-2.5 rounded-xl bg-primary text-white font-medium shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all">
                Start Assessment
              </button>
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {assessments?.map((item) => (
              <div 
                key={item.id}
                className="group bg-white p-5 rounded-2xl border border-border shadow-sm hover:shadow-md hover:border-primary/20 transition-all duration-300"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={cn(
                        "px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide",
                        item.riskLevel === "high" ? "bg-red-100 text-red-700" :
                        item.riskLevel === "medium" ? "bg-amber-100 text-amber-700" :
                        "bg-emerald-100 text-emerald-700"
                      )}>
                        {item.riskLevel} Risk
                      </span>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {item.createdAt && format(new Date(item.createdAt), "MMM d, yyyy • h:mm a")}
                      </span>
                    </div>
                    <p className="font-medium text-foreground line-clamp-1">{item.symptoms}</p>
                    <p className="text-sm text-muted-foreground line-clamp-2">{item.recommendation}</p>
                  </div>
                  
                  {item.imageUrl && (
                    <div className="w-16 h-16 rounded-lg overflow-hidden border border-border shrink-0">
                      <img src={item.imageUrl} alt="Symptom" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
