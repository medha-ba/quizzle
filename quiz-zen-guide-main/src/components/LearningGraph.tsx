import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface GraphData {
  date: string;
  score: number;
}

export const LearningGraph = ({ userId }: { userId: string }) => {
  const [data, setData] = useState<GraphData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchGraphData();
  }, [userId]);

  const fetchGraphData = async () => {
    const { data: results, error } = await supabase
      .from("quiz_results")
      .select("score, total_questions, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: true })
      .limit(10);

    if (!error && results) {
      const graphData = results.map((result) => ({
        date: new Date(result.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        score: Math.round((result.score / result.total_questions) * 100)
      }));
      setData(graphData);
    }
    setIsLoading(false);
  };

  if (isLoading) {
    return <div className="text-center py-8 text-muted-foreground">Loading graph...</div>;
  }

  if (data.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        Complete quizzes to see your progress graph!
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
        <XAxis 
          dataKey="date" 
          className="text-xs text-muted-foreground"
          stroke="hsl(var(--muted-foreground))"
        />
        <YAxis 
          domain={[0, 100]} 
          className="text-xs text-muted-foreground"
          stroke="hsl(var(--muted-foreground))"
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "var(--radius)",
          }}
        />
        <Line
          type="monotone"
          dataKey="score"
          stroke="hsl(var(--primary))"
          strokeWidth={3}
          dot={{ fill: "hsl(var(--primary))", r: 5 }}
          activeDot={{ r: 7 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
};