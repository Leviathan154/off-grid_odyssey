import { pgTable, serial, text, timestamp, integer, primaryKey, index } from "drizzle-orm/pg-core";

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
    body: text().notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("forum_posts_thread_idx").on(t.threadId, t.createdAt)],
);
