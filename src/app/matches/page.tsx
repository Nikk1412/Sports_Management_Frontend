"use client";

import { useEffect, useState, useMemo } from "react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { CreateMatchDialog } from "@/components/create-match-dialog";
import { useSession } from "../context/session-context";
import { Loader2, Filter, Pencil, Trophy, Trash } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";

import UpdateScoreDialog from "@/components/update-score-dialog";
import toast from "react-hot-toast";
import { Match } from "@/types/match";
import { ALL_SPORTS, Sport } from "@/constants/sports";
import { getCookie } from "@/components/get-cookies";

// ------------------- Types -------------------

type MatchStatus = "live" | "upcoming" | "ended" | "cancelled";
// ------------------- Component -------------------

export default function Matches() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [filteredMatches, setFilteredMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [statusFilter, setStatusFilter] = useState<MatchStatus | "all">("all");
  const [sportFilter, setSportFilter] = useState<Sport | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const { isAdmin } = useSession();

  const [editMatch, setEditMatch] = useState<Match | null>(null);
  const [dialogMode, setDialogMode] = useState<"create" | "edit">("create");
  const [dialogOpen, setDialogOpen] = useState(false);

  const [scoreMatch, setScoreMatch] = useState<Match | null>(null);
  const [deleteMatch, setDeleteMatch] = useState<Match | null>(null);

  // ------------------- Fetch Matches -------------------

  const fetchMatches = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/matches`, {
        headers: { "Ngrok-Skip-Browser-Warning": "true" },
      });
      const data = await res.json();
      if (!Array.isArray(data.data)) throw new Error("Unexpected API response");

      const order: Record<MatchStatus, number> = {
        live: 0,
        upcoming: 1,
        ended: 2,
        cancelled: 3,
      };

      const sorted = [...data.data].sort(
        (a, b) =>
          order[a.status as MatchStatus] - order[b.status as MatchStatus]
      );

      setMatches(sorted);
      setFilteredMatches(sorted);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch match data.");
    } finally {
      setLoading(false);
    }
  };

  function convertUTCToIST(dateString: string) {
    const utcDate = new Date(dateString);
    const istOffset = 5.5 * 60 * 60 * 1000; // IST is UTC+5:30
    return new Date(utcDate.getTime() + istOffset);
  }

  useEffect(() => {
    fetchMatches();
  }, []);

  const handleMatchCreated = () => fetchMatches();

  // ------------------- Filtering -------------------

  useEffect(() => {
    let filtered = [...matches];

    if (statusFilter !== "all")
      filtered = filtered.filter((m) => m.status === statusFilter);
    if (sportFilter !== "all")
      filtered = filtered.filter((m) => m.sport === sportFilter);
    if (searchQuery.trim() !== "")
      filtered = filtered.filter(
        (m) =>
          m.team1.toLowerCase().includes(searchQuery.toLowerCase()) ||
          m.team2.toLowerCase().includes(searchQuery.toLowerCase())
      );

    setFilteredMatches(filtered);
  }, [statusFilter, sportFilter, searchQuery, matches]);

  const getStatusColor = (status: MatchStatus) => {
    switch (status) {
      case "live":
        return "bg-red-100 text-red-700";
      case "upcoming":
        return "bg-blue-100 text-blue-700";
      case "ended":
        return "bg-green-100 text-green-700";
      case "cancelled":
        return "bg-gray-100 text-gray-600";
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const sessionId = getCookie("session_id");

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL}/matches/delete`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Ngrok-Skip-Browser-Warning": "true",
          },
          body: JSON.stringify({ id, session_id: sessionId }),
        }
      );
      if (!res.ok) throw new Error("Failed to delete match");
      toast.success("Match deleted successfully!");
      handleMatchCreated();
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete match");
    } finally {
      setDeleteMatch(null);
    }
  };

  // ------------------- Prepare Match for Dialog -------------------

  const editMatchForDialog: Match | null = useMemo(() => {
    if (!editMatch) return null;
    return {
      _id: editMatch._id,
      team1: editMatch.team1,
      team2: editMatch.team2,
      sport: editMatch.sport,
      status:
        editMatch.status === "live" ||
        editMatch.status === "upcoming" ||
        editMatch.status === "ended"
          ? editMatch.status
          : "upcoming",
      date_time: editMatch.date_time ?? "",
      winner_id: editMatch.winner_id ?? "",
      is_final: editMatch.is_final ?? false,
      scores: editMatch.scores, // if available
      winner: editMatch.winner ?? "",
      id: editMatch.id ?? null,
    };
  }, [editMatch]);

  // ------------------- Rendering -------------------

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-center md:text-left">
          Match Schedule
        </h2>
        {isAdmin && (
          <Button
            onClick={() => {
              setEditMatch(null);
              setDialogMode("create");
              setDialogOpen(true);
            }}
            className="cursor-pointer"
          >
            Create New Match
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="mb-6 p-4 bg-gray-50 dark:bg-slate-800 rounded-xl shadow-sm flex flex-col md:flex-row items-center gap-4">
        <div className="flex items-center gap-2 w-full md:w-auto">
          <Filter className="w-5 h-5 text-gray-500" />
          <span className="font-medium text-gray-700 dark:text-gray-300">
            Filters:
          </span>
        </div>

        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          {/* Status Filter */}
          <Select
            onValueChange={(v: MatchStatus | "all") => setStatusFilter(v)}
          >
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="live">Live</SelectItem>
              <SelectItem value="upcoming">Upcoming</SelectItem>
              <SelectItem value="ended">Ended</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>

          {/* Sport Filter */}
          <Select onValueChange={(v: Sport | "all") => setSportFilter(v)}>
            <SelectTrigger className="w-36">
              <SelectValue placeholder="Sport" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {ALL_SPORTS.map((sport) => (
                <SelectItem key={sport} value={sport}>
                  {sport}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Input
            placeholder="Search teams..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full md:w-64"
          />
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex justify-center items-center min-h-[50vh]">
          <Loader2 className="animate-spin h-12 w-12 text-blue-600" />
        </div>
      ) : error ? (
        <p className="text-center text-red-600">{error}</p>
      ) : matches.length === 0 ? ( // if no matches exist at all
        <p className="text-muted-foreground text-center">
          No matches exists yet...
        </p>
      ) : filteredMatches.length === 0 ? ( // matches exist but filtered result is empty
        <p className="text-muted-foreground text-center">
          No matches found with current filters...
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMatches.map((match) => {
            const isFB =
              match.sport === "Football" || match.sport === "Basketball";
            const isCricket = match.sport === "Cricket";
            const isVolleyball = match.sport === "Volleyball";

            return (
              <div
                key={match._id}
                className="p-4 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 h-full flex flex-col gap-2"
              >
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold text-lg">
                    <span
                      className={`${
                        match.winner_id === match.team1 ? "text-green-700" : ""
                      }`}
                    >
                      {match.team1}
                    </span>{" "}
                    vs{" "}
                    <span
                      className={`${
                        match.winner_id === match.team2 ? "text-green-700" : ""
                      }`}
                    >
                      {match.team2}
                    </span>
                  </h3>
                  {/* {match?.status !== "ended" ? (
                    <Badge className={getStatusColor(match.status)}>
                      {match.status.toUpperCase()}
                    </Badge>
                  ) : (
                    ""
                  )} */}
                  <Badge className={getStatusColor(match.status)}>
                    {match.status.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {match.sport}{" "}
                  {match.is_final ? (
                    <Badge className="text-blue-700 bg-blue-100">Final</Badge>
                  ) : (
                    ""
                  )}
                  <span> | </span>
                  {match.date_time
                    ? format(
                        convertUTCToIST(match.date_time),
                        "dd MMM yyyy, hh:mm a"
                      )
                    : "No date scheduled"}
                </p>

                {/* Scores */}
                {(isFB || isCricket || isVolleyball) && match.scores && (
                  <div className="mt-2">
                    {isFB && "full_time" in match.scores && (
                      <p>
                        Score: {match.scores.full_time[0]} -{" "}
                        {match.scores.full_time[1]}
                      </p>
                    )}
                    {isCricket && "team1" in match.scores && (
                      <p>
                        {match.scores.team1?.runs}/{match.scores.team1?.wickets}{" "}
                        ({match.scores.team1?.overs} overs) -{" "}
                        {match.scores.team2?.runs}/{match.scores.team2?.wickets}{" "}
                        ({match.scores.team2?.overs} overs)
                      </p>
                    )}
                    {isVolleyball && "sets" in match.scores && (
                      <p>
                        Sets:{" "}
                        {match.scores.sets.map((s) => s.join("-")).join(", ")}
                      </p>
                    )}
                  </div>
                )}

                {/* Actions */}
                {isAdmin && (
                  <div className="mt-auto pt-4 flex justify-between items-center">
                    {/* Left buttons */}
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditMatch(match);
                          setDialogMode("edit");
                          setDialogOpen(true);
                        }}
                        className="cursor-pointer"
                      >
                        <Pencil className="w-4 h-4 mr-1" /> Edit Match
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setScoreMatch(match)}
                        className="cursor-pointer"
                      >
                        <Trophy className="w-4 h-4 mr-1" /> Update Score
                      </Button>
                    </div>

                    {/* Right delete button */}
                    <div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteMatch(match)}
                        className="text-red-800 hover:bg-red-800 hover:text-white cursor-pointer"
                      >
                        <Trash className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <CreateMatchDialog
        mode={dialogMode}
        match={editMatchForDialog ?? null} // pass null if undefined
        open={dialogOpen}
        onMatchCreated={() => {
          handleMatchCreated();
          setDialogOpen(false);
        }}
        onClose={() => setDialogOpen(false)}
      />

      <UpdateScoreDialog
        match={scoreMatch ?? null} // pass null if undefined
        open={!!scoreMatch}
        onScoreUpdated={handleMatchCreated}
        onClose={() => setScoreMatch(null)}
      />

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteMatch}
        onOpenChange={(open) => {
          if (!open) setDeleteMatch(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Match?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteMatch(null)}
              className="cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deleteMatch) handleDelete(deleteMatch._id);
              }}
              className="cursor-pointer"
            >
              Delete
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
