import React, { useState, useEffect } from 'react';
import { 
  X, 
  Sparkles, 
  Plus, 
  Anchor, 
  MapPin, 
  Scale, 
  Layers, 
  AlertCircle, 
  QrCode, 
  Download, 
  CheckCircle2, 
  ArrowRight, 
  Calendar, 
  Building2, 
  User, 
  FileText,
  Clock,
  RotateCcw
} from 'lucide-react';
import QRCode from 'qrcode';
import { RecyclingItem } from '../types';

interface NewBatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddNewItem: (item: RecyclingItem, navigateToHistory?: boolean) => void;
  allItems: RecyclingItem[];
  onNavigateToHistory?: (lotNumber: string) => void;
}

export const NewBatchModal: React.FC<NewBatchModalProps> = ({
  isOpen,
  onClose,
  onAddNewItem,
  allItems,
  onNavigateToHistory,
}) => {
  // Helper to compute next LOT-2026-KR-XXXX
  const generateNextLotNumber = () => {
    const numbers = allItems
      .map((item) => {
        const match = item.lotNumber.match(/LOT-2026-KR-(\d+)/i);
        return match ? parseInt(match[1], 10) : 0;
      })
      .filter((num) => num > 0);
    const nextNum = numbers.length > 0 ? Math.max(...numbers) + 1 : 1;
    return `LOT-2026-KR-${String(nextNum).padStart(4, '0')}`;
  };

  // Form State
  const [lotNumber, setLotNumber] = useState('');
  const [productName, setProductName] = useState('해양 폐나일론 재생 친환경 편광 선글라스 TEST');
  const [gearType, setGearType] = useState('폐나일론 어망');
  const [collectionLocation, setCollectionLocation] = useState('강원도 강릉시');
  const [collectionDate, setCollectionDate] = useState('2026-08-31');
  const [weightKg, setWeightKg] = useState('100');
  
  // Optional Fields
  const [responsibleAgency, setResponsibleAgency] = useState('동해해양환경정화단 / 한국어촌어항공단 수거팀');
  const [inspectorName, setInspectorName] = useState('홍길동 선임검사원');
  const [batchNumber, setBatchNumber] = useState('');
  const [notes, setNotes] = useState('동해안 연안 침적 폐나일론 어망 실증 수거 및 1단계 계근 완료');

  // Success State & QR
  const [isSuccess, setIsSuccess] = useState(false);
  const [registeredItem, setRegisteredItem] = useState<RecyclingItem | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  // Initialize or reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      const newLot = generateNextLotNumber();
      setLotNumber(newLot);
      setBatchNumber(`BATCH-EC-${Math.floor(2000 + Math.random() * 8000)}`);
      setIsSuccess(false);
      setRegisteredItem(null);
      setQrDataUrl('');
    }
  }, [isOpen, allItems]);

  // Generate QR image when registeredItem is set
  useEffect(() => {
    if (registeredItem) {
      QRCode.toDataURL(registeredItem.lotNumber.trim(), {
        width: 360,
        margin: 2,
        color: {
          dark: '#0e7490', // Cyan 700
          light: '#ffffff',
        },
      })
        .then((url) => setQrDataUrl(url))
        .catch((err) => console.error('QR generation error:', err));
    }
  }, [registeredItem]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const weight = parseInt(weightKg, 10) || 100;
    const yieldKg = Math.round(weight * 0.77);
    const today = collectionDate || new Date().toISOString().split('T')[0];
    const finalLot = lotNumber.trim().toUpperCase() || generateNextLotNumber();
    const finalBatch = batchNumber.trim() || `BATCH-EC-${Math.floor(2000 + Math.random() * 8000)}`;

    const newItem: RecyclingItem = {
      lotNumber: finalLot,
      batchNumber: finalBatch,
      productId: `OCN-NEW-${Math.floor(100 + Math.random() * 900)}`,
      productName: productName.trim(),
      category: '친환경 라이프스타일 / 리사이클',
      thumbnailUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80',
      verificationStatus: 'IN_PROGRESS',
      verificationStatusLabel: '검증 대기 (1단계 수거 완료)',
      verificationScore: 20,
      verificationSummaryText: `${collectionLocation}에서 수거된 ${gearType}의 신규 LOT가 등록되었습니다. (1단계 수거 완료 / 2~6단계 대기)`,
      collectionLocation: collectionLocation.trim(),
      collectionDate: today,
      seaArea: `${collectionLocation} 연안 해역 (시연 구역)`,
      gearType: gearType.trim(),
      totalCollectedWeightKg: weight,
      finalProductYieldKg: yieldKg,
      carbonReductionKg: Math.round(weight * 2.2),
      energySavedKwh: Math.round(weight * 3.4),
      oceanWaterProtectedLiters: weight * 60,
      isDemoSample: true,
      dataCreatedAt: `${today} 09:30:00`,
      lastUpdatedAt: `${today} 10:00:00`,
      dataSource: '스마트 해양물류 수거 원장 DB (신규 등록 데이터)',
      evidenceStatus: '1단계 현장 수거 전표 등록 완료 / 후속 공정 대기',
      certStatusLabel: '인증 상태: 샘플 데이터 (공정 진행 중)',
      responsibleAgency: responsibleAgency.trim() || '한국어촌어항공단 수거 연계 모델',
      esgCalculationType: '표준 원단위 산정값',
      stages: [
        {
          id: 'COLLECTION',
          stepNumber: 1,
          name: '1단계: 해양 폐어구 인양 및 수거',
          koreanName: '수거',
          date: `${today} 09:30`,
          location: collectionLocation.trim(),
          operator: responsibleAgency.trim() || '해양환경수거사업단',
          facility: '수거 전용 바지선 1호',
          inputWeightKg: weight,
          outputWeightKg: weight,
          yieldRate: 100,
          status: 'COMPLETED',
          gearType: gearType.trim(),
          summary: `${weight.toLocaleString()}kg 폐어구 인양 및 항만 집하 수거 완료`,
          detailedNotes: notes.trim() || `${collectionLocation} 해역 인양 수거 및 계근 완료. 1차 세척 대기장 적치.`,
          inspectorName: inspectorName.trim() || '현장 수거 담당관',
          inspectionCertNo: `${finalLot}-COL-01`,
          verificationHash: '0x' + Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
          photos: ['https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=600&q=80'],
          keySpecs: [
            { label: '수거 중량', value: `${weight.toLocaleString()} kg` },
            { label: '어구 종류', value: gearType.trim() },
          ],
          evidenceTitle: '해상 인양 작업일지 및 현장 계근 전표',
          evidenceType: '계근전표 / 현장일지 (DEMO)',
          evidenceCount: 1,
          hasAttachment: true,
        },
        {
          id: 'SORTING',
          stepNumber: 2,
          name: '2단계: 재질 정밀 선별 및 파쇄',
          koreanName: '선별',
          date: `${today} 예정`,
          location: `${collectionLocation} 자원순환센터 (예정)`,
          operator: '(주)선별공정사 (배정 대기)',
          facility: 'NIR 광학 선별기 (대기)',
          inputWeightKg: weight,
          outputWeightKg: 0,
          yieldRate: 0,
          status: 'PENDING',
          gearType: '선별 대기',
          summary: '공정 대기 중 (재질별 광학 선별 및 파쇄 예정)',
          detailedNotes: '1단계 수거 완료 후 선별장 입고 대기 상태입니다.',
          inspectorName: '검사원 배정 대기',
          inspectionCertNo: '-',
          verificationHash: '-',
          photos: [],
          keySpecs: [{ label: '진행 상태', value: '공정 대기' }],
          evidenceTitle: '재질 선별 감리 보고서 (발급 대기)',
          evidenceType: '품질성적서',
          evidenceCount: 0,
          hasAttachment: false,
        },
        {
          id: 'WASHING',
          stepNumber: 3,
          name: '3단계: 친환경 초음파 염분 세척',
          koreanName: '세척',
          date: `${today} 예정`,
          location: '친환경 세척 플랜트 (예정)',
          operator: '(주)세척솔루션 (배정 대기)',
          facility: '초음파 세척 라인 (대기)',
          inputWeightKg: 0,
          outputWeightKg: 0,
          yieldRate: 0,
          status: 'PENDING',
          gearType: '세척 대기',
          summary: '공정 대기 중 (초음파 염분 탈염 세척 예정)',
          detailedNotes: '선별 완료 후 세척 플랜트 투입 예정입니다.',
          inspectorName: '연구원 배정 대기',
          inspectionCertNo: '-',
          verificationHash: '-',
          photos: [],
          keySpecs: [{ label: '진행 상태', value: '공정 대기' }],
          evidenceTitle: '초음파 세척 시험 분석서 (발급 대기)',
          evidenceType: '시험분석서',
          evidenceCount: 0,
          hasAttachment: false,
        },
        {
          id: 'RECYCLING',
          stepNumber: 4,
          name: '4단계: 재생 펠릿 원료화',
          koreanName: '재활용 원료화',
          date: `${today} 예정`,
          location: '소재 가공 공장 (예정)',
          operator: '(주)소재이노베이션 (배정 대기)',
          facility: '트윈스크루 압출 라인 (대기)',
          inputWeightKg: 0,
          outputWeightKg: 0,
          yieldRate: 0,
          status: 'PENDING',
          gearType: '원료화 대기',
          summary: '공정 대기 중 (재생 펠릿 압출 예정)',
          detailedNotes: '세척 공정 완료 후 GRS 인증 기준 펠릿화 예정입니다.',
          inspectorName: '품질책임자 배정 대기',
          inspectionCertNo: '-',
          verificationHash: '-',
          photos: [],
          keySpecs: [{ label: '진행 상태', value: '공정 대기' }],
          evidenceTitle: '재생 펠릿 공인 성적서 (발급 대기)',
          evidenceType: '공인성적서',
          evidenceCount: 0,
          hasAttachment: false,
        },
        {
          id: 'MANUFACTURING',
          stepNumber: 5,
          name: '5단계: 친환경 제품 사출 가공',
          koreanName: '제품 생산',
          date: `${today} 예정`,
          location: '스마트팩토리 (예정)',
          operator: '(주)제조파트너스 (배정 대기)',
          facility: '정밀 사출기 (대기)',
          inputWeightKg: 0,
          outputWeightKg: 0,
          yieldRate: 0,
          status: 'PENDING',
          gearType: '생산 대기',
          summary: '공정 대기 중 (완제품 정밀 사출 예정)',
          detailedNotes: '재생 펠릿 투입 후 제품 사출 성형 예정입니다.',
          inspectorName: '출하검사원 배정 대기',
          inspectionCertNo: '-',
          verificationHash: '-',
          photos: [],
          keySpecs: [{ label: '진행 상태', value: '공정 대기' }],
          evidenceTitle: '완제품 제조 품질 검사서 (발급 대기)',
          evidenceType: '출하검사서',
          evidenceCount: 0,
          hasAttachment: false,
        },
        {
          id: 'FINAL_PRODUCT',
          stepNumber: 6,
          name: '6단계: 최종 완제품 출고 및 QR 발행',
          koreanName: '최종 제품',
          date: `${today} 예정`,
          location: '바다순환 물류센터 (예정)',
          operator: '(주)바다순환커머스',
          facility: '스마트 태깅 라인 (대기)',
          inputWeightKg: 0,
          outputWeightKg: 0,
          yieldRate: 0,
          status: 'PENDING',
          gearType: '출고 대기',
          summary: '공정 대기 중 (품질 검수 및 정품 QR 부착 예정)',
          detailedNotes: '전 공정 완료 후 검증 서명 및 소비자 유통 예정입니다.',
          inspectorName: '검증관 배정 대기',
          inspectionCertNo: '-',
          verificationHash: '-',
          photos: [],
          keySpecs: [{ label: '진행 상태', value: '공정 대기' }],
          evidenceTitle: '최종 출하 성적서 및 QR 원장 발급서 (발급 대기)',
          evidenceType: '원장발급서',
          evidenceCount: 0,
          hasAttachment: false,
        },
      ],
      verificationChecklist: [
        {
          id: 'CHK-NEW-1',
          title: '수거 위치 및 어구 인양 GPS 일치',
          category: '수거검증',
          status: 'PASS',
          verifiedAt: today,
          verifier: responsibleAgency.trim() || '해양환경 수거 시스템 (시연)',
          isDemo: true,
        },
        {
          id: 'CHK-NEW-2',
          title: '선별 순도 및 초음파 세척 염분 검사',
          category: '공정검증',
          status: 'IN_PROGRESS',
          verifiedAt: today,
          verifier: '화학소재 시험연구원 연계 예정',
          isDemo: true,
        },
        {
          id: 'CHK-NEW-3',
          title: '친환경 리사이클 표준 규격 검증',
          category: '친환경인증',
          status: 'IN_PROGRESS',
          verifiedAt: today,
          verifier: '국제 친환경 표준 인증 연계 예정',
          isDemo: true,
        },
      ],
      finalProductDetails: {
        productName: productName.trim(),
        modelCode: `BC-NEW-${Math.floor(100 + Math.random() * 900)}`,
        category: '친환경 생활용품 / 리사이클',
        manufacturer: '(주)바다순환 파트너스 (예정)',
        materialComposition: `100% 해양 수거 ${gearType.trim()} 재생 플라스틱 (DEMO)`,
        releaseDate: `${today} 예정`,
        distributor: '바다순환 공식몰',
        ecoCertifications: ['인증 상태: 샘플 데이터 (공정 대기)', '실제 인증서 및 증빙자료 확인 필요'],
        certStatusNote: '실제 인증서 및 증빙자료 확인 필요',
        productImageUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80',
        productFeatures: [
          `${collectionLocation} 청정 바다 수거 폐어망 100% 업사이클링 (DEMO)`,
          '1단계 수거 완료 / 후속 공정 추적 진행 중',
        ],
      },
      blockchainCert: {
        txHash: '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
        blockNumber: 4899000 + Math.floor(Math.random() * 1000),
        timestamp: `${today} 09:30 UTC+9`,
        registeredAuthority: '스마트해양물류추적원 (프로토타입 시스템)',
        signatureStatus: 'PENDING_SIGNATURE',
        integrationStatus: '1단계 수거 등록 서명 완료 / 후속 공정 대기',
      },
    };

    // Save item in localStorage immediately
    try {
      const saved = localStorage.getItem('SEA_CYCLE_RECYCLING_ITEMS_V1');
      const existing = saved ? JSON.parse(saved) : [];
      const filtered = Array.isArray(existing) ? existing.filter((x: RecyclingItem) => x.lotNumber.toUpperCase() !== newItem.lotNumber.toUpperCase()) : [];
      localStorage.setItem('SEA_CYCLE_RECYCLING_ITEMS_V1', JSON.stringify([newItem, ...filtered]));
    } catch (e) {
      console.warn('Failed to save newItem directly to localStorage:', e);
    }

    // Save item in parent state
    onAddNewItem(newItem, false);
    setRegisteredItem(newItem);
    setIsSuccess(true);
  };

  const handleDownloadQR = () => {
    if (!qrDataUrl || !registeredItem) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `${registeredItem.lotNumber}_QR.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleGoToHistory = () => {
    if (registeredItem && onNavigateToHistory) {
      onNavigateToHistory(registeredItem.lotNumber);
    } else {
      onClose();
    }
  };

  const handleResetForAnother = () => {
    const nextLot = generateNextLotNumber();
    setLotNumber(nextLot);
    setBatchNumber(`BATCH-EC-${Math.floor(2000 + Math.random() * 8000)}`);
    setIsSuccess(false);
    setRegisteredItem(null);
    setQrDataUrl('');
  };

  return (
    <div id="new-batch-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-bold">
              {isSuccess ? '신규 LOT 등록 및 QR 코드 생성 완료' : '신규 폐어구 수거 LOT 등록'}
            </h3>
          </div>
          <button 
            id="new-batch-close-btn"
            onClick={onClose} 
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="overflow-y-auto flex-1 p-5 sm:p-6">
          
          {isSuccess && registeredItem ? (
            /* ─────────────────────────────────────────────────────────────
               SUCCESS / QR GENERATED VIEW
               ───────────────────────────────────────────────────────────── */
            <div id="new-batch-success-view" className="flex flex-col items-center text-center space-y-4 animate-fade-in">
              
              {/* Success Badge */}
              <div className="w-12 h-12 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-sm">
                <CheckCircle2 className="w-7 h-7" />
              </div>

              <div>
                <h4 className="text-lg font-black text-slate-900">신규 LOT 정상 등록 및 QR 발행 완료</h4>
                <p className="text-xs text-slate-500 mt-1">
                  1단계(수거)가 완료되었으며 전용 식별 QR코드가 자동 생성되었습니다.
                </p>
              </div>

              {/* QR Box */}
              <div className="p-4 bg-white border-2 border-cyan-600/30 rounded-2xl shadow-md flex flex-col items-center">
                {qrDataUrl ? (
                  <img
                    id="new-lot-generated-qr-image"
                    src={qrDataUrl}
                    alt={`QR Code for ${registeredItem.lotNumber}`}
                    className="w-48 h-48 sm:w-56 sm:h-56 object-contain"
                  />
                ) : (
                  <div className="w-48 h-48 flex items-center justify-center text-slate-400">
                    <Clock className="w-8 h-8 animate-spin" />
                  </div>
                )}
                
                <div className="mt-3 pt-3 border-t border-slate-100 w-full">
                  <span className="inline-block px-3 py-1 bg-cyan-50 text-cyan-900 font-mono font-black text-sm rounded-lg border border-cyan-200">
                    {registeredItem.lotNumber}
                  </span>
                  <p className="text-xs font-bold text-slate-800 mt-1.5 line-clamp-1">{registeredItem.productName}</p>
                  <p className="text-[11px] text-slate-500">
                    {registeredItem.collectionLocation} · {registeredItem.totalCollectedWeightKg}kg · 1단계 완료
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="w-full space-y-2.5 pt-2">
                <button
                  id="new-lot-qr-download-btn"
                  type="button"
                  onClick={handleDownloadQR}
                  className="w-full py-3 bg-cyan-600 hover:bg-cyan-700 active:bg-cyan-800 text-white font-bold rounded-xl shadow-md flex items-center justify-center gap-2 text-sm transition-all min-h-[44px]"
                >
                  <Download className="w-4 h-4" />
                  <span>QR 다운로드 ({registeredItem.lotNumber}_QR.png)</span>
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    id="new-lot-history-view-btn"
                    type="button"
                    onClick={handleGoToHistory}
                    className="py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 min-h-[44px] transition-colors"
                  >
                    <span>이력 조회 바로가기</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    id="new-lot-register-another-btn"
                    type="button"
                    onClick={handleResetForAnother}
                    className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 min-h-[44px] border border-slate-300 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>신규 등록 계속하기</span>
                  </button>
                </div>
              </div>

            </div>
          ) : (
            /* ─────────────────────────────────────────────────────────────
               LOT REGISTRATION FORM VIEW
               ───────────────────────────────────────────────────────────── */
            <form onSubmit={handleSubmit} className="space-y-4 text-xs sm:text-sm">
              
              {/* Notice Banner */}
              <div className="bg-cyan-50/80 p-3 rounded-2xl border border-cyan-200 flex items-start gap-2.5 text-xs text-cyan-900">
                <AlertCircle className="w-4 h-4 text-cyan-600 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <p className="font-bold text-cyan-950">신규 폐어구 수거 등록 가이드</p>
                  <p className="text-[11px] text-cyan-800 mt-0.5">
                    등록 시 <strong>1단계(수거 완료)</strong> 상태로 저장되며, 2~6단계는 공정 대기로 초기화되고 전용 <strong>QR 코드가 자동 생성</strong>됩니다.
                  </p>
                </div>
              </div>

              {/* 1. 자동 생성 LOT 번호 */}
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between mb-1">
                  <label className="font-bold text-slate-800 flex items-center gap-1.5 text-xs">
                    <QrCode className="w-3.5 h-3.5 text-cyan-600" />
                    <span>자동 생성 LOT 번호</span>
                  </label>
                  <span className="text-[10px] font-bold text-cyan-700 bg-cyan-100/80 px-2 py-0.5 rounded-full border border-cyan-300/60">
                    시스템 자동 채번
                  </span>
                </div>
                <input
                  id="new-lot-number-input"
                  type="text"
                  value={lotNumber}
                  onChange={(e) => setLotNumber(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-300 font-mono font-black text-sm text-cyan-900 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 shadow-inner"
                />
              </div>

              {/* 2. 필수 입력 항목 */}
              <div className="space-y-3">
                <p className="text-xs font-black text-slate-900 flex items-center gap-1 border-b border-slate-100 pb-1">
                  <span className="w-1.5 h-3 bg-cyan-600 rounded-xs"></span>
                  <span>필수 입력 정보</span>
                </p>

                <div>
                  <label className="block font-bold text-slate-700 mb-1 text-xs">
                    최종 생산 예정 제품명 <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="new-product-name-input"
                    type="text"
                    value={productName}
                    onChange={(e) => setProductName(e.target.value)}
                    required
                    placeholder="예: 해양 폐나일론 재생 친환경 편광 선글라스 TEST"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 text-xs sm:text-sm font-medium"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1 text-xs">
                      폐어구 종류 <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="new-gear-type-input"
                      type="text"
                      value={gearType}
                      onChange={(e) => setGearType(e.target.value)}
                      required
                      placeholder="예: 폐나일론 어망, 폐통발, 폐PE 로프"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 text-xs font-medium"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1 text-xs">
                      수거 지역 / 해역 <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="new-collection-location-input"
                      type="text"
                      value={collectionLocation}
                      onChange={(e) => setCollectionLocation(e.target.value)}
                      required
                      placeholder="예: 강원도 강릉시, 제주 한림항"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 text-xs font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1 text-xs">
                      수거 날짜 <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="new-collection-date-input"
                      type="date"
                      value={collectionDate}
                      onChange={(e) => setCollectionDate(e.target.value)}
                      required
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-cyan-500 text-xs font-medium"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1 text-xs">
                      수거 중량 (kg) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="new-weight-input"
                      type="number"
                      value={weightKg}
                      onChange={(e) => setWeightKg(e.target.value)}
                      required
                      min="1"
                      placeholder="100"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-slate-900 focus:ring-2 focus:ring-cyan-500 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* 3. 선택 입력 항목 */}
              <div className="space-y-3 pt-2">
                <p className="text-xs font-black text-slate-600 flex items-center gap-1 border-b border-slate-100 pb-1">
                  <span className="w-1.5 h-3 bg-slate-400 rounded-xs"></span>
                  <span>선택 입력 정보</span>
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1 text-xs">수거 업체 / 기관</label>
                    <input
                      id="new-responsible-agency-input"
                      type="text"
                      value={responsibleAgency}
                      onChange={(e) => setResponsibleAgency(e.target.value)}
                      placeholder="예: 한국어촌어항공단 수거팀"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-700 focus:ring-2 focus:ring-cyan-500 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-600 mb-1 text-xs">담당자 (검사역)</label>
                    <input
                      id="new-inspector-name-input"
                      type="text"
                      value={inspectorName}
                      onChange={(e) => setInspectorName(e.target.value)}
                      placeholder="예: 홍길동 선임검사원"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-slate-700 focus:ring-2 focus:ring-cyan-500 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1 text-xs">BATCH 번호</label>
                  <input
                    id="new-batch-number-input"
                    type="text"
                    value={batchNumber}
                    onChange={(e) => setBatchNumber(e.target.value)}
                    placeholder="BATCH-EC-XXXX"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono text-xs text-slate-700 focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1 text-xs">수거 현장 메모</label>
                  <textarea
                    id="new-notes-input"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="수거 위치 특이사항 및 현장 확인 내용 입력"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs text-slate-700 focus:ring-2 focus:ring-cyan-500 resize-none"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="pt-3 flex gap-3">
                <button
                  id="new-batch-cancel-btn"
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 rounded-xl border border-slate-300 font-bold text-slate-600 hover:bg-slate-50 min-h-[44px] transition-colors"
                >
                  취소
                </button>
                <button
                  id="new-batch-submit-btn"
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-700 active:bg-cyan-800 text-white font-bold shadow-md min-h-[44px] transition-all flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>신규 LOT 등록 및 QR 생성</span>
                </button>
              </div>

            </form>
          )}

        </div>

      </div>
    </div>
  );
};
