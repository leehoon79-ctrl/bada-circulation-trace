import { db } from "./index";
import {
  recyclingProductsTable,
  recyclingStagesTable,
  type InsertRecyclingProduct,
  type InsertRecyclingStage,
} from "./schema";

const stageNames = [
  "수거",
  "운반",
  "선별",
  "세척",
  "파쇄·전처리",
  "재생원료화",
  "소재·제품 가공",
  "최종 검증",
];
const locations = [
  "제주 서귀포항",
  "부산 감천항",
  "통영 수산자원센터",
  "여수 해양순환센터",
  "인천 자원순환단지",
];
const operators = ["바다살림 협동조합", "동해물류", "그린웨이브", "순환소재 연구소"];

function dateFor(productIndex: number, stageIndex: number): string {
  const day = 3 + productIndex * 2 + stageIndex;
  const month = 3 + Math.floor(day / 28);
  const normalizedDay = ((day - 1) % 28) + 1;
  return `2026-${String(Math.min(month, 12)).padStart(2, "0")}-${String(normalizedDay).padStart(2, "0")}`;
}

const products: InsertRecyclingProduct[] = Array.from({ length: 30 }, (_, index) => {
  const productNumber = index + 1;
  const initialWeight = 120 + (index % 10) * 17 + Math.floor(index / 10) * 9;
  const recyclingRate = 82 + (index % 7);
  const finalWeight = Number((initialWeight * (recyclingRate / 100)).toFixed(2));

  return {
    qrCode: `SEA-2026-${String(productNumber).padStart(3, "0")}`,
    productName: `재생 나일론 펠릿 R-${String(productNumber).padStart(3, "0")}`,
    material: index % 3 === 0 ? "PA6 나일론" : index % 3 === 1 ? "PE 복합소재" : "나일론·PE 혼합",
    sourceType: index % 2 === 0 ? "폐어망" : "폐통발·로프",
    sourceRegion: locations[index % locations.length],
    initialWeightKg: initialWeight.toFixed(2),
    finalWeightKg: finalWeight.toFixed(2),
    recyclingRate: recyclingRate.toFixed(2),
    verified: "true",
    verifiedAt: dateFor(index, 7),
    verificationAgency: index % 2 === 0 ? "한국해양자원순환협회" : "K-ESG 순환소재 인증원",
    esgCertifications: ["ISO 14001", "GRS", index % 3 === 0 ? "블루카본 파트너" : "해양폐기물 순환 인증"],
  };
});

await db.insert(recyclingProductsTable).values(products).onConflictDoNothing();
const storedProducts = await db.select().from(recyclingProductsTable);

const stages: InsertRecyclingStage[] = storedProducts.flatMap((product, productIndex) => {
  const initialWeight = Number(product.initialWeightKg);
  return stageNames.map((stageName, stageIndex) => {
    const progress = stageIndex / 7;
    const weight = Number((initialWeight * (1 - progress * (1 - Number(product.recyclingRate) / 100))).toFixed(2));
    return {
      productId: product.id,
      stageNumber: stageIndex + 1,
      stageName,
      date: dateFor(productIndex, stageIndex),
      location: locations[(productIndex + stageIndex) % locations.length],
      weightKg: weight.toFixed(2),
      batchNo: `B26-${String(productIndex + 1).padStart(3, "0")}-${String(stageIndex + 1).padStart(2, "0")}`,
      operator: operators[(productIndex + stageIndex) % operators.length],
      note:
        stageIndex === 0
          ? "어구 상태와 태그를 확인하고 중량을 계측했습니다."
          : stageIndex === 7
            ? "중량·성분 분석과 추적성 검토를 완료했습니다."
            : `${stageName} 공정 기준에 따라 검수했습니다.`,
    };
  });
});
await db.insert(recyclingStagesTable).values(stages).onConflictDoNothing();
process.exit(0);