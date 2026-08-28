import { Router, type IRouter } from "express";
import { desc, eq } from "drizzle-orm";
import { db, recyclingProductsTable, recyclingStagesTable } from "@workspace/db";
import {
  GetRecyclingProductParams,
  GetRecyclingProductResponse,
  GetRecyclingSummaryResponse,
  ListRecyclingProductsResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const toSummary = (product: typeof recyclingProductsTable.$inferSelect) => ({
  id: product.id,
  qrCode: product.qrCode,
  productName: product.productName,
  material: product.material,
  productLot: product.productLot,
  materialBatch: product.materialBatch,
  verificationStatus: product.verificationStatus,
  finalWeightKg: Number(product.finalWeightKg),
  recyclingRate: Number(product.recyclingRate),
  verified: product.verified === "true",
  verifiedAt: product.verifiedAt,
  location: product.sourceRegion,
});

router.get("/recycling/products", async (_req, res): Promise<void> => {
  const products = await db
    .select()
    .from(recyclingProductsTable)
    .orderBy(desc(recyclingProductsTable.id));

  res.json(ListRecyclingProductsResponse.parse(products.map(toSummary)));
});

router.get("/recycling/products/:qrCode", async (req, res): Promise<void> => {
  const params = GetRecyclingProductParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [product] = await db
    .select()
    .from(recyclingProductsTable)
    .where(eq(recyclingProductsTable.qrCode, params.data.qrCode));

  if (!product) {
    res.status(404).json({ error: "제품을 찾을 수 없습니다." });
    return;
  }

  const stages = await db
    .select()
    .from(recyclingStagesTable)
    .where(eq(recyclingStagesTable.productId, product.id))
    .orderBy(recyclingStagesTable.stageNumber);

  const response = {
    id: product.id,
    qrCode: product.qrCode,
    productName: product.productName,
    material: product.material,
    sourceType: product.sourceType,
    sourceRegion: product.sourceRegion,
    productLot: product.productLot,
    materialBatch: product.materialBatch,
    initialWeightKg: Number(product.initialWeightKg),
    finalWeightKg: Number(product.finalWeightKg),
    recyclingRate: Number(product.recyclingRate),
    verified: product.verified === "true",
    verificationStatus: product.verificationStatus,
    verifiedAt: product.verifiedAt,
    verificationAgency: product.verificationAgency,
    verificationMessage: product.verificationMessage,
    missingItems: product.missingItems,
    anomalyStage: product.anomalyStage,
    anomalyMessage: product.anomalyMessage,
    esgCertifications: product.esgCertifications,
    stages: stages.map((stage) => ({
      stageNumber: stage.stageNumber,
      stageName: stage.stageName,
      date: stage.date,
      location: stage.location,
      weightKg: Number(stage.weightKg),
      batchNo: stage.batchNo,
      operator: stage.operator,
      note: stage.note,
    })),
  };

  res.json(GetRecyclingProductResponse.parse(response));
});

router.get("/recycling/summary", async (_req, res): Promise<void> => {
  const products = await db.select().from(recyclingProductsTable);
  const locations = new Set(products.map((product) => product.sourceRegion));
  const totalWeightKg = products.reduce(
    (sum, product) => sum + Number(product.finalWeightKg),
    0,
  );
  const averageRecyclingRate =
    products.length === 0
      ? 0
      : products.reduce((sum, product) => sum + Number(product.recyclingRate), 0) /
        products.length;

  res.json(
    GetRecyclingSummaryResponse.parse({
      totalProducts: products.length,
      totalWeightKg: Number(totalWeightKg.toFixed(2)),
      averageRecyclingRate: Number(averageRecyclingRate.toFixed(1)),
      verifiedProducts: products.filter((product) => product.verified === "true").length,
      activeFacilities: locations.size,
    }),
  );
});

export default router;