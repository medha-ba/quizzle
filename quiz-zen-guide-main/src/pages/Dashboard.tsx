import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Brain, LogOut, Trophy, TrendingUp, History, Sparkles, Award } from "lucide-react";
import { Session } from "@supabase/supabase-js";
import { QuizHistory } from "@/components/QuizHistory";
import { LearningGraph } from "@/components/LearningGraph";
import { RewardsBadges } from "@/components/RewardsBadges";
import { ProfileDialog } from "@/components/ProfileDialog";
import { generateMockQuiz } from "@/lib/mockQuizGenerator";

const Dashboard = () => {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [topic, setTopic] = useState("");
  const [numQuestions, setNumQuestions] = useState("10");
  const [difficulty, setDifficulty] = useState("medium");
  const [totalQuizzes, setTotalQuizzes] = useState(0);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
      } else {
        setSession(session);
        fetchStats(session.user.id);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        navigate("/auth");
      } else {
        setSession(session);
        fetchStats(session.user.id);
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const fetchStats = async (userId: string) => {
    const { data, error } = await supabase
      .from("quiz_results")
      .select("id", { count: "exact" })
      .eq("user_id", userId);

    if (!error && data) {
      setTotalQuizzes(data.length);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate("/auth");
  };

  const handleStartQuiz = async () => {
    if (!topic.trim()) {
      toast.error("Please enter a topic");
      return;
    }

    setIsGenerating(true);

    try {
      let quizData;
      let usedMockData = false;

      // Try to use the Supabase Edge Function first
      try {
        const { data, error } = await supabase.functions.invoke("generate-quiz", {
          body: {
            topic,
            numQuestions: parseInt(numQuestions),
            difficulty
          }
        });

        if (error) throw error;
        quizData = data;
      } catch (edgeFunctionError: any) {
        // Edge Function failed, use mock data as fallback
        console.warn("Edge Function failed, using mock data:", edgeFunctionError);
        quizData = generateMockQuiz(topic, parseInt(numQuestions), difficulty);
        usedMockData = true;
      }

      // Save quiz to database
      const { data: savedQuiz, error: quizError } = await supabase
        .from("quizzes")
        .insert({
          user_id: session!.user.id,
          topic,
          difficulty,
          num_questions: parseInt(numQuestions),
          questions: quizData.questions
        })
        .select()
        .single();

      if (quizError) throw quizError;

      if (usedMockData) {
        toast.success("Quiz generated with demo data!", {
          description: "Configure Google API key in Supabase for AI-generated quizzes"
        });
      } else {
        toast.success("Quiz generated!");
      }

      navigate(`/quiz/${savedQuiz.id}`);
    } catch (error: any) {
      toast.error(error.message || "Failed to generate quiz");
    } finally {
      setIsGenerating(false);
    }
  };

  if (!session) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Brain className="w-6 h-6 text-primary" />
            <h1 className="text-xl font-bold">Quizzle</h1>
          </div>
          <ProfileDialog session={session} onSignOut={handleSignOut} />
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Welcome Section */}
        <div className="text-center space-y-2">
          <h2 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Welcome Back!
          </h2>
          <p className="text-muted-foreground">Ready to test your knowledge?</p>
        </div>

        {/* Create Quiz Section */}
        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Start a New Quiz
            </CardTitle>
            <CardDescription>Generate an AI-powered quiz on any topic</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="topic">Topic</Label>
              <Input
                id="topic"
                placeholder="e.g., Python Programming, World History, Biology..."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="questions">Number of Questions</Label>
                <Select value={numQuestions} onValueChange={setNumQuestions}>
                  <SelectTrigger id="questions">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5">5 Questions</SelectItem>
                    <SelectItem value="10">10 Questions</SelectItem>
                    <SelectItem value="15">15 Questions</SelectItem>
                    <SelectItem value="20">20 Questions</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="difficulty">Difficulty</Label>
                <Select value={difficulty} onValueChange={setDifficulty}>
                  <SelectTrigger id="difficulty">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button
              onClick={handleStartQuiz}
              disabled={isGenerating}
              className="w-full gradient-primary"
              size="lg"
            >
              {isGenerating ? "Generating..." : "Generate Quiz"}
            </Button>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="shadow-soft">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Quizzes</CardTitle>
              <History className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{totalQuizzes}</div>
              <p className="text-xs text-muted-foreground mt-1">Completed</p>
            </CardContent>
          </Card>

          <Card className="shadow-soft cursor-pointer hover:shadow-medium transition-shadow" onClick={() => navigate("/rewards")}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">My Rewards</CardTitle>
              <Award className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <RewardsBadges userId={session.user.id} compact />
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Keep Learning</CardTitle>
              <TrendingUp className="w-4 h-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-accent">🎯</div>
              <p className="text-xs text-muted-foreground mt-1">Stay consistent!</p>
            </CardContent>
          </Card>
        </div>

        {/* Learning Growth */}
        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Learning Growth
            </CardTitle>
            <CardDescription>Track your progress over time</CardDescription>
          </CardHeader>
          <CardContent>
            <LearningGraph userId={session.user.id} />
          </CardContent>
        </Card>

        {/* Quiz History */}
        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="w-5 h-5 text-primary" />
              Quiz History
            </CardTitle>
            <CardDescription>Review your past quizzes</CardDescription>
          </CardHeader>
          <CardContent>
            <QuizHistory userId={session.user.id} />
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Dashboard;