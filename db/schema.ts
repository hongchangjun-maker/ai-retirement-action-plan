import { sql } from "drizzle-orm";
import { integer, primaryKey, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const retirementPlans = sqliteTable("retirement_plans", {
  userEmail: text("user_email").primaryKey(),
  planJson: text("plan_json").notNull(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const aiUsage = sqliteTable("ai_usage", {
  userEmail: text("user_email").notNull(),
  hourBucket: text("hour_bucket").notNull(),
  requestCount: integer("request_count").notNull().default(0),
}, (table) => [
  primaryKey({ columns: [table.userEmail, table.hourBucket] }),
]);

export const anonymousSessions = sqliteTable("anonymous_sessions", {
  tokenHash: text("token_hash").primaryKey(),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  lastSeenAt: text("last_seen_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  expiresAt: text("expires_at").notNull(),
});
