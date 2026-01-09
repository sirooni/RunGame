import { sqliteTable, integer, text } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const highScores = sqliteTable('high_scores', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  username: text('username').notNull(),
  score: integer('score').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' })
    .notNull()
    .default(sql`(unixepoch())`),
});

export type HighScore = typeof highScores.$inferSelect;
export type InsertHighScore = typeof highScores.$inferInsert;
