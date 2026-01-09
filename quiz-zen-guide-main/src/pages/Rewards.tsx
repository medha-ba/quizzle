import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RewardsBadges } from "@/components/RewardsBadges";
import { ArrowLeft, Trophy } from "lucide-react";
import { Session } from "@supabase/supabase-js";

const Rewards = () => {
  const navigate = useNavigate();
  const [session, setSession] = useState<Session | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate("/auth");
      } else {
        setSession(session);
      }
    });
  }, [navigate]);

  if (!session) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <Button variant="ghost" onClick={() => navigate("/dashboard")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Trophy className="w-6 h-6 text-accent" />
              Your Rewards & Achievements
            </CardTitle>
            <p className="text-muted-foreground">
              Collect badges by completing quizzes and achieving milestones!
            </p>
          </CardHeader>
          <CardContent>
            <RewardsBadges userId={session.user.id} />
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Rewards;