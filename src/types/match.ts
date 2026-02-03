import { Sport } from "@/constants/sports";

export type MatchStatus = "live" | "upcoming" | "ended" | "cancelled";

export interface CricketScore {
  team1: { runs: number; wickets: number; overs: number };
  team2: { runs: number; wickets: number; overs: number };
}

export interface FBorBasketScore {
  full_time: [number, number];
}

export interface VolleyballScore {
  sets: [
    [number, number],
    [number, number],
    [number, number],
    [number, number],
    [number, number]
  ];
}

export interface SimpleScore {
  full_time: [number, number];
}

export type Score =
  | CricketScore
  | FBorBasketScore
  | VolleyballScore
  | SimpleScore;

export interface Match {
  _id: string;
  team1: string;
  team2: string;
  status: MatchStatus;
  sport: Sport;
  scores?: Score;
  winner_id?: string;
  id?: string | undefined | null;
  date_time?: string;
  winner?: string;
  is_final?: boolean;
}


