import React, { useState } from 'react';
import { 
  X, 
  FileText, 
  Download, 
  Printer, 
  CheckCircle2, 
  MapPin, 
  Building2, 
  Scale, 
  Layers, 
  Droplets, 
  Cpu, 
  Factory, 
  PackageCheck, 
  Anchor, 
  ShieldCheck, 
  AlertCircle, 
  FileCheck, 
  FileSpreadsheet, 
  ExternalLink,
  Lock,
  ChevronRight,
  Info
} from 'lucide-react';
import { RecyclingItem, ProcessStage, ProcessStageId } from '../types';

interface EvidenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: RecyclingItem;
  initialStageId?: ProcessStageId;
}

export const EvidenceModal: React.FC<EvidenceModalProps> = ({
  isOpen,
  onClose,
  item,
  initialStageId = 'COLLECTION',
}) => {
  const [selectedStageId, setSelectedStageId] = useState<ProcessStageId>(initialStageId);

  // Sync selected stage if initialStageId changes
  React.useEffect(() => {
    if (initialStageId) {
      setSelectedStageId(initialStageId);
    }
  }, [initialStageId, isOpen]);

  if (!isOpen) return null;

  const currentStage = item.stages.find((s) => s.id === selectedStageId) || item.stages[0];

  const getStageIcon = (id: ProcessStageId) => {
    switch (id) {
      case 'COLLECTION': return Anchor;
      case 'SORTING': return Layers;
      case 'WASHING': return Droplets;
      case 'RECYCLING': return Cpu;
      case 'MANUFACTURING': return Factory;
      case 'FINAL_PRODUCT': return PackageCheck;
    }
  };

  return (
    <div id="evidence-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        
        {/* Top Header */}
        <div className="bg-slate-900 px-5 sm:px-7 py-4 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-600/30 border border-cyan-500/40 flex items-center justify-center text-cyan-300">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300">
                  {item.lotNumber}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30 uppercase">
                  DEMO / SAMPLE EVIDENCE
                </span>
              </div>
              <h3 className="text-base sm:text-lg font-bold text-white mt-0.5">
                전주기 공정별 공인 증빙자료 및 현장 성적서 검측 시스템
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              title="증빙자료 인쇄"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
              title="닫기"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Demo Notice Banner */}
        <div className="bg-amber-50 border-b border-amber-200 px-5 sm:px-7 py-2.5 flex items-start gap-2.5 text-xs text-amber-900">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="leading-tight">
            <strong>[DEMO / SAMPLE DATA 안내]</strong> 본 증빙자료는 사업 제안 및 프로토타입 시연을 위해 구성된 표준 실증 양식 샘플입니다. 실제 서비스 가동 시에는 공인 시험기관(KTR, KATRI 등) 발급 정식 성적서 원본 및 감리 전표 PDF가 시스템과 실시간 API로 연동됩니다.
          </p>
        </div>

        {/* Modal Body Container with 6-stage tabs & detailed viewer */}
        <div className="flex-1 overflow-y-auto flex flex-col md:flex-row">
          
          {/* Left Stage Selector Sidebar */}
          <div className="w-full md:w-64 bg-slate-50 border-r border-slate-200 p-3 sm:p-4 space-y-1.5 shrink-0">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block px-2 mb-2">
              공정 단계 선택 (6단계)
            </span>

            {item.stages.map((st) => {
              const isSelected = selectedStageId === st.id;
              const Icon = getStageIcon(st.id);
              return (
                <button
                  key={st.id}
                  id={`evidence-tab-${st.id}`}
                  onClick={() => setSelectedStageId(st.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl text-left transition-all text-xs font-bold ${
                    isSelected
                      ? 'bg-slate-900 text-white shadow-sm ring-1 ring-slate-900'
                      : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/80'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center ${
                      isSelected ? 'bg-cyan-500 text-slate-950 font-black' : 'bg-slate-100 text-slate-600'
                    }`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <span className="block">{st.koreanName}</span>
                      <span className={`text-[10px] font-normal ${isSelected ? 'text-slate-300' : 'text-slate-400'}`}>
                        STEP 0{st.stepNumber}
                      </span>
                    </div>
                  </div>

                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                    isSelected ? 'bg-slate-800 text-cyan-300' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {st.evidenceCount || 2}건
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Main Evidence Canvas */}
          <div className="flex-1 p-5 sm:p-7 space-y-6 overflow-y-auto bg-white">
            
            {/* Stage Title and Status Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-xs font-mono font-bold">
                    STEP 0{currentStage.stepNumber} 증빙 내역
                  </span>
                  <span className="text-xs text-slate-500 font-mono">
                    {currentStage.date}
                  </span>
                </div>
                <h4 className="text-lg sm:text-xl font-black text-slate-900 mt-1">
                  {currentStage.name}
                </h4>
                <p className="text-xs text-slate-600 mt-0.5">
                  {currentStage.evidenceTitle || '정밀 공정 검측 및 실사 증빙 자료'}
                </p>
              </div>

              <div className="flex flex-col sm:items-end gap-1 shrink-0">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  증빙 등록 완료 (DEMO)
                </span>
                <span className="text-[11px] font-mono text-slate-500">
                  성적서 번호: {currentStage.inspectionCertNo || 'KOEM-2025-EVD-01'}
                </span>
              </div>
            </div>

            {/* Evidence Metadata 4-Box Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-400 font-bold block mb-1">증빙 자료 유형</span>
                <span className="font-bold text-slate-800">{currentStage.evidenceType || '공정 감리 성적서'}</span>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-400 font-bold block mb-1">검증 책임자/기관</span>
                <span className="font-bold text-slate-800">{currentStage.inspectorName || '공정 감리관'}</span>
                <span className="text-[10px] text-slate-500 block">{currentStage.operator}</span>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-400 font-bold block mb-1">증빙 첨부 상태</span>
                <span className="font-bold text-emerald-700 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  정상 첨부 ({currentStage.evidenceCount || 2}건 확인)
                </span>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <span className="text-[10px] text-slate-400 font-bold block mb-1">실제 인증서 상태</span>
                <span className="font-bold text-amber-800">
                  샘플 데이터 (실제 확인 필요)
                </span>
              </div>
            </div>

            {/* Attached Documents List */}
            <div>
              <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <FileSpreadsheet className="w-4 h-4 text-cyan-600" />
                <span>첨부된 공식 증빙 서류 및 시험 성적서 목록</span>
              </h5>

              <div className="space-y-2.5">
                {/* 1. Primary Inspection Certificate */}
                <div className="p-3.5 rounded-xl border border-slate-200 bg-white hover:border-slate-300 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-cyan-50 border border-cyan-200 flex items-center justify-center text-cyan-700 shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          {currentStage.koreanName} 공정 품질 및 실사 검측 성적서 (공식 서식)
                        </span>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                          PDF 원본
                        </span>
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                          샘플
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        문서번호: {currentStage.inspectionCertNo} · 발급처: {currentStage.operator} · 일시: {currentStage.date}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
                    <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      등록 확인필
                    </span>
                  </div>
                </div>

                {/* 2. Measured Technical Specs Certificate */}
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">
                      {currentStage.koreanName} 단계 실측 수치 및 시험 성적 규격서
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      TEST-DATA-REF-#{currentStage.stepNumber}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 text-xs">
                    {currentStage.keySpecs.map((spec, sIdx) => (
                      <div key={sIdx} className="bg-white p-2.5 rounded-lg border border-slate-200">
                        <span className="text-[10px] text-slate-400 font-bold block">{spec.label}</span>
                        <span className="text-xs font-bold text-slate-900 mt-0.5 block">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Detailed Audit Log */}
                <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 text-xs">
                  <span className="font-bold text-slate-700 block mb-1">현장 감리관 소견 및 검측 일지:</span>
                  <p className="text-slate-600 leading-relaxed">
                    {currentStage.detailedNotes}
                  </p>
                </div>
              </div>
            </div>

            {/* Attached Photos Archive */}
            {currentStage.photos && currentStage.photos.length > 0 && (
              <div>
                <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                  현장 실사 포토 아카이브 (현장 촬영본)
                </h5>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {currentStage.photos.map((img, pIdx) => (
                    <div key={pIdx} className="group relative rounded-xl overflow-hidden border border-slate-200 aspect-video">
                      <img
                        src={img}
                        alt={`${currentStage.koreanName} 증빙 사진 ${pIdx + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-2">
                        <div className="text-[10px] text-white">
                          <span className="font-bold block">현장 실측 증빙 #{pIdx + 1}</span>
                          <span className="text-slate-300 text-[9px] font-mono">{currentStage.date}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Blockchain Hash Footer */}
            <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500 bg-slate-50 p-3 rounded-xl">
              <div className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-cyan-600 shrink-0" />
                <span className="font-mono text-[11px] truncate max-w-sm">
                  증빙 데이터 원장 해시: <strong>{currentStage.verificationHash}</strong>
                </span>
              </div>
              <span className="text-emerald-700 font-bold flex items-center gap-1 shrink-0">
                <CheckCircle2 className="w-3.5 h-3.5" />
                데이터 무결성 검증 (DEMO)
              </span>
            </div>

          </div>

        </div>

        {/* Modal Bottom Footer */}
        <div className="bg-slate-100 px-5 sm:px-7 py-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <span className="text-slate-500">
            데이터 출처: {item.dataSource} · 최종 업데이트: {item.lastUpdatedAt}
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-colors self-end sm:self-auto"
          >
            확인 및 닫기
          </button>
        </div>

      </div>
    </div>
  );
};
