import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getDb } from "@/lib/db";
import { highScores } from "@/db/schema";
import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";

export async function GET() {
  try {
    const { env } = await getCloudflareContext();
    if (!env?.DB) {
      console.error("DB binding is missing in environment");
      throw new Error("Database binding not found");
    }
    const db = getDb(env.DB);

    const scores = await db
      .select()
      .from(highScores)
      .orderBy(desc(highScores.score))
      .limit(10);

    return NextResponse.json(scores);
  } catch (error) {
    console.error("Failed to fetch high scores:", error);
    return NextResponse.json({ error: "Failed to fetch high scores" }, { status: 500 });
  }
}
