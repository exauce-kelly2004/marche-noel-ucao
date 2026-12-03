import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgSequence,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

// ── Enums ────────────────────────────────────────────────────────────────
export const exhibitorType = pgEnum("exhibitor_type", ["internal", "external"]);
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
export const photoStatus = pgEnum("photo_status", ["pending", "approved", "rejected"]);
export const standStatus = pgEnum("stand_status", ["pending", "paid", "hidden", "cancelled"]);
export const orderStatus = pgEnum("order_status", ["pending", "paid", "cancelled"]);
export const ticketStatus = pgEnum("ticket_status", ["valid", "used", "cancelled"]);
export const paymentTarget = pgEnum("payment_target", ["stand", "ticket_order"]);
export const paymentStatus = pgEnum("payment_status", ["pending", "success", "failed"]);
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

// ── Séquences pour les références lisibles (MDN26-ST-0001…) ──────────────
export const standRefSeq = pgSequence("stand_ref_seq", { startWith: 1 });
export const orderRefSeq = pgSequence("order_ref_seq", { startWith: 1 });
export const ticketNumSeq = pgSequence("ticket_num_seq", { startWith: 1 });

// ── Tables ───────────────────────────────────────────────────────────────
export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const standBookings = pgTable("stand_bookings", {
  id: uuid("id").primaryKey().defaultRandom(),
  ref: text("ref").notNull().unique(),
  exhibitorType: exhibitorType("exhibitor_type").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  internalProof: text("internal_proof"),
  standName: varchar("stand_name", { length: 22 }).notNull(),
  productName: varchar("product_name", { length: 30 }).notNull(),
  category: standCategory("category").notNull(),
  shortDescription: varchar("short_description", { length: 160 }).notNull().default(""),
  photoOriginalUrl: text("photo_original_url").notNull(),
  photoCutoutUrl: text("photo_cutout_url"),
  photoStatus: photoStatus("photo_status").notNull().default("pending"),
  amount: integer("amount").notNull(),
  status: standStatus("status").notNull().default("pending"),
  paidAt: timestamp("paid_at", { withTimezone: true }),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  adminNote: text("admin_note"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const ticketOrders = pgTable("ticket_orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  ref: text("ref").notNull().unique(),
  buyerName: text("buyer_name").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  quantity: integer("quantity").notNull(),
  // Noms des titulaires saisis à la commande (les tickets ne sont créés qu'au paiement).
  holderNames: jsonb("holder_names").$type<string[]>().notNull(),
  unitPrice: integer("unit_price").notNull(),
  amount: integer("amount").notNull(),
  status: orderStatus("status").notNull().default("pending"),
  paidAt: timestamp("paid_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const tickets = pgTable("tickets", {
  id: uuid("id").primaryKey().defaultRandom(),
  orderId: uuid("order_id")
    .notNull()
    .references(() => ticketOrders.id, { onDelete: "cascade" }),
  number: text("number").notNull().unique(),
  code: text("code").notNull().unique(),
  holderName: text("holder_name").notNull(),
  status: ticketStatus("status").notNull().default("valid"),
  checkedInAt: timestamp("checked_in_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  provider: text("provider").notNull(),
  providerTxId: text("provider_tx_id").notNull().unique(),
  targetType: paymentTarget("target_type").notNull(),
  targetId: uuid("target_id").notNull(),
  amount: integer("amount").notNull(),
  status: paymentStatus("status").notNull().default("pending"),
  raw: jsonb("raw"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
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

export type StandBooking = typeof standBookings.$inferSelect;
export type TicketOrder = typeof ticketOrders.$inferSelect;
export type Ticket = typeof tickets.$inferSelect;
export type Payment = typeof payments.$inferSelect;
export type ProgramItem = typeof programItems.$inferSelect;
export type Sponsor = typeof sponsors.$inferSelect;
export type EventPoster = typeof eventPoster.$inferSelect;
export type FaqItem = typeof faqItems.$inferSelect;
