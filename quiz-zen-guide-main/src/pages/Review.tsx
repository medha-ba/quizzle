import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { CheckCircle2, XCircle, ChevronDown, Home } from "lucide-react";

interface Answer {
  question: string;
  user_answer: string;
  correct_answer: string;
  is_correct: boolean;
  explanation: string;
}

const Review = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [quiz, setQuiz] = useState<any>(null);

  useEffect(() => {
    fetchReview();
  }, [quizId]);

  const fetchReview = async () => {
    // Get the most recent result for this quiz
    const { data: session } = await supabase.auth.getSession();
    if (!session?.session?.user) return;

    const { data: result, error } = await supabase
      .from("quiz_results")
      .select(`
        *,
        quizzes (
          topic,
          difficulty
        )
      `)
      .eq("quiz_id", quizId)
      .eq("user_id", session.session.user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (!error && result) {
      setAnswers(result.user_answers as unknown as Answer[]);
      setQuiz(result.quizzes);
    }
  };

  if (answers.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">Loading review...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold">{quiz?.topic}</h1>
              <p className="text-sm text-muted-foreground">Review your answers</p>
            </div>
            <Button onClick={() => navigate("/dashboard")}>
              <Home className="mr-2 h-4 w-4" />
              Dashboard
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl space-y-4">
        {answers.map((answer, idx) => (
          <Card key={idx} className="shadow-soft">
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline" className="text-xs">
                      Question {idx + 1}
                    </Badge>
                    {answer.is_correct ? (
                      <CheckCircle2 className="w-5 h-5 text-success" />
                    ) : (
                      <XCircle className="w-5 h-5 text-destructive" />
                    )}
                  </div>
                  <h3 className="text-lg font-semibold mb-3">{answer.question}</h3>
                </div>
              </div>

              <div className="space-y-2">
                <div className="p-3 rounded-lg bg-muted/30 border-l-4 border-l-primary">
                  <p className="text-sm text-muted-foreground mb-1">Your Answer:</p>
                  <p className={`font-medium ${answer.is_correct ? "text-success" : "text-destructive"}`}>
                    {answer.user_answer}
                  </p>
                </div>

                {!answer.is_correct && (
                  <div className="p-3 rounded-lg bg-success/5 border-l-4 border-l-success">
                    <p className="text-sm text-muted-foreground mb-1">Correct Answer:</p>
                    <p className="font-medium text-success">{answer.correct_answer}</p>
                  </div>
                )}
              </div>

              <Collapsible>
                <CollapsibleTrigger asChild>
                  <Button variant="ghost" className="w-full justify-between">
                    <span>Show Explanation</span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="pt-2">
                  <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
                    <p className="text-sm">{answer.explanation}</p>
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </CardContent>
          </Card>
        ))}
      </main>
    </div>
  );
};

export default Review;