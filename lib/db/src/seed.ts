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
    productLot: `PROD-2026-${String(productNumber).padStart(3, "0")}`,
    materialBatch: `REC-2026-${String(520 + productNumber).padStart(4, "0")}`,
    initialWeightKg: initialWeight.toFixed(2),
    finalWeightKg: finalWeight.toFixed(2),
    recyclingRate: recyclingRate.toFixed(2),
    verified: "true",
    verificationStatus: "verified",
    verifiedAt: dateFor(index, 7),
    verificationAgency: index % 2 === 0 ? "한국해양자원순환협회" : "K-ESG 순환소재 인증원",
    verificationMessage: "전주기 이력이 정상적으로 연결되었습니다.",
    missingItems: [],
    anomalyStage: null,
    anomalyMessage: null,
    esgCertifications: ["ISO 14001", "GRS", index % 3 === 0 ? "블루카본 파트너" : "해양폐기물 순환 인증"],
  };
});

await db.insert(recyclingProductsTable).values(products).onConflictDoNothing();
const demoProducts: InsertRecyclingProduct[] = [
  {
    qrCode: "WNET-2026-000001",
    productName: "해양 회수 나일론 원사",
    material: "폐어구 재생원료",
    sourceType: "폐어망",
    sourceRegion: "경남 통영항",
    productLot: "PROD-2026-001",
    materialBatch: "REC-2026-0520",
    initialWeightKg: "520.00",
    finalWeightKg: "364.00",
    recyclingRate: "70.00",
    verified: "true",
    verificationStatus: "verified",
    verifiedAt: "2026-06-05",
    verificationAgency: "바다순환 검증센터",
    verificationMessage: "이 제품의 전주기 이력이 정상적으로 연결되었습니다.",
    missingItems: [],
    anomalyStage: null,
    anomalyMessage: null,
    esgCertifications: ["GRS", "ISO 14001", "DEMO"],
  },
  {
    qrCode: "WNET-2026-000002",
    productName: "순환 플라스틱 부표 소재",
    material: "폐부표 재생원료",
    sourceType: "폐통발·로프",
    sourceRegion: "부산 감천항",
    productLot: "PROD-2026-002",
    materialBatch: "REC-2026-0521",
    initialWeightKg: "310.00",
    finalWeightKg: "232.50",
    recyclingRate: "75.00",
    verified: "true",
    verificationStatus: "verified",
    verifiedAt: "2026-06-06",
    verificationAgency: "바다순환 검증센터",
    verificationMessage: "이 제품의 전주기 이력이 정상적으로 연결되었습니다.",
    missingItems: [],
    anomalyStage: null,
    anomalyMessage: null,
    esgCertifications: ["GRS", "DEMO"],
  },
  {
    qrCode: "WNET-2026-000003",
    productName: "재생 나일론 시트 원료",
    material: "폐어구 재생원료",
    sourceType: "폐어망",
    sourceRegion: "제주 서귀포항",
    productLot: "PROD-2026-003",
    materialBatch: "REC-2026-0522",
    initialWeightKg: "440.00",
    finalWeightKg: "296.00",
    recyclingRate: "67.27",
    verified: "false",
    verificationStatus: "hold",
    verifiedAt: "2026-06-07",
    verificationAgency: "바다순환 검증센터",
    verificationMessage: "데이터 검증 과정에서 세척 이력이 누락되었습니다.",
    missingItems: ["세척 이력"],
    anomalyStage: null,
    anomalyMessage: null,
    esgCertifications: ["DEMO"],
  },
  {
    qrCode: "WNET-2026-000004",
    productName: "해양 복합소재 펠릿",
    material: "나일론·PE 혼합",
    sourceType: "폐통발·로프",
    sourceRegion: "경남 통영항",
    productLot: "PROD-2026-004",
    materialBatch: "REC-2026-0523",
    initialWeightKg: "500.00",
    finalWeightKg: "350.00",
    recyclingRate: "70.00",
    verified: "false",
    verificationStatus: "hold",
    verifiedAt: "2026-06-08",
    verificationAgency: "바다순환 검증센터",
    verificationMessage: "수거량과 선별 후량이 일치하지 않아 확인이 필요합니다.",
    missingItems: [],
    anomalyStage: "③ SORT / 선별",
    anomalyMessage: "수거량 500kg보다 선별 후량 550kg이 크게 기록되었습니다.",
    esgCertifications: ["DEMO"],
  },
  {
    qrCode: "WNET-2026-000005",
    productName: "미완료 해양 재생원료",
    material: "폐어구 재생원료",
    sourceType: "폐어망",
    sourceRegion: "여수 해양순환센터",
    productLot: "PROD-2026-005",
    materialBatch: "",
    initialWeightKg: "280.00",
    finalWeightKg: "0.00",
    recyclingRate: "0.00",
    verified: "false",
    verificationStatus: "unverified",
    verifiedAt: "2026-06-09",
    verificationAgency: "바다순환 검증센터",
    verificationMessage: "현재 등록된 전주기 이력이 충분하지 않습니다.",
    missingItems: ["운반 이력", "세척 이력", "재생원료 Batch"],
    anomalyStage: null,
    anomalyMessage: null,
    esgCertifications: ["PROTOTYPE"],
  },
];
await db.insert(recyclingProductsTable).values(demoProducts).onConflictDoNothing();
const storedProducts = await db.select().from(recyclingProductsTable);

const demoStageOverrides: Record<string, Partial<InsertRecyclingStage>[]> = {
  "WNET-2026-000001": [],
  "WNET-2026-000002": [],
  "WNET-2026-000003": [{ stageNumber: 3, stageName: "선별" }],
  "WNET-2026-000004": [
    { stageNumber: 1, weightKg: "500.00" },
    { stageNumber: 3, weightKg: "550.00" },
  ],
  "WNET-2026-000005": [],
};
const stages: InsertRecyclingStage[] = storedProducts.flatMap((product, productIndex) => {
  const isDemo = product.qrCode.startsWith("WNET-2026-");
  const demoNumber = Number(product.qrCode.slice(-3));
  const stageCount = product.qrCode === "WNET-2026-000003" ? 7 : product.qrCode === "WNET-2026-000005" ? 4 : 8;
  const initialWeight = Number(product.initialWeightKg);
  return stageNames.slice(0, stageCount).map((stageName, stageIndex) => {
    const progress = stageIndex / 7;
    const weight = Number((initialWeight * (1 - progress * (1 - Number(product.recyclingRate) / 100))).toFixed(2));
    const override = demoStageOverrides[product.qrCode]?.find((item) => item.stageNumber === stageIndex + 1);
    return {
      productId: product.id,
      stageNumber: stageIndex + 1,
      stageName: override?.stageName ?? stageName,
      date: isDemo ? `2026-06-${String(5 + stageIndex).padStart(2, "0")}` : dateFor(productIndex, stageIndex),
      location: isDemo ? "경남 통영항" : locations[(productIndex + stageIndex) % locations.length],
      weightKg: override?.weightKg ?? weight.toFixed(2),
      batchNo: product.qrCode === "WNET-2026-000005" && stageIndex === 2 ? "" : `B26-${String(productIndex + 1).padStart(3, "0")}-${String(stageIndex + 1).padStart(2, "0")}`,
      operator: isDemo ? "바다순환 실증팀" : operators[(productIndex + stageIndex) % operators.length],
      note:
        product.qrCode === "WNET-2026-000004" && stageIndex === 2
          ? "수거량 500kg 대비 선별 후량 550kg이 기록되어 검증 보류되었습니다."
          : stageIndex === 0
          ? "어구 상태와 태그를 확인하고 중량을 계측했습니다."
          : stageIndex === 7
            ? "중량·성분 분석과 추적성 검토를 완료했습니다."
            : `${stageName} 공정 기준에 따라 검수했습니다.`,
    };
  });
});
await db.insert(recyclingStagesTable).values(stages).onConflictDoNothing();
process.exit(0);