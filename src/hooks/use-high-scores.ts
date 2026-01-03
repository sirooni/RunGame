import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";

// Mock schemas
const insertHighScoreSchema = z.object({
  username: z.string().min(1),
  score: z.number().int(),
});

type InsertHighScore = z.infer<typeof insertHighScoreSchema>;

type HighScore = InsertHighScore & { id: number };

// Mock data store (in memory, reset on refresh)
const mockScores: HighScore[] = [
  { id: 1, username: "NEON_KING", score: 500 },
  { id: 2, username: "CYBER_RUNNER", score: 300 },
];

export function useHighScores() {
  return useQuery({
    queryKey: ['highScores'],
    queryFn: async () => {
      // Return mock data
      return mockScores;
    },
  });
}

export function useCreateHighScore() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertHighScore) => {
      insertHighScoreSchema.parse(data);
      await new Promise(resolve => setTimeout(resolve, 500));
      const newScore = { ...data, id: Date.now() };
      mockScores.push(newScore);
      return newScore;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['highScores'] });
    },
  });
}
