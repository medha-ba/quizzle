import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, XCircle, Eye, Home } from "lucide-react";

const Results = () => {
  const { resultId } = useParams();
  const navigate = useNavigate();
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    fetchResult();
  }, [resultId]);

  const fetchResult = async () => {
    const { data, error } = await supabase
      .from("quiz_results")
      .select(`
        *,
        quizzes (
          topic,
          difficulty
        )
      `)
      .eq("id", resultId)
      .single();

    if (!error && data) {
      setResult(data);
    }
  };

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">Loading results...</div>
      </div>
    );
  }

  const percentage = Math.round((result.score / result.total_questions) * 100);
  const passed = percentage >= 60;

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <Card className="shadow-glow animate-celebrate">
          <CardHeader className="text-center space-y-4">
            <div className={`mx-auto w-20 h-20 rounded-full flex items-center justify-center ${
              passed ? "bg-success/10" : "bg-destructive/10"
            }`}>
              {passed ? (
                <CheckCircle2 className="w-10 h-10 text-success" />
              ) : (
                <XCircle className="w-10 h-10 text-destructive" />
              )}
            </div>
            <CardTitle className="text-4xl font-bold">
              {passed ? "Great Job!" : "Keep Learning!"}
            </CardTitle>
            <p className="text-muted-foreground">
              You scored <span className="font-bold text-foreground">{result.score}</span> out of{" "}
              <span className="font-bold text-foreground">{result.total_questions}</span>
            </p>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Score</span>
                <span className="font-bold">{percentage}%</span>
              </div>
              <Progress value={percentage} className="h-3" />
            </div>

            <div className="p-4 rounded-lg bg-muted/30 space-y-2">
              <h3 className="font-semibold">AI Evaluation</h3>
              <p className="text-sm">
                You got <span className="text-success font-semibold">{result.score} correct</span> and{" "}
                <span className="text-destructive font-semibold">{result.total_questions - result.score} wrong</span>.
                {passed 
                  ? " Excellent work! You've demonstrated a strong understanding of the topic."
                  : " Keep practicing! Review the explanations to improve your understanding."
                }
              </p>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={() => navigate(`/review/${result.quiz_id}`)}
                className="flex-1"
                variant="outline"
              >
                <Eye className="mr-2 h-4 w-4" />
                Review Answers
              </Button>
              <Button
                onClick={() => navigate("/dashboard")}
                className="flex-1 gradient-primary"
              >
                <Home className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Results;