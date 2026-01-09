import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Badge {
  id: string;
  name: string;
  icon: string;
  description: string;
}

interface UserBadge {
  badge_id: string;
  earned_at: string;
}

export const RewardsBadges = ({ userId, compact = false }: { userId: string; compact?: boolean }) => {
  const [earnedBadges, setEarnedBadges] = useState<string[]>([]);
  const [allBadges, setAllBadges] = useState<Badge[]>([]);

  useEffect(() => {
    fetchBadges();
  }, [userId]);

  const fetchBadges = async () => {
    // Fetch all badges
    const { data: badges } = await supabase.from("badges").select("*");

    // Fetch user's earned badges
    const { data: userBadges } = await supabase
      .from("user_badges")
      .select("badge_id")
      .eq("user_id", userId);

    if (badges) setAllBadges(badges);
    if (userBadges) setEarnedBadges(userBadges.map((ub: UserBadge) => ub.badge_id));
  };

  if (compact) {
    const earnedCount = earnedBadges.length;
    const totalCount = allBadges.length;
    
    return (
      <div className="flex items-center gap-2">
        <div className="flex -space-x-2">
          {allBadges.slice(0, 3).map((badge) => (
            <div
              key={badge.id}
              className={`w-8 h-8 rounded-full border-2 border-background flex items-center justify-center text-lg ${
                earnedBadges.includes(badge.id) ? "opacity-100" : "opacity-30 grayscale"
              }`}
            >
              {badge.icon}
            </div>
          ))}
        </div>
        <span className="text-sm font-medium">
          {earnedCount}/{totalCount}
        </span>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {allBadges.map((badge) => {
        const isEarned = earnedBadges.includes(badge.id);
        return (
          <div
            key={badge.id}
            className={`p-4 rounded-lg border text-center transition-all ${
              isEarned
                ? "bg-primary/5 border-primary/20 shadow-soft"
                : "bg-muted/20 border-border opacity-50 grayscale"
            }`}
          >
            <div className="text-4xl mb-2">{badge.icon}</div>
            <h4 className="font-semibold text-sm mb-1">{badge.name}</h4>
            <p className="text-xs text-muted-foreground">{badge.description}</p>
            {isEarned && (
              <div className="mt-2 text-xs text-primary font-medium">Earned ✓</div>
            )}
          </div>
        );
      })}
    </div>
  );
};