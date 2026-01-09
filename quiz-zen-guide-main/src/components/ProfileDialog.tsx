import { useEffect, useState } from "react";
import { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { subDays, format } from "date-fns";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface ProfileDialogProps {
    session: Session;
    onSignOut: () => void;
}

export const ProfileDialog = ({ session, onSignOut }: ProfileDialogProps) => {
    const [activityData, setActivityData] = useState<{ date: Date; count: number }[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchActivity();
    }, [session.user.id]);

    const fetchActivity = async () => {
        const today = new Date();
        const threeMonthsAgo = subDays(today, 90);

        const { data, error } = await supabase
            .from("quiz_results")
            .select("created_at")
            .eq("user_id", session.user.id)
            .gte("created_at", threeMonthsAgo.toISOString());

        if (!error && data) {
            const activityMap = new Map<string, number>();

            data.forEach((item) => {
                const dateStr = format(new Date(item.created_at), "yyyy-MM-dd");
                activityMap.set(dateStr, (activityMap.get(dateStr) || 0) + 1);
            });

            const days = [];
            for (let i = 89; i >= 0; i--) {
                const date = subDays(today, i);
                const dateStr = format(date, "yyyy-MM-dd");
                days.push({
                    date,
                    count: activityMap.get(dateStr) || 0,
                });
            }
            setActivityData(days);
        }
        setLoading(false);
    };

    const getIntensityClass = (count: number) => {
        if (count === 0) return "bg-muted";
        if (count <= 2) return "bg-green-200 dark:bg-green-900";
        if (count <= 5) return "bg-green-400 dark:bg-green-700";
        return "bg-green-600 dark:bg-green-500";
    };

    return (
        <Dialog>
            <DialogTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                    <Avatar className="h-10 w-10 border-2 border-primary/20 hover:border-primary transition-colors">
                        <AvatarImage src={session.user.user_metadata.avatar_url} />
                        <AvatarFallback className="bg-primary/10 text-primary">
                            {session.user.email?.charAt(0).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Profile</DialogTitle>
                </DialogHeader>
                <div className="flex flex-col items-center gap-6 py-4">
                    <div className="flex flex-col items-center gap-2">
                        <Avatar className="h-24 w-24 border-4 border-background shadow-xl">
                            <AvatarImage src={session.user.user_metadata.avatar_url} />
                            <AvatarFallback className="text-2xl bg-primary/10 text-primary">
                                {session.user.email?.charAt(0).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <div className="text-center">
                            <h3 className="font-semibold text-lg">{session.user.email}</h3>
                            <p className="text-sm text-muted-foreground">Member since {format(new Date(session.user.created_at), 'MMMM yyyy')}</p>
                        </div>
                    </div>

                    <div className="w-full space-y-3">
                        <div className="flex items-center justify-between">
                            <h4 className="text-sm font-medium">Activity (Last 90 Days)</h4>
                            <span className="text-xs text-muted-foreground">
                                {activityData.reduce((acc, curr) => acc + curr.count, 0)} quizzes
                            </span>
                        </div>
                        <div className="grid grid-cols-[repeat(15,minmax(0,1fr))] gap-1">
                            {activityData.map((day, i) => (
                                <Tooltip key={i}>
                                    <TooltipTrigger asChild>
                                        <div
                                            className={`aspect-square rounded-sm ${getIntensityClass(day.count)}`}
                                        />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p className="text-xs">
                                            {format(day.date, "MMM d")}: {day.count} quizzes
                                        </p>
                                    </TooltipContent>
                                </Tooltip>
                            ))}
                        </div>
                    </div>

                    <Button
                        variant="destructive"
                        className="w-full gap-2"
                        onClick={onSignOut}
                    >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};
