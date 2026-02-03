"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState, useMemo } from "react";
import toast from "react-hot-toast";
import { Match } from "@/types/match";
import { Sport } from "@/constants/sports";
import { getCookie } from "./get-cookies";

// Backend payload type
interface BackendMatchPayload {
  id?: string | null;
  team1: string;
  team2: string;
  sport: Sport;
  status: "live" | "upcoming" | "ended";
  date_time?: string;
  winner_id?: string;
  is_final?: boolean;
  session_id?: string | null;
}

// Formatter helpers
export function formatDateToISOString(date: Date): string {
  return date.toISOString();
}
export function convertUTCToISTForInput(utcString: string): string {
  const utcDate = new Date(utcString);
  const istDate = new Date(utcDate.getTime() + 5.5 * 60 * 60 * 1000);
  const yyyy = istDate.getFullYear();
  const mm = String(istDate.getMonth() + 1).padStart(2, "0");
  const dd = String(istDate.getDate()).padStart(2, "0");
  const hh = String(istDate.getHours()).padStart(2, "0");
  const min = String(istDate.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}T${hh}:${min}`;
}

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

const ALL_SPORTS = [
  "Cricket",
  "Football",
  "Kabaddi",
  "Volleyball",
  "Basketball",
  "Chess",
  "Carrom",
  "Badminton",
  "Table Tennis",
  "Relay-100m",
  "Relay-200m",
  "Relay-400m",
  "Shotput",
];

const matchSchema = z
  .object({
    team1: z.string().min(1, "Select Team 1"),
    team2: z.string().min(1, "Select Team 2"),
    sport: z.string().min(1, "Select Sport"),
    status: z.enum(["live", "upcoming", "ended"]),
    date_time: z.string().optional(),
    isFinal: z.boolean().optional(),
    winner: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    // Require winner only if match has ended
    if (data.status === "ended" && !data.winner) {
      ctx.addIssue({
        code: "custom",
        path: ["winner"],
        message: "Winner is required when match has ended",
      });
    }
  })
  .superRefine((data, ctx) => {
    if (
      (data.status === "upcoming" || data.status === "ended") &&
      !data.date_time
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["date_time"],
        message: "Date & Time is required",
      });
    }
    if (data.status === "ended" && !data.winner) {
      ctx.addIssue({
        code: "custom",
        path: ["winner"],
        message: "Winner is required when match has ended",
      });
    }
  });

type MatchFormValues = z.infer<typeof matchSchema>;

interface CreateMatchDialogProps {
  match: Match | null; // allow null when creating a new match
  mode: "create" | "edit";
  open: boolean;
  onMatchCreated: () => void;
  onClose: () => void;
}
export function CreateMatchDialog({
  mode,
  match,
  open,
  onMatchCreated,
  onClose,
}: CreateMatchDialogProps) {
  const [, setIsAdmin] = useState(false);
  const [isFormReady, setIsFormReady] = useState(false);

  const form = useForm<MatchFormValues>({
    resolver: zodResolver(matchSchema),
    defaultValues: {
      team1: "",
      team2: "",
      sport: "",
      status: "upcoming",
      date_time: "",
      isFinal: false,
      winner: "",
    },
  });

  const status = form.watch("status");
  const team1 = form.watch("team1");
  const team2 = form.watch("team2");

  const filteredTeams = useMemo(
    () => TEAMS.filter((t) => t !== team1),
    [team1]
  );

  // Reset form when match or mode changes
  useEffect(() => {
    if (mode === "edit" && match) {
      // Map backend fields inside useEffect
      const mappedMatch = {
        ...match,
        isFinal: (match as { is_final?: boolean }).is_final ?? false,
        status:
          match.status === "live" ||
          match.status === "upcoming" ||
          match.status === "ended"
            ? match.status
            : "upcoming",
      };

      form.reset({
        team1: mappedMatch.team1 || "",
        team2: mappedMatch.team2 || "",
        sport: mappedMatch.sport || "",
        status: mappedMatch.status as "live" | "upcoming" | "ended",
        date_time: mappedMatch.date_time
          ? convertUTCToISTForInput(mappedMatch.date_time)
          : "",
        isFinal: mappedMatch.isFinal,
        winner: mappedMatch.winner || "",
      });
    } else if (mode === "create") {
      form.reset({
        team1: "",
        team2: "",
        sport: "",
        status: "upcoming",
        date_time: "",
        isFinal: false,
        winner: "",
      });
    }

    setIsFormReady(true);
  }, [match, mode, form]);

  useEffect(() => {
    const cookieMatch = document.cookie.match(/(^|;) ?session_id=([^;]*)(;|$)/);
    setIsAdmin(!!cookieMatch);
  }, []);

  const onSubmit = async (values: MatchFormValues) => {
    if ((status === "upcoming" || status === "ended") && !values.date_time) {
      return form.setError("date_time", { message: "Date & Time required" });
    }

    const sessionId = getCookie("session_id");

    const payload: BackendMatchPayload = {
      ...values,
      id: match?._id || null,
      sport: values.sport as Sport,
      date_time:
        values.status === "live"
          ? new Date().toISOString() // current UTC time
          : values.date_time
          ? formatDateToISOString(new Date(values.date_time))
          : undefined,
      winner_id: values.status === "ended" ? values.winner : undefined,
      is_final: values.isFinal,
      session_id: sessionId,
    };

    try {
      const url =
        mode === "create"
          ? `${process.env.NEXT_PUBLIC_BASE_URL}/matches/create`
          : `${process.env.NEXT_PUBLIC_BASE_URL}/matches/update`;

      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Ngrok-Skip-Browser-Warning": "true",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to save match");

      onMatchCreated();
      form.reset();
      onClose();

      toast.success(
        mode === "create"
          ? status === "upcoming"
            ? "Match scheduled successfully"
            : "Match created successfully"
          : "Match updated successfully"
      );
    } catch (err) {
      toast.error("Something went wrong");
      console.log(err);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-xl w-full rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-primary">
            {mode === "create" ? "Create Match" : "Edit Match"}
          </DialogTitle>
          <DialogDescription className="text-sm text-gray-500">
            {mode === "create"
              ? "Fill in the match details below"
              : "Update match details"}
          </DialogDescription>
        </DialogHeader>

        {isFormReady && (
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-5 mt-6 w-full"
            >
              {/* Sport */}
              <FormField
                control={form.control}
                name="sport"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>Sport</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select sport" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {ALL_SPORTS.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Team 1 */}
              <FormField
                control={form.control}
                name="team1"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>Team 1</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select team 1" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {TEAMS.map((team) => (
                          <SelectItem key={team} value={team}>
                            {team}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Team 2 */}
              <FormField
                control={form.control}
                name="team2"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>Team 2</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={!team1}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select team 2" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {filteredTeams.map((team) => (
                          <SelectItem key={team} value={team}>
                            {team}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Status */}
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {["upcoming", "live", "ended"].map((s) => (
                          <SelectItem key={s} value={s}>
                            {s.charAt(0).toUpperCase() + s.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Date/Time */}
              {(status === "upcoming" || status === "ended") && (
                <FormField
                  control={form.control}
                  name="date_time"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormLabel>
                        {status === "upcoming"
                          ? "Schedule Date & Time (IST)"
                          : "Match Date & Time (IST)"}
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="datetime-local"
                          {...field}
                          className="w-full"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Winner */}
              {status === "ended" && (
                <FormField
                  control={form.control}
                  name="winner"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormLabel>Winner</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select winner" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {[team1, team2]
                            .filter(
                              (t, index, arr) => t && arr.indexOf(t) === index
                            ) // remove empty & duplicates
                            .map((team) => (
                              <SelectItem key={team} value={team}>
                                {team}
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Is Final */}
              <FormField
                control={form.control}
                name="isFinal"
                render={({ field }) => (
                  <FormItem className="flex items-center space-x-2 justify-end p-2">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        className="w-5 h-5"
                      />
                    </FormControl>
                    <FormLabel className="!mt-0 cursor-pointer">
                      Is Final Match?
                    </FormLabel>
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="w-full rounded-xl text-lg py-3 bg-primary text-white shadow-md hover:shadow-lg cursor-pointer"
              >
                {mode === "create"
                  ? status === "upcoming"
                    ? "Save & Schedule"
                    : "Save"
                  : "Update Match"}
              </Button>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}
