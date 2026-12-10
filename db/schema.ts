import { sql } from "drizzle-orm";
import { pgTable, serial, text, timestamp, integer, primaryKey, index, boolean, uniqueIndex } from "drizzle-orm/pg-core";

/** Registered detective accounts. Usernames are unique case-insensitively. */
export const users = pgTable(
  "users",
  {
    id: serial().primaryKey(),
    username: text().notNull(),
    passwordHash: text("password_hash").notNull(),
    isAdmin: boolean("is_admin").notNull().default(false),
    bio: text().notNull().default(""),
    /** Preset profile picture id (see lib/avatars.tsx). Empty = coloured initial. */
    avatar: text().notNull().default(""),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [uniqueIndex("users_username_lower_idx").on(sql`lower(${t.username})`)],
);

/** Login sessions. Only a SHA-256 hash of the cookie token is stored. */
export const sessions = pgTable(
  "sessions",
  {
    tokenHash: text("token_hash").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

/** One row per clue a solver has cracked. Solvers are anonymous, identified by a browser cookie. */
export const solves = pgTable(
  "solves",
  {
    solverId: text("solver_id").notNull(),
    clueId: text("clue_id").notNull(),
    solvedAt: timestamp("solved_at").defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.solverId, t.clueId] })],
);

export const forumThreads = pgTable(
  "forum_threads",
  {
    id: serial().primaryKey(),
    category: text().notNull(),
    title: text().notNull(),
    authorName: text("author_name").notNull(),
    solverId: text("solver_id").notNull(),
    userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
    replyCount: integer("reply_count").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    lastPostAt: timestamp("last_post_at").defaultNow().notNull(),
  },
  (t) => [index("forum_threads_category_idx").on(t.category, t.lastPostAt)],
);

export const forumPosts = pgTable(
  "forum_posts",
  {
    id: serial().primaryKey(),
    threadId: integer("thread_id")
      .notNull()
      .references(() => forumThreads.id, { onDelete: "cascade" }),
    authorName: text("author_name").notNull(),
    solverId: text("solver_id").notNull(),
    userId: integer("user_id").references(() => users.id, { onDelete: "set null" }),
    body: text().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("forum_posts_thread_idx").on(t.threadId, t.createdAt), index("forum_posts_user_idx").on(t.userId)],
);
