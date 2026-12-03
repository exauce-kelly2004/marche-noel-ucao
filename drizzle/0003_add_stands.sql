CREATE TABLE "stands" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"stand_name" varchar(22) NOT NULL,
	"product_name" varchar(30) NOT NULL,
	"category" "stand_category" NOT NULL,
	"short_description" varchar(160) DEFAULT '' NOT NULL,
	"exhibitor_name" varchar(40) DEFAULT '' NOT NULL,
	"photo_url" text,
	"published" boolean DEFAULT true NOT NULL,
	"sort" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
