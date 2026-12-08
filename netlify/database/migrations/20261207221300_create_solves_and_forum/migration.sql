CREATE TABLE "forum_posts" (
	"id" serial PRIMARY KEY,
	"thread_id" integer NOT NULL,
	"author_name" text NOT NULL,
	"solver_id" text NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "forum_threads" (
	"id" serial PRIMARY KEY,
	"category" text NOT NULL,
	"title" text NOT NULL,
	"author_name" text NOT NULL,
	"solver_id" text NOT NULL,
	"reply_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"last_post_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "solves" (
	"solver_id" text,
	"clue_id" text,
	"solved_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "solves_pkey" PRIMARY KEY("solver_id","clue_id")
);
--> statement-breakpoint
CREATE INDEX "forum_posts_thread_idx" ON "forum_posts" ("thread_id","created_at");--> statement-breakpoint
CREATE INDEX "forum_threads_category_idx" ON "forum_threads" ("category","last_post_at");--> statement-breakpoint
ALTER TABLE "forum_posts" ADD CONSTRAINT "forum_posts_thread_id_forum_threads_id_fkey" FOREIGN KEY ("thread_id") REFERENCES "forum_threads"("id") ON DELETE CASCADE;