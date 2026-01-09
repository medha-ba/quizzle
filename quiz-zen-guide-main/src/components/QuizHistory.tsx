import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Eye } from "lucide-react";

interface QuizResult {
  id: string;
  quiz_id: string;
  score: number;
  total_questions: number;
  created_at: string;
  quizzes: {
    topic: string;
    difficulty: string;
  };
}

export const QuizHistory = ({ userId }: { userId: string }) => {
  const navigate = useNavigate();
  const [results, setResults] = useState<QuizResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, [userId]);

  const fetchHistory = async () => {
    const { data, error } = await supabase
      .from("quiz_results")
      .select(`
        *,
        quizzes (
          topic,
          difficulty
        )
      `)
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(5);

    if (!error && data) {
      setResults(data as any);
    }
    setIsLoading(false);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-success/10 text-success border-success/20";
      case "medium":
        return "bg-accent/10 text-accent-foreground border-accent/20";
      case "hard":
        return "bg-destructive/10 text-destructive border-destructive/20";
      default:
        return "";
    }
  };

  const getScoreColor = (score: number, total: number) => {
    const percentage = (score / total) * 100;
    if (percentage >= 80) return "text-success";
    if (percentage >= 60) return "text-accent-foreground";
    return "text-destructive";
  };

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Loading history...</div>;
  }

  if (results.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No quizzes completed yet. Start your first quiz above!
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {results.map((result) => (
        <div
          key={result.id}
          className="flex items-center justify-between p-4 rounded-lg border bg-card hover:shadow-soft transition-shadow"
        >
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <h4 className="font-semibold">{result.quizzes.topic}</h4>
              <Badge variant="outline" className={getDifficultyColor(result.quizzes.difficulty)}>
                {result.quizzes.difficulty}
              </Badge>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className={`font-medium ${getScoreColor(result.score, result.total_questions)}`}>
                Score: {result.score}/{result.total_questions}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(result.created_at).toLocaleDateString()}
              </span>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/review/${result.quiz_id}`)}
          >
            <Eye className="w-4 h-4 mr-2" />
            Review
          </Button>
        </div>
      ))}
    </div>
  );
};