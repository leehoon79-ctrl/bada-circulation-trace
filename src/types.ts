export type VerificationStatus = 'VERIFIED' | 'IN_PROGRESS' | 'NEEDS_CHECK';

export type ProcessStageId = 
  | 'COLLECTION'     // 1. 수거
  | 'SORTING'        // 2. 선별
  | 'WASHING'        // 3. 세척
  | 'RECYCLING'      // 4. 재활용 원료화
  | 'MANUFACTURING'  // 5. 제품 생산
  | 'FINAL_PRODUCT'; // 6. 최종 제품

export interface StageDetailField {
  label: string;
  value: string;
  badge?: string;
}

export interface StageEvidenceItem {
  name: string;
  category: string;
  docNumber: string;
  issuedBy: string;
  issuedDate: string;
  status: 'REGISTERED' | 'REVIEWING' | 'PENDING';
  fileType: 'PDF' | 'IMAGE' | 'GPS_LOG' | 'DATA_SHEET';
  previewText?: string;
  isDemoSample: boolean;
}

export interface ProcessStage {
  id: ProcessStageId;
  stepNumber: number;
  name: string;
  koreanName: string;
  date: string;
  location: string;
  operator: string;
  facility: string;
  inputWeightKg?: number;
  outputWeightKg?: number;
  yieldRate?: number;
  status: 'COMPLETED' | 'IN_PROGRESS' | 'PENDING' | 'WARNING';
  gearType?: string;
  summary: string;
  detailedNotes: string;
  inspectorName?: string;
  inspectionCertNo?: string;
  verificationHash: string;
  photos: string[];
  keySpecs: StageDetailField[];
  
  // Enhanced Evidence & Service Data
  evidenceTitle: string;
  evidenceType: string;
  evidenceCount: number;
  hasAttachment: boolean;
  evidenceItems?: StageEvidenceItem[];
}

export interface FinalProductDetails {
  productName: string;
  modelCode: string;
  category: string;
  manufacturer: string;
  materialComposition: string;
  releaseDate: string;
  distributor: string;
  ecoCertifications: string[];
  productImageUrl: string;
  productFeatures: string[];
  certStatusNote: string;
}

export interface VerificationCheckItem {
  id: string;
  title: string;
  description?: string;
  category: '수거검증' | '공정검증' | '성분시험' | '친환경인증';
  status: 'PASS' | 'IN_PROGRESS' | 'FAIL';
  verifiedAt: string;
  verifier: string;
  docNumber?: string;
  certRequirementNote?: string;
  isDemo: boolean;
}

export interface RecyclingItem {
  lotNumber: string;
  batchNumber: string;
  productId: string;
  productName: string;
  category: string;
  thumbnailUrl: string;
  verificationStatus: VerificationStatus;
  verificationStatusLabel: string;
  verificationScore: number; // 0-100%
  verificationSummaryText: string;
  
  // Real Service Metadata
  isDemoSample: boolean;
  dataCreatedAt: string;
  lastUpdatedAt: string;
  dataSource: string;
  evidenceStatus: string;
  certStatusLabel: string;
  responsibleAgency: string;
  esgCalculationType: '실측 산정값' | '표준 원단위 산정값' | '샘플 시뮬레이션값';
  
  // High-level summary
  collectionLocation: string;
  collectionDate: string;
  seaArea: string;
  gearType: string;
  totalCollectedWeightKg: number;
  finalProductYieldKg: number;
  carbonReductionKg: number;
  energySavedKwh: number;
  oceanWaterProtectedLiters: number;
  
  // Full 6 stages
  stages: ProcessStage[];
  
  // Verification Checklist
  verificationChecklist: VerificationCheckItem[];
  
  // Final Product
  finalProductDetails: FinalProductDetails;
  
  // Digital Signature
  blockchainCert: {
    txHash: string;
    blockNumber: number;
    timestamp: string;
    registeredAuthority: string;
    signatureStatus: 'VERIFIED_SIGNATURE' | 'PENDING_SIGNATURE' | 'INCOMPLETE';
    integrationStatus: string;
  };
}

export type ActiveTab = 'main' | 'scan' | 'history' | 'tracking' | 'verification' | 'details';
export type NavTab = ActiveTab;
