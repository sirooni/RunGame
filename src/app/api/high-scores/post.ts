import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getDb } from "@/lib/db";
import { highScores, type InsertHighScore } from "@/db/schema";
import { NextResponse } from "next/server";
import { z } from "zod";

const insertHighScoreSchema = z.object({
  username: z.string().min(1),
  score: z.number().int(),
});

export async function POST(request: Request) {
  try {
    const { env } = await getCloudflareContext();
    if (!env?.DB) {
      console.error("DB binding is missing in environment");
      throw new Error("Database binding not found");
    }
    const db = getDb(env.DB);

    const body = await request.json();
    const { username, score } = insertHighScoreSchema.parse(body);

    const [newScore] = await db
      .insert(highScores)
      .values({
        username,
        score,
      })
      .returning();

    return NextResponse.json(newScore);
  } catch (error) {
    console.error("Failed to create high score:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: "Invalid data", details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: "Failed to create high score" }, { status: 500 });
  }
}
