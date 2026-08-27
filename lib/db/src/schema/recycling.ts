import { createInsertSchema } from "drizzle-zod";
import { date, integer, numeric, pgTable, serial, text, unique } from "drizzle-orm/pg-core";
import { z } from "zod/v4";

export const recyclingProductsTable = pgTable(
  "recycling_products",
  {
    id: serial("id").primaryKey(),
    qrCode: text("qr_code").notNull(),
    productName: text("product_name").notNull(),
    material: text("material").notNull(),
    sourceType: text("source_type").notNull(),
    sourceRegion: text("source_region").notNull(),
    initialWeightKg: numeric("initial_weight_kg", { precision: 10, scale: 2 }).notNull(),
    finalWeightKg: numeric("final_weight_kg", { precision: 10, scale: 2 }).notNull(),
    recyclingRate: numeric("recycling_rate", { precision: 5, scale: 2 }).notNull(),
    verified: text("verified").notNull().default("true"),
    verifiedAt: date("verified_at", { mode: "string" }).notNull(),
    verificationAgency: text("verification_agency").notNull(),
    esgCertifications: text("esg_certifications").array().notNull(),
  },
  (table) => ({
    qrCodeUnique: unique("recycling_products_qr_code_unique").on(table.qrCode),
  }),
);

export const recyclingStagesTable = pgTable(
  "recycling_stages",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id").notNull(),
    stageNumber: integer("stage_number").notNull(),
    stageName: text("stage_name").notNull(),
    date: date("date", { mode: "string" }).notNull(),
    location: text("location").notNull(),
    weightKg: numeric("weight_kg", { precision: 10, scale: 2 }).notNull(),
    batchNo: text("batch_no").notNull(),
    operator: text("operator").notNull(),
    note: text("note").notNull(),
  },
  (table) => ({
    productStageUnique: unique("recycling_stages_product_stage_unique").on(
      table.productId,
      table.stageNumber,
    ),
  }),
);

export const insertRecyclingProductSchema = createInsertSchema(recyclingProductsTable).omit({
  id: true,
});
export type InsertRecyclingProduct = z.infer<typeof insertRecyclingProductSchema>;
export type RecyclingProductRow = typeof recyclingProductsTable.$inferSelect;

export const insertRecyclingStageSchema = createInsertSchema(recyclingStagesTable).omit({
  id: true,
});
export type InsertRecyclingStage = z.infer<typeof insertRecyclingStageSchema>;
export type RecyclingStageRow = typeof recyclingStagesTable.$inferSelect;