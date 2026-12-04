ALTER TABLE "stands" ADD COLUMN "details" varchar(1200) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "stands" ADD COLUMN "phones" varchar(80) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "stands" ADD COLUMN "poster_url" text;