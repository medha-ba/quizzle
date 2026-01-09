import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";

interface Question {
  question: string;
  options: string[];
  correct_answer: string;
  explanation: string;
}

const Quiz = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState<any>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [userAnswers, setUserAnswers] = useState<{ [key: number]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchQuiz();
  }, [quizId]);

  const fetchQuiz = async () => {
    const { data, error } = await supabase
      .from("quizzes")
      .select("*")
      .eq("id", quizId)
      .single();

    if (error || !data) {
      toast.error("Quiz not found");
      navigate("/dashboard");
      return;
    }

    setQuiz(data);
    setQuestions(data.questions as unknown as Question[]);
  };

  const handleAnswerSelect = (answer: string) => {
    setUserAnswers({
      ...userAnswers,
      [currentQuestion]: answer
    });
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const handleSubmit = async () => {
    const unanswered = questions.length - Object.keys(userAnswers).length;
    if (unanswered > 0) {
      toast.error(`You have ${unanswered} unanswered questions`);
      return;
    }

    setIsSubmitting(true);

    try {
      // Calculate score
      let score = 0;
      const detailedAnswers = questions.map((q, idx) => {
        const isCorrect = userAnswers[idx] === q.correct_answer;
        if (isCorrect) score++;
        return {
          question: q.question,
          user_answer: userAnswers[idx],
          correct_answer: q.correct_answer,
          is_correct: isCorrect,
          explanation: q.explanation
        };
      });

      // Save result
      const { data: session } = await supabase.auth.getSession();
      if (!session?.session?.user) throw new Error("Not authenticated");

      const { data: result, error } = await supabase
        .from("quiz_results")
        .insert({
          user_id: session.session.user.id,
          quiz_id: quizId!,
          score,
          total_questions: questions.length,
          user_answers: detailedAnswers
        })
        .select()
        .single();

      if (error) throw error;

      // Check and award badges
      await checkAndAwardBadges(session.session.user.id, score, questions.length);

      navigate(`/results/${result.id}`);
    } catch (error: any) {
      toast.error(error.message || "Failed to submit quiz");
    } finally {
      setIsSubmitting(false);
    }
  };

  const checkAndAwardBadges = async (userId: string, score: number, totalQuestions: number) => {
    // Get user's quiz count
    const { data: results } = await supabase
      .from("quiz_results")
      .select("id")
      .eq("user_id", userId);

    const quizCount = results?.length || 0;

    // Get all badges
    const { data: badges } = await supabase.from("badges").select("*");
    if (!badges) return;

    // Check each badge requirement
    for (const badge of badges) {
      // Check if user already has this badge
      const { data: existingBadge } = await supabase
        .from("user_badges")
        .select("id")
        .eq("user_id", userId)
        .eq("badge_id", badge.id)
        .single();

      if (existingBadge) continue;

      let shouldAward = false;

      if (badge.requirement_type === "quizzes_completed") {
        shouldAward = quizCount >= badge.requirement_value;
      } else if (badge.requirement_type === "perfect_score") {
        shouldAward = score === totalQuestions;
      }

      if (shouldAward) {
        await supabase.from("user_badges").insert({
          user_id: userId,
          badge_id: badge.id
        });
        toast.success(`🎉 New badge earned: ${badge.name}!`, { duration: 5000 });
      }
    }
  };

  if (!quiz || questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">Loading quiz...</div>
      </div>
    );
  }

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button variant="ghost" onClick={() => navigate("/dashboard")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Exit Quiz
            </Button>
            <div className="text-sm text-muted-foreground">
              Question {currentQuestion + 1} of {questions.length}
            </div>
          </div>
          <Progress value={progress} className="mt-2" />
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <Card className="shadow-medium">
          <CardContent className="pt-8 pb-6 space-y-6">
            <h2 className="text-2xl font-bold">{question.question}</h2>

            <RadioGroup
              value={userAnswers[currentQuestion] || ""}
              onValueChange={handleAnswerSelect}
              className="space-y-3"
            >
              {question.options.map((option, idx) => (
                <div
                  key={idx}
                  className={`flex items-center space-x-3 p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    userAnswers[currentQuestion] === option
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <RadioGroupItem value={option} id={`option-${idx}`} />
                  <Label htmlFor={`option-${idx}`} className="flex-1 cursor-pointer">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>

            <div className="flex justify-between pt-4">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentQuestion === 0}
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Previous
              </Button>

              {currentQuestion === questions.length - 1 ? (
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="gradient-primary"
                >
                  {isSubmitting ? "Submitting..." : (
                    <>
                      <CheckCircle2 className="mr-2 h-4 w-4" />
                      Submit Quiz
                    </>
                  )}
                </Button>
              ) : (
                <Button onClick={handleNext}>
                  Next
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Quiz;