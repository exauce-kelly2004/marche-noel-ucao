DROP TABLE "payments" CASCADE;--> statement-breakpoint
DROP TABLE "stand_bookings" CASCADE;--> statement-breakpoint
DROP TABLE "ticket_orders" CASCADE;--> statement-breakpoint
DROP TABLE "tickets" CASCADE;--> statement-breakpoint
DROP TYPE "public"."exhibitor_type";--> statement-breakpoint
DROP TYPE "public"."order_status";--> statement-breakpoint
DROP TYPE "public"."payment_status";--> statement-breakpoint
DROP TYPE "public"."payment_target";--> statement-breakpoint
DROP TYPE "public"."photo_status";--> statement-breakpoint
DROP TYPE "public"."stand_status";--> statement-breakpoint
DROP TYPE "public"."ticket_status";--> statement-breakpoint
DROP SEQUENCE "public"."order_ref_seq";--> statement-breakpoint
DROP SEQUENCE "public"."stand_ref_seq";--> statement-breakpoint
DROP SEQUENCE "public"."ticket_num_seq";