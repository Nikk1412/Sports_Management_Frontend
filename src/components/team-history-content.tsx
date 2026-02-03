/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Calendar,
  Trophy,
  Clock,
  CircleDot,
  Shield,
  Volleyball as VolleyballIcon,
  Volleyball as FootballIcon,
  Volleyball as BasketballIcon,
  Target,
  Medal,
  Swords,
} from "lucide-react";
import { Score } from "@/types/match";

type Match = {
  _id: string;
  team1: string;
  team2: string;
  status: "upcoming" | "live" | "ended" | string;
  sport: string;
  date_time: string;
  is_final: boolean;
  isFinal?: boolean;
  winner_id?: string;
  winner?: string;
  session_id?: string;
  scores?: Score;
};

type NormalizedMatch = Match & {
  is_final: boolean;
  winner_id?: string;
};

const SPORT_STYLES: Record<string, any> = {
  Cricket: {
    gradient: "from-emerald-200 via-emerald-300 to-emerald-100",
    icon: <Target className="w-5 h-5 text-emerald-600" />,
    tint: "bg-emerald-50",
    ring: "ring-emerald-200",
  },
  Football: {
    gradient: "from-green-200 via-green-300 to-green-100",
    icon: <FootballIcon className="w-5 h-5 text-green-600" />,
    tint: "bg-green-50",
    ring: "ring-green-200",
  },
  Basketball: {
    gradient: "from-orange-200 via-orange-300 to-orange-100",
    icon: <BasketballIcon className="w-5 h-5 text-orange-600" />,
    tint: "bg-orange-50",
    ring: "ring-orange-200",
  },
  Volleyball: {
    gradient: "from-purple-200 via-purple-300 to-purple-100",
    icon: <VolleyballIcon className="w-5 h-5 text-purple-600" />,
    tint: "bg-purple-50",
    ring: "ring-purple-200",
  },
  Carrom: {
    gradient: "from-pink-200 via-pink-300 to-pink-100",
    icon: <Swords className="w-5 h-5 text-pink-600" />,
    tint: "bg-pink-50",
    ring: "ring-pink-200",
  },
  Default: {
    gradient: "from-gray-200 via-gray-300 to-gray-100",
    icon: <Shield className="w-5 h-5 text-gray-600" />,
    tint: "bg-gray-50",
    ring: "ring-gray-200",
  },
};

const formatIST = (date: string) =>
  new Date(date).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const LoadingGrid = () => (
  <div className="max-w-7xl mx-auto p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
    {Array.from({ length: 9 }).map((_, i) => (
      <Skeleton key={i} className="h-56 w-full rounded-2xl" />
    ))}
  </div>
);

const StatusBadge = ({
  status,
  isWinner,
  isLoser,
}: {
  status: string;
  isWinner: boolean;
  isLoser: boolean;
}) => {
  if (status === "upcoming") {
    return (
      <Badge className="bg-blue-50 text-blue-800 flex items-center gap-1 text-xs md:text-sm">
        <Clock className="w-4 h-4" /> Upcoming
      </Badge>
    );
  }
  if (status === "live") {
    return (
      <div className="flex items-center gap-2">
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-300 opacity-75" />
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
        </span>
        <Badge className="bg-red-50 text-red-800 text-xs md:text-sm">
          LIVE
        </Badge>
      </div>
    );
  }
  if (isWinner) {
    return (
      <Badge className="bg-green-50 text-green-800 flex items-center gap-1 text-xs md:text-sm">
        <Trophy className="w-4 h-4" /> Won
      </Badge>
    );
  }
  if (isLoser) {
    return (
      <Badge className="bg-rose-50 text-rose-800 flex items-center gap-1 text-xs md:text-sm">
        <Trophy className="w-4 h-4" /> Lost
      </Badge>
    );
  }
  return (
    <Badge className="bg-yellow-50 text-yellow-800 flex items-center gap-1 text-xs md:text-sm">
      <CircleDot className="w-4 h-4" /> {status}
    </Badge>
  );
};

const PointsChip = ({ points }: { points: number }) => {
  if (!points) return null;
  const isHigh = points >= 20;
  return (
    <div className="flex justify-center">
      <Badge
        className={`px-3 py-1 text-xs md:text-sm font-medium ${
          isHigh
            ? "bg-green-100 text-green-800"
            : "bg-yellow-100 text-yellow-800"
        }`}
      >
        <span className="flex items-center gap-1">
          <Medal className="w-4 h-4" /> Points: {points}
        </span>
      </Badge>
    </div>
  );
};

// Score renderers (same as before)...
function CricketScore({
  match,
  department,
}: {
  match: NormalizedMatch;
  department: string;
}) {
  const s = match.scores as any;
  if (!s?.team1 || !s?.team2) return null;
  const line = (t: any) =>
    `${t?.runs ?? 0}/${t?.wickets ?? 0} ${t?.overs ? `(${t.overs} ov)` : ""}`;
  return (
    <div className="grid grid-cols-2 gap-3 mt-1">
      {[
        { team: match.team1, score: s.team1 },
        { team: match.team2, score: s.team2 },
      ].map(({ team, score }) => (
        <div
          key={team}
          className="rounded-xl border border-gray-200 bg-gray-100 p-3 text-center"
        >
          <div className="text-xs text-gray-500 mb-0.5">{team}</div>
          <div className="text-lg font-bold tracking-wide text-gray-800">
            {line(score)}
          </div>
          {team === department && (
            <div className="mt-1 text-[10px] font-medium text-emerald-700">
              Your Team
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function FootballScore({
  match,
  department,
}: {
  match: NormalizedMatch;
  department: string;
}) {
  const s = match.scores as any;
  if (!s?.full_time) return null;
  return (
    <div className="grid grid-cols-2 gap-3 mt-1">
      {[
        { team: match.team1, score: s.full_time[0] },
        { team: match.team2, score: s.full_time[1] },
      ].map(({ team, score }) => (
        <div
          key={team}
          className="rounded-xl border border-gray-200 bg-gray-100 p-3 text-center"
        >
          <div className="text-xs text-gray-500 mb-0.5">{team}</div>
          <div className="text-lg font-bold text-gray-800">{score}</div>
          {team === department && (
            <div className="mt-1 text-[10px] font-medium text-emerald-700">
              Your Team
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// Volleyball, Basketball, Carrom, GenericScore same as before...

export default function TeamHistoryPage() {
  const searchParams = useSearchParams();
  const department = searchParams.get("teamId") || "team_1";

  const [matches, setMatches] = useState<NormalizedMatch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        const res = await fetch(
          `${
            process.env.NEXT_PUBLIC_BASE_URL
          }/dept_history/${encodeURIComponent(department)}`,
          { headers: { "Ngrok-Skip-Browser-Warning": "true" } }
        );
        if (!res.ok) throw new Error("Failed to fetch data");
        const json = await res.json();
        const normalized: NormalizedMatch[] = (json.data || []).map(
          (m: Match) => ({
            ...m,
            is_final: m.is_final ?? m.isFinal ?? false,
            winner_id: m.winner_id ?? (m.winner || undefined),
          })
        );
        setMatches(
          normalized.sort(
            (a, b) =>
              new Date(b.date_time).getTime() - new Date(a.date_time).getTime()
          )
        );
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMatches();
  }, [department]);

  const totalPoints = useMemo(
    () =>
      matches.reduce(
        (sum, m) =>
          m.is_final ? sum + (m.winner_id === department ? 20 : 10) : sum,
        0
      ),
    [matches, department]
  );

  if (loading) return <LoadingGrid />;

  return (
    <div className="relative min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="relative max-w-7xl mx-auto mb-8">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight">
            {department} — Match History
          </h2>
          <div className="flex items-center gap-3">
            <Badge className="bg-gray-100 text-gray-800 border border-gray-200 px-3 py-1">
              Total Matches: {matches.length}
            </Badge>
            <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-200 px-3 py-1">
              Team Points: {totalPoints}
            </Badge>
          </div>
        </div>
      </div>

      {/* Cards */}
      <div className="relative max-w-7xl mx-auto grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {matches.map((match) => {
          const style = SPORT_STYLES[match.sport] ?? SPORT_STYLES.Default;
          const isWinner = match.winner_id === department;
          const isLoser = !!match.winner_id && match.winner_id !== department;
          const points = match.is_final ? (isWinner ? 20 : 10) : 0;

          const renderScore = () => {
            switch (match.sport) {
              case "Cricket":
                return <CricketScore match={match} department={department} />;
              case "Football":
                return <FootballScore match={match} department={department} />;
              case "Basketball":
                return <FootballScore match={match} department={department} />;
              case "Volleyball":
                return <FootballScore match={match} department={department} />;
              case "Carrom":
                return <FootballScore match={match} department={department} />;
              default:
                return null;
            }
          };

          return (
            <Card
              key={match._id}
              className={`group relative overflow-hidden rounded-2xl border-0 shadow-md bg-white ring-1 ${style.ring} hover:shadow-xl hover:translate-y-[-2px] transition-all duration-300`}
            >
              <div className="pointer-events-none absolute -right-6 -top-6 opacity-10 group-hover:opacity-20 transition-opacity duration-300">
                <div className="p-6 rounded-full bg-gray-100">{style.icon}</div>
              </div>
              <CardHeader
                className={`relative p-4 md:p-5 bg-gradient-to-r ${style.gradient} text-gray-900`}
              >
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg md:text-xl font-extrabold tracking-wide flex items-center gap-2">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/50 backdrop-blur">
                      {style.icon}
                    </span>
                    {match.sport}
                  </CardTitle>
                  <StatusBadge
                    status={match.status}
                    isWinner={isWinner}
                    isLoser={isLoser}
                  />
                </div>
                <div className="mt-3 md:mt-4 flex items-center justify-between gap-2">
                  <div className="text-sm md:text-base font-semibold text-gray-800">
                    {match.team1}
                  </div>
                  <div className="px-2 py-1 text-[10px] md:text-xs rounded-full bg-gray-200 backdrop-blur">
                    vs
                  </div>
                  <div className="text-right text-sm md:text-base font-semibold text-gray-800">
                    {match.team2}
                  </div>
                </div>
              </CardHeader>
              <CardContent className={`p-4 md:p-5 ${style.tint}`}>
                <div className="flex items-center justify-center gap-2 text-sm text-gray-700">
                  <Calendar className="w-4 h-4" />
                  <span className="font-medium">
                    {formatIST(match.date_time)}
                  </span>
                </div>
                <div className="mt-4">{renderScore()}</div>
                {match.is_final && (
                  <div className="mt-4 flex items-center justify-center">
                    <PointsChip points={points} />
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
