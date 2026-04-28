import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { api } from "@/lib/api";
import { LeaderboardEntry, LeaderboardPeriod, LEVEL_TIERS } from "@/lib/types";
import { useAuth } from "@/contexts/AuthContext";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Trophy, Medal, Star, TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { useScrollReveal, useStaggerReveal } from "@/hooks/useScrollReveal";

function getLevelStyle(level: string) {
  return LEVEL_TIERS.find((t) => t.label === level) ?? LEVEL_TIERS[LEVEL_TIERS.length - 1];
}

function RankIcon({ rank }: { rank: number }) {
  if (rank === 1) return <Trophy className="h-5 w-5 text-yellow-400" />;
  if (rank === 2) return <Medal className="h-5 w-5 text-gray-400" />;
  if (rank === 3) return <Medal className="h-5 w-5 text-amber-600" />;
  return <span className="text-sm font-semibold text-muted-foreground w-5 text-center">{rank}</span>;
}

function XpBar({ xp, maxXp }: { xp: number; maxXp: number }) {
  const pct = maxXp > 0 ? Math.min(100, Math.round((xp / maxXp) * 100)) : 0;
  return (
    <div className="flex items-center gap-2 min-w-[120px]">
      <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full bg-primary transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">{xp.toLocaleString()} XP</span>
    </div>
  );
}

const PERIOD_LABELS: Record<LeaderboardPeriod, string> = {
  all: "All Time",
  monthly: "This Month",
  weekly: "This Week",
};

export default function Leaderboard() {
  const { user } = useAuth();
  const [period, setPeriod] = useState<LeaderboardPeriod>("all");

  const { data: entries = [], isLoading } = useQuery<LeaderboardEntry[]>({
    queryKey: ["leaderboard", period],
    queryFn: () => api.getLeaderboard(period, 50),
  });

  const maxXp = entries[0]?.xp_points ?? 1;

  // Animation hooks
  const titleReveal = useScrollReveal({ threshold: 0.1 });
  const podiumReveal = useStaggerReveal({ staggerDelay: 150 });
  const listReveal = useStaggerReveal({ staggerDelay: 40 });

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 container py-10 max-w-3xl">
        {/* Title */}
        <div
          ref={titleReveal.ref}
          className={`mb-8 flex items-center gap-3 reveal ${titleReveal.isVisible ? 'visible' : ''}`}
        >
          <TrendingUp className="h-7 w-7 text-primary animate-bounce-subtle" />
          <div>
            <h1 className="text-3xl font-bold">Leaderboard</h1>
            <p className="text-muted-foreground text-sm">Top collaborators ranked by XP earned</p>
          </div>
        </div>

        {/* Period tabs */}
        <Tabs value={period} onValueChange={(v) => setPeriod(v as LeaderboardPeriod)} className="mb-6">
          <TabsList>
            {(Object.keys(PERIOD_LABELS) as LeaderboardPeriod[]).map((p) => (
              <TabsTrigger key={p} value={p}>{PERIOD_LABELS[p]}</TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* Top 3 podium */}
        {!isLoading && entries.length >= 3 && (
          <div
            ref={podiumReveal.ref}
            className="grid grid-cols-3 gap-3 mb-8"
          >
            {[entries[1], entries[0], entries[2]].map((entry, i) => {
              const podiumRank = [2, 1, 3][i];
              const heights = ["h-24", "h-32", "h-20"];
              const levelStyle = getLevelStyle(entry.level);
              return (
                <Card
                  key={entry.user_id}
                  className={cn(
                    "flex flex-col items-center justify-end p-4 text-center transition-all hover-lift reveal-scale",
                    podiumReveal.isVisible && "visible",
                    podiumRank === 1 && "border-yellow-400/50 bg-yellow-400/5 animate-glow-pulse",
                    podiumRank === 2 && "border-gray-400/50 bg-gray-400/5",
                    podiumRank === 3 && "border-amber-600/50 bg-amber-600/5",
                  )}
                  style={podiumReveal.getDelay(i)}
                >
                  <Avatar className="h-12 w-12 mb-2 transition-transform hover:scale-110">
                    <AvatarImage src={entry.avatar} />
                    <AvatarFallback>{entry.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <p className="font-semibold text-sm truncate w-full">{entry.name}</p>
                  <Badge variant="outline" className={cn("text-xs mt-1", levelStyle.color)}>
                    {entry.level}
                  </Badge>
                  <p className="text-xs text-muted-foreground mt-1">{entry.xp_points.toLocaleString()} XP</p>
                  <div className={cn("mt-2 w-full rounded-t-sm bg-primary/20", heights[i])} />
                  <div className="text-2xl font-bold mt-1">
                    {podiumRank === 1 ? "🥇" : podiumRank === 2 ? "🥈" : "🥉"}
                  </div>
                </Card>
              );
            })}
          </div>
        )}

        {/* Full ranking list */}
        <Card>
          <CardContent className="p-0 divide-y divide-border">
            {isLoading ? (
              Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-3 animate-pulse">
                  <div className="w-5 h-4 bg-muted rounded" />
                  <div className="h-9 w-9 rounded-full bg-muted" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 bg-muted rounded w-1/3" />
                    <div className="h-2 bg-muted rounded w-1/4" />
                  </div>
                  <div className="h-2 bg-muted rounded w-24" />
                </div>
              ))
            ) : entries.length === 0 ? (
              <div className="py-16 text-center text-muted-foreground">
                No data yet for this period. Start collaborating to earn XP!
              </div>
            ) : (
              entries.map((entry) => {
                const levelStyle = getLevelStyle(entry.level);
                const isCurrentUser = user?.id === entry.user_id;
                return (
                  <div
                    key={entry.user_id}
                    className={cn(
                      "flex items-center gap-4 px-5 py-3 transition-all duration-300 hover:bg-muted/30 hover:translate-x-1",
                      isCurrentUser && "bg-primary/5",
                    )}
                  >
                    <div className="flex items-center justify-center w-6">
                      <RankIcon rank={entry.rank} />
                    </div>
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={entry.avatar} />
                      <AvatarFallback>{entry.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className={cn("font-medium text-sm truncate", isCurrentUser && "text-primary")}>
                          {entry.name}
                          {isCurrentUser && <span className="text-xs text-muted-foreground ml-1">(you)</span>}
                        </p>
                      </div>
                      <Badge variant="outline" className={cn("text-xs mt-0.5 px-1.5 py-0", levelStyle.color, levelStyle.bg)}>
                        <Star className="h-2.5 w-2.5 mr-1" />
                        {entry.level}
                      </Badge>
                    </div>
                    <XpBar xp={entry.xp_points} maxXp={maxXp} />
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* XP guide */}
        <Card className="mt-6">
          <CardContent className="p-5">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Star className="h-4 w-4 text-primary" /> How to earn XP
            </h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm text-muted-foreground">
              <div className="flex justify-between"><span>Create a project</span><span className="font-medium text-foreground">+20 XP</span></div>
              <div className="flex justify-between"><span>Complete onboarding</span><span className="font-medium text-foreground">+25 XP</span></div>
              <div className="flex justify-between"><span>Join a team</span><span className="font-medium text-foreground">+15 XP</span></div>
              <div className="flex justify-between"><span>Accept a request</span><span className="font-medium text-foreground">+10 XP</span></div>
              <div className="flex justify-between"><span>Complete a project</span><span className="font-medium text-foreground">+100 XP</span></div>
              <div className="flex justify-between"><span>Upload a file</span><span className="font-medium text-foreground">+5 XP</span></div>
              <div className="flex justify-between"><span>10 chat messages</span><span className="font-medium text-foreground">+5 XP</span></div>
            </div>
          </CardContent>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
