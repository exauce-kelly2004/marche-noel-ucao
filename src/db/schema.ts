import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

// ── Enums ────────────────────────────────────────────────────────────────
export const standCategory = pgEnum("stand_category", [
  "Gastronomie",
  "Boissons",
  "Mode",
  "Beauté",
  "Artisanat",
  "High-tech",
  "Services",
  "Autre",
]);
export const programDay = pgEnum("program_day", ["2026-12-16", "2026-12-17", "2026-12-18"]);
export const programType = pgEnum("program_type", [
  "jeu",
  "concours",
  "tombola",
  "animation",
  "karaoke",
  "soiree",
  "autre",
]);
export const sponsorTier = pgEnum("sponsor_tier", ["main", "official"]);

// ── Tables ───────────────────────────────────────────────────────────────
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

/**
 * Stands confirmés, saisis par l'administrateur dans le dashboard.
 * Aucune donnée personnelle : seulement ce qui est affiché sur le site.
 */
export const stands = pgTable("stands", {
  id: uuid("id").primaryKey().defaultRandom(),
  standName: varchar("stand_name", { length: 22 }).notNull(),
  productName: varchar("product_name", { length: 30 }).notNull(),
  category: standCategory("category").notNull(),
  shortDescription: varchar("short_description", { length: 160 }).notNull().default(""),
  /** Nom affiché sous le stand (ex. « Awa T. » ou le nom de l'entreprise). Facultatif. */
  exhibitorName: varchar("exhibitor_name", { length: 40 }).notNull().default(""),
  photoUrl: text("photo_url"),
  published: boolean("published").notNull().default(true),
  sort: integer("sort").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const programItems = pgTable("program_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  day: programDay("day").notNull(),
  startTime: text("start_time").notNull(),
  endTime: text("end_time"),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  type: programType("type").notNull().default("autre"),
  place: text("place").notNull().default(""),
  sort: integer("sort").notNull().default(0),
  published: boolean("published").notNull().default(false),
});

export const sponsors = pgTable("sponsors", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  tier: sponsorTier("tier").notNull().default("official"),
  logoUrl: text("logo_url").notNull().default(""),
  blurb: text("blurb").notNull().default(""),
  website: text("website").notNull().default(""),
  sort: integer("sort").notNull().default(0),
  published: boolean("published").notNull().default(false),
});

export const eventPoster = pgTable("event_poster", {
  id: uuid("id").primaryKey().defaultRandom(),
  imageUrl: text("image_url").notNull(),
  pdfUrl: text("pdf_url"),
  published: boolean("published").notNull().default(false),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const faqItems = pgTable("faq_items", {
  id: uuid("id").primaryKey().defaultRandom(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  sort: integer("sort").notNull().default(0),
  published: boolean("published").notNull().default(true),
});

export const contentBlocks = pgTable("content_blocks", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  action: text("action").notNull(),
  entity: text("entity").notNull(),
  entityId: text("entity_id"),
  diff: jsonb("diff"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type ProgramItem = typeof programItems.$inferSelect;
export type Sponsor = typeof sponsors.$inferSelect;
export type EventPoster = typeof eventPoster.$inferSelect;
export type FaqItem = typeof faqItems.$inferSelect;
export type Stand = typeof stands.$inferSelect;
