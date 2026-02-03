"use client";

import { useEffect, useState } from "react";
import { Info, Medal } from "lucide-react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type Row = {
  team: string;
  points: number;
};

const TEAMS = [
  "Computer",
  "IT",
  "E&TC",
  "Instrumentation",
  "Robotics",
  "AI & DS",
  "Civil",
  "Mechanical",
];

export default function PointsBoardPage() {
  const [rows, setRows] = useState<Row[]>(
    TEAMS.map((team) => ({ team, points: 0 }))
  );
  const [hasLoaded, setHasLoaded] = useState(false);
  const router = useRouter();

  useEffect(() => {
    async function load() {
      try {
        const year = new Date().getFullYear();
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_URL}/points/${year}`,
          {
            headers: { "Ngrok-Skip-Browser-Warning": "true" },
          }
        );
        const json = await res.json();
        const data = json.data as Record<string, number>;

        const merged = TEAMS.map((team) => ({
          team,
          points: data[team] ?? 0,
        })).sort((a, b) => b.points - a.points);

        setRows(merged);
      } catch (error) {
        console.error("Failed to fetch points data:", error);
      }
    }
    load();
  }, []);

  useEffect(() => {
    if (rows.length > 0) {
      setTimeout(() => setHasLoaded(true), 100);
    }
  }, [rows]);

  const getRankStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-yellow-100 border-yellow-300";
      case 2:
        return "bg-gray-100 border-gray-300";
      case 3:
        return "bg-amber-100 border-amber-300";
      default:
        return "bg-white border-gray-200";
    }
  };

  const handleInfoClick = (teamId: string) => {
    const year = new Date().getFullYear();
    router.push(`/team-history/?teamId=${teamId}&year=${year}`);
  };

  return (
    <div className="relative min-h-screen bg-white py-12 px-4 sm:px-6 lg:px-8">
      <h1 className="relative text-4xl font-extrabold text-gray-900 mb-10 tracking-tight text-center">
        Department Leaderboard
      </h1>

      <div className="relative w-full max-w-2xl mx-auto space-y-4">
        {rows.map((r, i) => {
          const rank = i + 1;
          const isTop3 = rank <= 3;
          const delay = `${i * 150}ms`;

          return (
            <Card
              key={r.team}
              className={cn(
                "rounded-2xl shadow-sm border transition-all transform hover:scale-[1.02] cursor-pointer",
                getRankStyle(rank),
                hasLoaded
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-10"
              )}
              style={{ transition: `all 0.5s ease ${delay}` }}
              onClick={() => handleInfoClick(r.team)}
            >
              <CardContent className="flex items-center justify-between p-1 px-6">
                <div className="flex items-center gap-4">
                  {isTop3 ? (
                    <Medal
                      className={cn(
                        "w-7 h-7",
                        rank === 1
                          ? "text-yellow-500"
                          : rank === 2
                          ? "text-gray-500"
                          : "text-amber-600"
                      )}
                    />
                  ) : (
                    <span className="text-lg font-bold w-6 text-center text-gray-600">
                      #{rank}
                    </span>
                  )}
                  <span className="text-lg font-semibold text-gray-900">
                    {r.team}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xl font-bold text-gray-900">
                    {r.points}
                  </span>
                  <span className="text-sm font-medium text-gray-500">pts</span>

                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="w-5 h-5 text-gray-500 hover:text-gray-700 transition-colors" />
                      </TooltipTrigger>
                      <TooltipContent side="top">
                        <p>Click for more details</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
