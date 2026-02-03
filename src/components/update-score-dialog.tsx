"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormField,
  FormItem,
  FormMessage,
  FormControl,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { Match } from "@/types/match";
import { getCookie } from "./get-cookies";

// ==================== SCHEMAS ====================

const cricketSchema = z.object({
  team1Runs: z.string().optional(),
  team1Wkts: z.string().optional(),
  team1Overs: z.string().optional(),
  team2Runs: z.string().optional(),
  team2Wkts: z.string().optional(),
  team2Overs: z.string().optional(),
  winner: z.string().optional(),
});

const fbBasketSchema = z.object({
  team1Score: z.string().optional(),
  team2Score: z.string().optional(),
  winner: z.string().optional(),
});

const volleySchema = z.object({
  set1t1: z.string().optional(),
  set1t2: z.string().optional(),
  set2t1: z.string().optional(),
  set2t2: z.string().optional(),
  set3t1: z.string().optional(),
  set3t2: z.string().optional(),
  set4t1: z.string().optional(),
  set4t2: z.string().optional(),
  set5t1: z.string().optional(),
  set5t2: z.string().optional(),
  winner: z.string().optional(),
});

const simpleSchema = z.object({
  team1Score: z.string().optional(),
  team2Score: z.string().optional(),
  winner: z.string().optional(),
});

// ==================== FORM TYPES ====================

type FormValuesCricket = z.infer<typeof cricketSchema>;
type FormValuesFBBasket = z.infer<typeof fbBasketSchema>;
type FormValuesVolley = z.infer<typeof volleySchema>;
type FormValuesSimple = z.infer<typeof simpleSchema>;

type FormValues =
  | FormValuesCricket
  | FormValuesFBBasket
  | FormValuesVolley
  | FormValuesSimple;

type Payload = {
  id: string;
  scores: Record<string, unknown>;
  winner_id?: string;
  session_id?: string | null;
};

// ==================== FORM COMPONENT ====================

const UpdateScoreForm = ({
  match,
  onScoreUpdated,
  onClose,
}: {
  match: Match;
  onScoreUpdated: () => void;
  onClose: () => void;
}) => {
  // Determine schema based on sport
  const schema =
    match.sport === "Cricket"
      ? cricketSchema
      : match.sport === "Volleyball"
      ? volleySchema
      : match.sport === "Football" || match.sport === "Basketball"
      ? fbBasketSchema
      : simpleSchema;

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {},
  });

  const isCricket = match.sport === "Cricket";
  const isVolleyball = match.sport === "Volleyball";
  const isFBorBasket =
    match.sport === "Football" || match.sport === "Basketball";
  const isSimple = !isCricket && !isVolleyball && !isFBorBasket;

  const onSubmit = async (values: FormValues) => {
    const winner = "winner" in values ? values.winner : undefined;

    const sessionId = getCookie("session_id");

    const payload: Payload = {
      id: match._id,
      scores: {},
      winner_id: winner,
      session_id: sessionId,
    };

    if (isCricket) {
      const v = values as FormValuesCricket;
      payload.scores = {
        team1: {
          runs: Number(v.team1Runs ?? 0),
          wickets: Number(v.team1Wkts ?? 0),
          overs: Number(v.team1Overs ?? 0),
        },
        team2: {
          runs: Number(v.team2Runs ?? 0),
          wickets: Number(v.team2Wkts ?? 0),
          overs: Number(v.team2Overs ?? 0),
        },
      };
    } else if (isFBorBasket) {
      const v = values as FormValuesFBBasket;
      payload.scores = {
        full_time: [Number(v.team1Score ?? 0), Number(v.team2Score ?? 0)],
      };
    } else if (isVolleyball) {
      const v = values as FormValuesVolley;
      payload.scores = {
        sets: [
          [Number(v.set1t1 ?? 0), Number(v.set1t2 ?? 0)],
          [Number(v.set2t1 ?? 0), Number(v.set2t2 ?? 0)],
          [Number(v.set3t1 ?? 0), Number(v.set3t2 ?? 0)],
          [Number(v.set4t1 ?? 0), Number(v.set4t2 ?? 0)],
          [Number(v.set5t1 ?? 0), Number(v.set5t2 ?? 0)],
        ],
      };
    } else {
      const v = values as FormValuesSimple;
      payload.scores = {
        full_time: [Number(v.team1Score ?? 0), Number(v.team2Score ?? 0)],
      };
    }

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL}/matches/update`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Ngrok-Skip-Browser-Warning": "true",
          },
          body: JSON.stringify(payload),
        }
      );
      if (!res.ok) throw new Error("Failed to update score");
      toast.success("Score updated successfully");
      onScoreUpdated();
      onClose();
    } catch {
      toast.error("Error updating score");
    }
  };

  return (
    <>
      <DialogHeader>
        <DialogTitle>Update Score</DialogTitle>
        <DialogDescription>
          Enter the latest scores for {match.team1} vs {match.team2}
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <Input value={match.team1} disabled className="flex-1" />
            <Input value={match.team2} disabled className="flex-1" />
          </div>

          {isCricket && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <FormField
                  control={form.control}
                  name="team1Runs"
                  render={({ field }) => (
                    <FormItem>
                      {/* <FormLabel>{match.team1} Runs</FormLabel> */}
                      <FormControl>
                        <Input
                          placeholder={`${match?.team1} Runs`}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Input
                  placeholder={`${match?.team1} Wickets`}
                  {...form.register("team1Wkts")}
                />
                <Input
                  placeholder={`${match?.team1} Overs`}
                  {...form.register("team1Overs")}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <FormField
                  control={form.control}
                  name="team2Runs"
                  render={({ field }) => (
                    <FormItem>
                      {/* <FormLabel>{match.team2} Runs</FormLabel> */}
                      <FormControl>
                        <Input
                          placeholder={`${match?.team2} Runs`}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Input
                  placeholder={`${match?.team2} Wickets`}
                  {...form.register("team2Wkts")}
                />
                <Input
                  placeholder={`${match?.team2} Overs`}
                  {...form.register("team2Overs")}
                />
              </div>
            </>
          )}

          {isFBorBasket && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Input
                placeholder={`${match.team1} Score`}
                {...form.register("team1Score")}
              />
              <Input
                placeholder={`${match.team2} Score`}
                {...form.register("team2Score")}
              />
            </div>
          )}

          {isVolleyball && (
            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((set) => (
                <div
                  key={set}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-2"
                >
                  <Input
                    placeholder={`Set ${set} - ${match.team1}`}
                    {...form.register(`set${set}t1` as keyof FormValuesVolley)}
                  />
                  <Input
                    placeholder={`Set ${set} - ${match.team2}`}
                    {...form.register(`set${set}t2` as keyof FormValuesVolley)}
                  />
                </div>
              ))}
            </div>
          )}

          {isSimple && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <Input
                placeholder={`${match.team1} Score`}
                {...form.register("team1Score")}
              />
              <Input
                placeholder={`${match.team2} Score`}
                {...form.register("team2Score")}
              />
            </div>
          )}

          {/* {match.status === "ended" && (
            <FormField
              control={form.control}
              name="winner"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Winner</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose winner" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value={match.team1}>{match.team1}</SelectItem>
                      <SelectItem value={match.team2}>{match.team2}</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          )} */}

          <Button type="submit" className="w-full bg-primary text-white">
            Save Score
          </Button>
        </form>
      </Form>
    </>
  );
};

// ==================== DIALOG COMPONENT ====================

interface UpdateScoreDialogProps {
  match: Match | null; // allow null when no match selected
  open: boolean;
  onScoreUpdated: () => void;
  onClose: () => void;
}

export default function UpdateScoreDialog({
  match,
  onScoreUpdated,
  onClose,
  open,
}: UpdateScoreDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg w-full rounded-xl p-6">
        {match && (
          <UpdateScoreForm
            match={match}
            onScoreUpdated={onScoreUpdated}
            onClose={onClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
