import React, { useState } from 'react';
import { 
  Anchor, 
  Layers, 
  Droplets, 
  Cpu, 
  Factory, 
  PackageCheck, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  ArrowRight, 
  ChevronDown, 
  ChevronUp, 
  MapPin, 
  Building2, 
  Scale, 
  ShieldCheck, 
  Sparkles,
  FileCheck2,
  FileText,
  Calendar,
  Compass,
  Check,
  Award,
  ArrowUpRight,
  TrendingUp,
  Tag,
  RefreshCw
} from 'lucide-react';
import { RecyclingItem, ProcessStage, ProcessStageId, NavTab } from '../types';

interface TrackingTimelineProps {
  item: RecyclingItem;
  allItems?: RecyclingItem[];
  onSelectItem?: (item: RecyclingItem) => void;
  onSelectTab?: (tab: NavTab) => void;
  onOpenEvidence?: (stageId?: ProcessStageId) => void;
  onOpenCertificate?: () => void;
}

export const TrackingTimeline: React.FC<TrackingTimelineProps> = ({
  item,
  allItems = [],
  onSelectItem,
  onSelectTab,
  onOpenEvidence,
  onOpenCertificate,
}) => {
  const [selectedStageId, setSelectedStageId] = useState<ProcessStageId>('COLLECTION');
  
  // All 6 stages open by default for comprehensive audit review
  const [expandedStages, setExpandedStages] = useState<Record<string, boolean>>({
    COLLECTION: true,
    SORTING: true,
    WASHING: true,
    RECYCLING: true,
    MANUFACTURING: true,
    FINAL_PRODUCT: true,
  });

  const toggleExpand = (id: string) => {
    setExpandedStages(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleAllStages = (expand: boolean) => {
    setExpandedStages({
      COLLECTION: expand,
      SORTING: expand,
      WASHING: expand,
      RECYCLING: expand,
      MANUFACTURING: expand,
      FINAL_PRODUCT: expand,
    });
  };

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

  // Status mapping strictly adhering to prompt:
  // 완료 → 초록색
  // 진행 중 → 파란색
  // 확인 필요 → 주황색
  // 미등록 (대기) → 회색
  const getStatusBadge = (status: ProcessStage['status']) => {
    switch (status) {
      case 'COMPLETED':
        return {
          badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-300',
          dotClass: 'bg-emerald-500',
          iconColor: 'text-emerald-600',
          label: '완료',
          icon: CheckCircle2,
        };
      case 'IN_PROGRESS':
        return {
          badgeClass: 'bg-blue-50 text-blue-800 border-blue-300',
          dotClass: 'bg-blue-500 animate-pulse',
          iconColor: 'text-blue-600',
          label: '진행 중',
          icon: Clock,
        };
      case 'WARNING':
        return {
          badgeClass: 'bg-amber-50 text-amber-900 border-amber-300',
          dotClass: 'bg-amber-500',
          iconColor: 'text-amber-600',
          label: '확인 필요',
          icon: AlertTriangle,
        };
      case 'PENDING':
      default:
        return {
          badgeClass: 'bg-slate-100 text-slate-600 border-slate-300',
          dotClass: 'bg-slate-400',
          iconColor: 'text-slate-500',
          label: '미등록',
          icon: Clock,
        };
    }
  };

  // Calculations for circulation summary
  const completedStagesCount = item.stages.filter(s => s.status === 'COMPLETED').length;
  const progressPercent = Math.round((completedStagesCount / item.stages.length) * 100);
  const resourceYieldRate = item.totalCollectedWeightKg > 0 
    ? Math.round((item.finalProductYieldKg / item.totalCollectedWeightKg) * 100) 
    : 0;
  const totalEvidenceCount = item.stages.reduce((acc, s) => acc + (s.evidenceCount || 2), 0);

  return (
    <div id="tracking-timeline-container" className="space-y-6">
      
      {/* 1. Header & LOT Identification Bar */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-5 border-b border-slate-100">
          
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-cyan-100 text-cyan-800">
                추적 (타임라인)
              </span>
              <span className="text-xs font-mono font-black text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200">
                {item.lotNumber}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 uppercase">
                DEMO / SAMPLE DATA
              </span>
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                폐어구 6단계 전주기 자원순환 타임라인
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                수거부터 선별, 세척, 원료화, 제조, 최종 제품 출고까지 각 공정의 실시간 데이터와 실사 증빙을 추적합니다.
              </p>
            </div>
          </div>

          {/* Quick LOT Switcher & Master Evidence Action */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            {allItems.length > 1 && onSelectItem && (
              <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 text-xs">
                <span className="text-[11px] font-bold text-slate-500 shrink-0">LOT 전환:</span>
                <select
                  aria-label="추적 대상 LOT 선택"
                  value={item.lotNumber}
                  onChange={(e) => {
                    const found = allItems.find(i => i.lotNumber === e.target.value);
                    if (found) onSelectItem(found);
                  }}
                  className="bg-white text-slate-800 font-mono font-bold text-xs px-2 py-1 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                >
                  {allItems.map(lot => (
                    <option key={lot.lotNumber} value={lot.lotNumber}>
                      {lot.lotNumber} ({lot.productName.slice(0, 18)}...)
                    </option>
                  ))}
                </select>
              </div>
            )}

            {onOpenEvidence && (
              <button
                id="btn-open-all-evidence"
                onClick={() => onOpenEvidence(selectedStageId)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all shadow-xs shrink-0 min-h-[40px]"
              >
                <FileCheck2 className="w-4 h-4 text-cyan-300" />
                <span>공정별 실사 증빙 일괄 검측</span>
              </button>
            )}
          </div>
        </div>

        {/* Horizontal 6-Step Visual Indicator */}
        <div className="pt-6 overflow-x-auto scrollbar-none">
          <div className="flex items-center min-w-[700px] justify-between relative px-2">
            
            {/* Connecting Track Line */}
            <div className="absolute top-6 left-10 right-10 h-1 bg-slate-200 -translate-y-1/2 z-0" />
            
            {item.stages.map((stage) => {
              const Icon = getStageIcon(stage.id);
              const statusCfg = getStatusBadge(stage.status);
              const isSelected = selectedStageId === stage.id;

              return (
                <div 
                  key={stage.id}
                  id={`flow-step-${stage.id}`}
                  onClick={() => {
                    setSelectedStageId(stage.id);
                    setExpandedStages(prev => ({ ...prev, [stage.id]: true }));
                    const el = document.getElementById(`stage-card-${stage.id}`);
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  className="relative z-10 flex flex-col items-center cursor-pointer group"
                >
                  <div 
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 border-2 ${
                      stage.status === 'COMPLETED'
                        ? 'bg-emerald-600 border-emerald-700 text-white shadow-xs group-hover:scale-105'
                        : stage.status === 'IN_PROGRESS'
                        ? 'bg-blue-600 border-blue-700 text-white shadow-xs group-hover:scale-105'
                        : stage.status === 'WARNING'
                        ? 'bg-amber-500 border-amber-600 text-white shadow-xs group-hover:scale-105'
                        : 'bg-white border-slate-300 text-slate-400 group-hover:border-slate-400'
                    } ${isSelected ? 'ring-4 ring-cyan-400/50 scale-105' : ''}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  
                  <span className={`text-xs font-bold mt-2 text-center transition-colors ${
                    isSelected ? 'text-cyan-800' : 'text-slate-700'
                  }`}>
                    {stage.stepNumber}. {stage.koreanName}
                  </span>
                  
                  <span className={`mt-0.5 text-[10px] font-bold px-1.5 py-0.2 rounded border ${statusCfg.badgeClass}`}>
                    {statusCfg.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Global Expand/Collapse Controller */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-3">
            <span className="font-semibold text-slate-700">전체 공정 진행률:</span>
            <span className="font-bold text-cyan-800">{completedStagesCount} / 6 단계 완료 ({progressPercent}%)</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleAllStages(true)}
              className="text-xs font-semibold text-slate-600 hover:text-cyan-700 underline"
            >
              모든 단계 펼치기
            </button>
            <span className="text-slate-300">|</span>
            <button
              onClick={() => toggleAllStages(false)}
              className="text-xs font-semibold text-slate-600 hover:text-cyan-700 underline"
            >
              모두 접기
            </button>
          </div>
        </div>
      </div>

      {/* 2. 6-Stage Detailed Timeline Cards (Accurately Mapped to User Spec) */}
      <div className="space-y-4">
        
        {item.stages.map((stage) => {
          const Icon = getStageIcon(stage.id);
          const statusCfg = getStatusBadge(stage.status);
          const isExpanded = expandedStages[stage.id] ?? true;

          return (
            <div 
              key={stage.id} 
              id={`stage-card-${stage.id}`}
              className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden transition-all"
            >
              {/* Card Header Accordion Trigger */}
              <div 
                onClick={() => toggleExpand(stage.id)}
                className="p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer bg-slate-50/50 hover:bg-slate-50 transition-colors border-b border-slate-100"
              >
                <div className="flex items-start sm:items-center gap-3.5 flex-1">
                  
                  {/* Step Badge Icon */}
                  <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-2xl flex items-center justify-center text-white shrink-0 border ${
                    stage.status === 'COMPLETED'
                      ? 'bg-emerald-600 border-emerald-700'
                      : stage.status === 'IN_PROGRESS'
                      ? 'bg-blue-600 border-blue-700'
                      : stage.status === 'WARNING'
                      ? 'bg-amber-500 border-amber-600'
                      : 'bg-slate-300 border-slate-400 text-slate-600'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                        STEP 0{stage.stepNumber}
                      </span>
                      <span className="text-xs text-slate-500 font-mono font-medium">
                        {stage.date}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-black text-slate-900 truncate">
                      {stage.stepNumber}. {stage.koreanName} <span className="text-sm font-normal text-slate-500">({stage.name})</span>
                    </h3>
                  </div>
                </div>

                {/* Right Status Badge & Evidence Button */}
                <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto">
                  
                  {/* State badge: 완료(초록), 진행 중(파랑), 확인 필요(주황), 미등록(회색) */}
                  <span 
                    id={`status-badge-${stage.id}`}
                    className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border ${statusCfg.badgeClass}`}
                  >
                    <span className={`w-2 h-2 rounded-full ${statusCfg.dotClass}`} />
                    <span>{statusCfg.label}</span>
                  </span>

                  {/* Evidence Trigger Button */}
                  {onOpenEvidence && (
                    <button
                      id={`btn-stage-evidence-${stage.id}`}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenEvidence(stage.id);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-cyan-50 hover:bg-cyan-100 text-cyan-800 font-bold text-xs rounded-xl border border-cyan-200 transition-colors min-h-[36px]"
                    >
                      <FileText className="w-3.5 h-3.5 text-cyan-600" />
                      <span>증빙자료 보기</span>
                    </button>
                  )}

                  <button 
                    type="button"
                    className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
                    aria-label="상세 펼치기"
                  >
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              {/* Expandable Body - Stage-Specific Precise Field Displays */}
              {isExpanded && (
                <div className="p-5 sm:p-7 space-y-5">
                  
                  {/* Summary Callout */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    <span className="font-bold text-slate-900 block mb-1">공정 개요 및 요약:</span>
                    {stage.detailedNotes || stage.summary}
                  </div>

                  {/* ① COLLECTION (수거) */}
                  {stage.id === 'COLLECTION' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">수행 일시</span>
                          <span className="font-bold text-slate-800 font-mono text-sm">{stage.date}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">수행 장소</span>
                          <span className="font-semibold text-slate-800 text-sm">{stage.location}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">수거 해역</span>
                          <span className="font-semibold text-slate-800 text-sm">{item.seaArea}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">폐어구 종류</span>
                          <span className="font-semibold text-slate-800 text-sm">{stage.gearType || item.gearType}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">수거 중량</span>
                          <span className="font-bold text-cyan-800 text-sm font-mono">
                            {(stage.inputWeightKg || item.totalCollectedWeightKg).toLocaleString()} kg
                          </span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">담당 기관 / 공정처</span>
                          <span className="font-semibold text-slate-800 text-sm">{stage.operator}</span>
                        </div>
                      </div>

                      {/* GPS Location & Evidence State */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                        <div className="p-3.5 bg-cyan-50/60 rounded-xl border border-cyan-100 flex items-start gap-2.5">
                          <Compass className="w-4 h-4 text-cyan-700 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-cyan-900 block mb-0.5">GPS 인양 위치 정보</span>
                            <span className="font-mono text-cyan-800">
                              {stage.keySpecs?.find(s => s.label.includes('좌표'))?.value || '37°46\'18.4"N 129°02\'45.1"E'} (안목항 동방 12해리)
                            </span>
                          </div>
                        </div>

                        <div className="p-3.5 bg-cyan-50/60 rounded-xl border border-cyan-100 flex items-start gap-2.5">
                          <FileCheck2 className="w-4 h-4 text-cyan-700 shrink-0 mt-0.5" />
                          <div>
                            <span className="font-bold text-cyan-900 block mb-0.5">증빙자료 상태</span>
                            <span className="text-cyan-800">
                              {stage.evidenceTitle} (등록 {stage.evidenceCount || 3}건, DEMO)
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* 현장 증빙 사진 */}
                      {stage.photos && stage.photos.length > 0 && (
                        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                          <span className="text-xs font-bold text-slate-700 block">현장 증빙 사진 (실사 촬영본):</span>
                          <div className="flex flex-wrap gap-3">
                            {stage.photos.map((photo, pIdx) => (
                              <div key={pIdx} className="relative group">
                                <img
                                  src={photo}
                                  alt={`수거 현장 사진 ${pIdx + 1}`}
                                  className="w-24 h-24 object-cover rounded-xl border border-slate-200 shadow-xs group-hover:scale-105 transition-transform"
                                />
                                <span className="absolute bottom-1 right-1 bg-slate-900/80 text-[10px] text-white px-1.5 py-0.5 rounded font-mono">
                                  DEMO
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ② SORTING (선별) */}
                  {stage.id === 'SORTING' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">수행 일시</span>
                          <span className="font-bold text-slate-800 font-mono text-sm">{stage.date}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">수행 장소</span>
                          <span className="font-semibold text-slate-800 text-sm">{stage.location}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">선별 기관</span>
                          <span className="font-semibold text-slate-800 text-sm">{stage.operator}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">투입 중량</span>
                          <span className="font-bold text-slate-800 text-sm font-mono">
                            {(stage.inputWeightKg || 1450).toLocaleString()} kg
                          </span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">선별 후 중량</span>
                          <span className="font-bold text-cyan-800 text-sm font-mono">
                            {(stage.outputWeightKg || 1310).toLocaleString()} kg (수율 {stage.yieldRate}%)
                          </span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">불순물 제거량</span>
                          <span className="font-bold text-amber-800 text-sm font-mono">
                            {((stage.inputWeightKg || 1450) - (stage.outputWeightKg || 1310)).toLocaleString()} kg (납추·철물 등 분리)
                          </span>
                        </div>
                      </div>

                      {/* Evidence Details */}
                      <div className="p-3.5 bg-cyan-50/60 rounded-xl border border-cyan-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <FileCheck2 className="w-4 h-4 text-cyan-700 shrink-0" />
                          <span className="text-cyan-900">
                            <strong>증빙자료:</strong> {stage.evidenceTitle} (등록 {stage.evidenceCount || 2}건, DEMO)
                          </span>
                        </div>
                        {onOpenEvidence && (
                          <button
                            onClick={() => onOpenEvidence(stage.id)}
                            className="text-xs font-bold text-cyan-800 hover:text-cyan-950 underline self-start sm:self-auto"
                          >
                            성적서 원본 보기 →
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ③ WASHING (세척) */}
                  {stage.id === 'WASHING' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">수행 일시</span>
                          <span className="font-bold text-slate-800 font-mono text-sm">{stage.date}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">수행 장소</span>
                          <span className="font-semibold text-slate-800 text-sm">{stage.location}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">세척 기관</span>
                          <span className="font-semibold text-slate-800 text-sm">{stage.operator}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">세척 방식</span>
                          <span className="font-semibold text-slate-800 text-sm">
                            {stage.facility || '오존수 마이크로버블 초음파 세척 및 제습 열풍 순환건조'}
                          </span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">투입 중량</span>
                          <span className="font-bold text-slate-800 text-sm font-mono">
                            {(stage.inputWeightKg || 1310).toLocaleString()} kg
                          </span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">세척 후 중량</span>
                          <span className="font-bold text-cyan-800 text-sm font-mono">
                            {(stage.outputWeightKg || 1240).toLocaleString()} kg (염분 제거 완료)
                          </span>
                        </div>
                      </div>

                      {/* Evidence Details */}
                      <div className="p-3.5 bg-cyan-50/60 rounded-xl border border-cyan-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <FileCheck2 className="w-4 h-4 text-cyan-700 shrink-0" />
                          <span className="text-cyan-900">
                            <strong>증빙자료:</strong> {stage.evidenceTitle} (등록 {stage.evidenceCount || 2}건, DEMO)
                          </span>
                        </div>
                        {onOpenEvidence && (
                          <button
                            onClick={() => onOpenEvidence(stage.id)}
                            className="text-xs font-bold text-cyan-800 hover:text-cyan-950 underline self-start sm:self-auto"
                          >
                            염분 시험성적서 원본 보기 →
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ④ RECYCLING (재활용 원료화) */}
                  {stage.id === 'RECYCLING' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">수행 일시</span>
                          <span className="font-bold text-slate-800 font-mono text-sm">{stage.date}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">수행 장소</span>
                          <span className="font-semibold text-slate-800 text-sm">{stage.location}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">담당 기관</span>
                          <span className="font-semibold text-slate-800 text-sm">{stage.operator}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">원료 종류</span>
                          <span className="font-semibold text-slate-800 text-sm">{stage.gearType || '해양 나일론 재생 컴파운드 펠릿'}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">투입 중량</span>
                          <span className="font-bold text-slate-800 text-sm font-mono">
                            {(stage.inputWeightKg || 1240).toLocaleString()} kg
                          </span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">재생 원료 생산량</span>
                          <span className="font-bold text-cyan-800 text-sm font-mono">
                            {(stage.outputWeightKg || 1180).toLocaleString()} kg (수율 {stage.yieldRate}%)
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-500 block mb-1">원료화 방식</span>
                          <span className="font-semibold text-slate-800">
                            {stage.facility || '동방향 트윈스크루 고진공 압출 컴파운더 1호 라인'}
                          </span>
                        </div>
                        <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-500 block mb-1">품질검사 결과</span>
                          <span className="font-semibold text-emerald-700">
                            {stage.keySpecs?.find(s => s.label.includes('인장강도'))?.value || '신재 대비 97.2% 인장강도 확보 (GRS 기준 적합)'}
                          </span>
                        </div>
                      </div>

                      {/* Evidence Details */}
                      <div className="p-3.5 bg-cyan-50/60 rounded-xl border border-cyan-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <FileCheck2 className="w-4 h-4 text-cyan-700 shrink-0" />
                          <span className="text-cyan-900">
                            <strong>증빙자료:</strong> {stage.evidenceTitle} (등록 {stage.evidenceCount || 3}건, DEMO)
                          </span>
                        </div>
                        {onOpenEvidence && (
                          <button
                            onClick={() => onOpenEvidence(stage.id)}
                            className="text-xs font-bold text-cyan-800 hover:text-cyan-950 underline self-start sm:self-auto"
                          >
                            물성 시험 성적서 보기 →
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ⑤ MANUFACTURING (제품 생산) */}
                  {stage.id === 'MANUFACTURING' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">생산 일시</span>
                          <span className="font-bold text-slate-800 font-mono text-sm">{stage.date}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">생산 장소</span>
                          <span className="font-semibold text-slate-800 text-sm">{stage.location}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">제조사</span>
                          <span className="font-semibold text-slate-800 text-sm">{stage.operator}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">제품명</span>
                          <span className="font-bold text-slate-800 text-sm">{item.productName}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">사용 재생원료</span>
                          <span className="font-semibold text-slate-800 text-sm">
                            {stage.gearType || '해양 폐나일론(PA6) 100% 재생 펠릿'}
                          </span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">투입 원료량</span>
                          <span className="font-bold text-slate-800 text-sm font-mono">
                            {(stage.inputWeightKg || 1180).toLocaleString()} kg
                          </span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">생산 수량</span>
                          <span className="font-bold text-cyan-800 text-sm font-mono">
                            {stage.keySpecs?.find(s => s.label.includes('수량'))?.value || '28,000 PCS'}
                          </span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">생산 LOT</span>
                          <span className="font-bold text-slate-800 text-sm font-mono">
                            {item.lotNumber} ({item.batchNumber})
                          </span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">품질검사 결과</span>
                          <span className="font-semibold text-emerald-700 text-sm">
                            {stage.keySpecs?.find(s => s.label.includes('안전성'))?.value || 'KC/CE 안전기준 자체시험 적합 (피부 무자극)'}
                          </span>
                        </div>
                      </div>

                      {/* Evidence Details */}
                      <div className="p-3.5 bg-cyan-50/60 rounded-xl border border-cyan-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <FileCheck2 className="w-4 h-4 text-cyan-700 shrink-0" />
                          <span className="text-cyan-900">
                            <strong>증빙자료:</strong> {stage.evidenceTitle} (등록 {stage.evidenceCount || 2}건, DEMO)
                          </span>
                        </div>
                        {onOpenEvidence && (
                          <button
                            onClick={() => onOpenEvidence(stage.id)}
                            className="text-xs font-bold text-cyan-800 hover:text-cyan-950 underline self-start sm:self-auto"
                          >
                            출하 QC 검사 성적서 보기 →
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ⑥ FINAL_PRODUCT (최종 제품) */}
                  {stage.id === 'FINAL_PRODUCT' && (
                    <div className="space-y-4">
                      
                      {/* Product Image & Key Data Box */}
                      <div className="flex flex-col sm:flex-row items-center gap-5 p-4 sm:p-5 bg-slate-50 rounded-2xl border border-slate-200">
                        <img
                          src={item.finalProductDetails.productImageUrl || item.thumbnailUrl}
                          alt={item.finalProductDetails.productName}
                          className="w-28 h-28 sm:w-32 sm:h-32 object-cover rounded-2xl border border-slate-200 shrink-0 shadow-xs"
                        />
                        <div className="flex-1 space-y-2 text-xs w-full">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-black text-slate-900 text-base">
                              {item.finalProductDetails.productName}
                            </span>
                            <span className="text-xs font-mono bg-slate-200 text-slate-800 px-2 py-0.5 rounded font-bold">
                              {item.productId}
                            </span>
                          </div>
                          <p className="text-slate-600">
                            <strong>사용 재생원료:</strong> {item.finalProductDetails.materialComposition}
                          </p>
                          <p className="text-slate-600">
                            <strong>인증 정보:</strong> {item.certStatusLabel} ({item.finalProductDetails.ecoCertifications.join(', ')})
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">출고 일시</span>
                          <span className="font-bold text-slate-800 font-mono text-sm">{stage.date}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">출고 장소</span>
                          <span className="font-semibold text-slate-800 text-sm">{stage.location}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">최종 제품명</span>
                          <span className="font-bold text-slate-800 text-sm">{item.productName}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">제품 코드</span>
                          <span className="font-bold text-slate-800 text-sm font-mono">{item.productId}</span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">생산 수량</span>
                          <span className="font-bold text-cyan-800 text-sm font-mono">
                            {stage.keySpecs?.find(s => s.label.includes('수량'))?.value || '28,000 PCS'}
                          </span>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200">
                          <span className="text-[11px] font-bold text-slate-400 block mb-1">최종 중량</span>
                          <span className="font-bold text-cyan-800 text-sm font-mono">
                            {(item.finalProductYieldKg || 1120).toLocaleString()} kg
                          </span>
                        </div>
                      </div>

                      {/* Evidence Details */}
                      <div className="p-3.5 bg-cyan-50/60 rounded-xl border border-cyan-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <FileCheck2 className="w-4 h-4 text-cyan-700 shrink-0" />
                          <span className="text-cyan-900">
                            <strong>증빙자료:</strong> {stage.evidenceTitle} (등록 {stage.evidenceCount || 2}건, DEMO)
                          </span>
                        </div>
                        {onOpenEvidence && (
                          <button
                            onClick={() => onOpenEvidence(stage.id)}
                            className="text-xs font-bold text-cyan-800 hover:text-cyan-950 underline self-start sm:self-auto"
                          >
                            출고 전표 및 유통 원장 보기 →
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Inspector / Digital Hash Metadata */}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
                    <div className="flex items-center gap-2 text-slate-600">
                      <ShieldCheck className="w-4 h-4 text-cyan-600" />
                      <span>
                        <strong>책임 검사관:</strong> {stage.inspectorName} ({stage.inspectionCertNo})
                      </span>
                    </div>

                    <div className="font-mono text-[11px] text-slate-400 truncate max-w-md">
                      블록체인 검증 해시: {stage.verificationHash}
                    </div>
                  </div>

                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 3. Total Circulation Summary (전체 순환 결과 요약 - User Requirement) */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 text-white rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-md">
        
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base sm:text-lg font-black text-white">
              전체 자원순환 종합 결과 요약 ({item.lotNumber})
            </h3>
          </div>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30 uppercase">
            DEMO / SAMPLE DATA
          </span>
        </div>

        {/* Dynamic Flow Visual Bar */}
        <div className="bg-slate-800/80 p-4 sm:p-5 rounded-2xl border border-slate-700 mb-6">
          <div className="flex flex-wrap items-center justify-center sm:justify-between gap-3 text-center text-xs sm:text-sm font-bold">
            
            <div className="bg-slate-900/90 px-4 py-2.5 rounded-xl border border-slate-700 flex-1 min-w-[120px]">
              <span className="text-slate-400 block text-[10px]">1단계 수거</span>
              <span className="text-white text-sm sm:text-base font-black">
                {item.totalCollectedWeightKg.toLocaleString()}kg
              </span>
            </div>

            <ArrowRight className="w-4 h-4 text-cyan-400 shrink-0 hidden sm:block" />

            <div className="bg-slate-900/90 px-4 py-2.5 rounded-xl border border-slate-700 flex-1 min-w-[120px]">
              <span className="text-slate-400 block text-[10px]">6단계 최종 제품</span>
              <span className="text-cyan-300 text-sm sm:text-base font-black">
                {item.finalProductYieldKg.toLocaleString()}kg
              </span>
            </div>

            <ArrowRight className="w-4 h-4 text-cyan-400 shrink-0 hidden sm:block" />

            <div className="bg-slate-900/90 px-4 py-2.5 rounded-xl border border-slate-700 flex-1 min-w-[120px]">
              <span className="text-slate-400 block text-[10px]">자원화율</span>
              <span className="text-emerald-400 text-sm sm:text-base font-black">
                {resourceYieldRate}%
              </span>
            </div>

            <ArrowRight className="w-4 h-4 text-cyan-400 shrink-0 hidden sm:block" />

            <div className="bg-slate-900/90 px-4 py-2.5 rounded-xl border border-slate-700 flex-1 min-w-[120px]">
              <span className="text-slate-400 block text-[10px]">공정 완료 현황</span>
              <span className="text-white text-sm sm:text-base font-black">
                총 {completedStagesCount}단계 완료
              </span>
            </div>

            <ArrowRight className="w-4 h-4 text-cyan-400 shrink-0 hidden sm:block" />

            <div className="bg-slate-900/90 px-4 py-2.5 rounded-xl border border-slate-700 flex-1 min-w-[120px]">
              <span className="text-slate-400 block text-[10px]">등록 실사 증빙</span>
              <span className="text-amber-300 text-sm sm:text-base font-black">
                총 {totalEvidenceCount}건
              </span>
            </div>

          </div>
        </div>

        {/* Bottom Flow Narrative & Navigation Links */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
          <p className="text-slate-300 leading-relaxed text-center md:text-left">
            본 전주기 타임라인은 해양에서 수거된 폐어구가 재활용 원료화를 거쳐 고부가가치 완제품으로 순환되는 전 과정을 입증합니다.
          </p>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onSelectTab && (
              <>
                <button
                  type="button"
                  onClick={() => onSelectTab('history')}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold border border-slate-700 transition-colors"
                >
                  이력 조회 화면으로
                </button>
                <button
                  type="button"
                  onClick={() => onSelectTab('verification')}
                  className="px-4 py-2.5 rounded-xl bg-cyan-700 hover:bg-cyan-600 text-white font-bold transition-colors"
                >
                  검증 상태 확인하기
                </button>
              </>
            )}
            {onOpenCertificate && (
              <button
                type="button"
                onClick={onOpenCertificate}
                className="px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-slate-100 font-bold transition-colors shadow-xs"
              >
                공인 인증서 샘플
              </button>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
