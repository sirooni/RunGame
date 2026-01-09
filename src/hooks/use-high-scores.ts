import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

const insertHighScoreSchema = z.object({
  username: z.string().min(1),
  score: z.number().int(),
});

type InsertHighScore = z.infer<typeof insertHighScoreSchema>;
type HighScore = InsertHighScore & { id: number; createdAt: string };

export function useHighScores() {
  return useQuery({
    queryKey: ['highScores'],
    queryFn: async () => {
      const response = await fetch('/api/high-scores');
      if (!response.ok) {
        throw new Error('Failed to fetch scores');
      }
      return response.json() as Promise<HighScore[]>;
    },
  });
}

export function useCreateHighScore() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertHighScore) => {
      const response = await fetch('/api/high-scores', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error('Failed to create score');
      }

      return response.json() as Promise<HighScore>;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['highScores'] });
    },
  });
}
