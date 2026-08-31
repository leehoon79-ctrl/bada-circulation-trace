import React, { useState } from 'react';
import { 
  FileText, 
  Layers, 
  MapPin, 
  Calendar, 
  Scale, 
  Building2, 
  ShieldCheck, 
  Sparkles, 
  Award, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  Leaf, 
  Zap, 
  Droplets,
  ExternalLink,
  ChevronRight,
  FileCheck2,
  AlertCircle,
  Database,
  Info
} from 'lucide-react';
import { RecyclingItem, ProcessStage, ProcessStageId } from '../types';

interface DetailedInfoViewProps {
  item: RecyclingItem;
  onOpenCertificate: () => void;
  onOpenEvidence?: (stageId?: ProcessStageId) => void;
}

export const DetailedInfoView: React.FC<DetailedInfoViewProps> = ({
  item,
  onOpenCertificate,
  onOpenEvidence,
}) => {
  const [selectedStageIndex, setSelectedStageIndex] = useState(0);
  const activeStage = item.stages[selectedStageIndex] || item.stages[0];

  return (
    <div id="detailed-info-view" className="space-y-6">
      
      {/* Top Metadata & LOT Overview Banner */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-black bg-cyan-100 text-cyan-800">
                {item.lotNumber}
              </span>
              <span className="text-xs text-slate-500 font-medium">상세 공정 사양서</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 uppercase">
                DEMO / SAMPLE DATA
              </span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black text-slate-900 mt-1">
              단계별 정밀 공정 데이터 및 기술 규격서
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              각 단계별 수행 날짜, 장소, 설비, 중량 변화, 시험치 및 실사 증빙자료를 상세 확인합니다.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {onOpenEvidence && (
              <button
                id="btn-detailed-open-evidence"
                onClick={() => onOpenEvidence(activeStage.id)}
                className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm px-3.5 py-2.5 rounded-xl shadow-xs transition-colors"
              >
                <FileCheck2 className="w-4 h-4 text-cyan-300" />
                <span>현 단계 증빙자료 보기</span>
              </button>
            )}

            <button
              onClick={onOpenCertificate}
              className="inline-flex items-center gap-1.5 bg-cyan-600 hover:bg-cyan-700 text-white font-bold text-xs sm:text-sm px-3.5 py-2.5 rounded-xl shadow-xs transition-colors"
            >
              <Award className="w-4 h-4 text-cyan-200" />
              <span>디지털 인증서 열기</span>
            </button>
          </div>
        </div>

        {/* Real Service Metadata Strip */}
        <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80">
          <div>
            <span className="text-[10px] text-slate-400 font-bold block">데이터 생성 및 업데이트</span>
            <span className="font-semibold text-slate-800">{item.dataCreatedAt} (최종: {item.lastUpdatedAt})</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block">데이터 출처 (Source)</span>
            <span className="font-semibold text-slate-800 truncate block">{item.dataSource}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block">증빙 등록 상태</span>
            <span className="font-semibold text-emerald-700">{item.evidenceStatus}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-bold block">인증 상태</span>
            <span className="font-semibold text-amber-800">{item.certStatusLabel}</span>
          </div>
        </div>

        {/* Stage Selector Tabs */}
        <div className="mt-5 flex gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-slate-100">
          {item.stages.map((st, idx) => {
            const isSelected = selectedStageIndex === idx;
            return (
              <button
                key={st.id}
                id={`detailed-stage-tab-${st.id}`}
                onClick={() => setSelectedStageIndex(idx)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  isSelected
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
                  isSelected ? 'bg-cyan-500 text-slate-950 font-black' : 'bg-slate-300 text-slate-700'
                }`}>
                  {st.stepNumber}
                </span>
                <span>{st.koreanName}</span>
                {st.status === 'COMPLETED' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
                {st.status === 'IN_PROGRESS' && <Clock className="w-3.5 h-3.5 text-blue-400" />}
                {st.status === 'WARNING' && <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Stage Deep-Dive Card */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        
        {/* Header */}
        <div className="p-5 sm:p-7 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-800">
                STEP 0{activeStage.stepNumber}
              </span>
              <span className="text-xs text-slate-500 font-mono">
                {activeStage.date}
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900">
              {activeStage.name}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              {activeStage.summary}
            </p>
          </div>

          <div className="flex flex-col items-start md:items-end gap-2 shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
                activeStage.status === 'COMPLETED'
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : activeStage.status === 'IN_PROGRESS'
                  ? 'bg-blue-100 text-blue-800 border border-blue-200'
                  : activeStage.status === 'WARNING'
                  ? 'bg-amber-100 text-amber-900 border border-amber-300'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {activeStage.status === 'COMPLETED' ? '공정 적합 완료 (DEMO)' : activeStage.status === 'IN_PROGRESS' ? '공정 진행 중' : activeStage.status === 'WARNING' ? '확인 및 보완 요청' : '대기'}
            </span>

            {onOpenEvidence && (
              <button
                onClick={() => onOpenEvidence(activeStage.id)}
                className="inline-flex items-center gap-1 text-xs font-bold text-cyan-800 hover:text-cyan-950 px-2.5 py-1 rounded-lg bg-cyan-50 border border-cyan-200"
              >
                <FileText className="w-3.5 h-3.5 text-cyan-600" />
                <span>성적서 및 실사 증빙 열람</span>
              </button>
            )}
          </div>
        </div>

        {/* Content Details */}
        <div className="p-5 sm:p-7 space-y-6">
          
          {/* 4 Core Data Panels */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2 text-cyan-700 text-xs font-bold mb-1">
                <MapPin className="w-4 h-4" />
                <span>수행 장소</span>
              </div>
              <p className="text-sm font-bold text-slate-900">{activeStage.location}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2 text-cyan-700 text-xs font-bold mb-1">
                <Building2 className="w-4 h-4" />
                <span>담당 기관 및 설비</span>
              </div>
              <p className="text-sm font-bold text-slate-900">{activeStage.operator}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{activeStage.facility}</p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2 text-cyan-700 text-xs font-bold mb-1">
                <Scale className="w-4 h-4" />
                <span>중량 데이터</span>
              </div>
              <p className="text-sm font-bold text-slate-900">
                {activeStage.inputWeightKg ? `${activeStage.inputWeightKg.toLocaleString()}kg → ` : ''}
                {activeStage.outputWeightKg ? `${activeStage.outputWeightKg.toLocaleString()}kg` : '측정중'}
              </p>
              {activeStage.yieldRate && (
                <p className="text-[11px] text-emerald-600 font-bold mt-0.5">수율: {activeStage.yieldRate}%</p>
              )}
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2 text-cyan-700 text-xs font-bold mb-1">
                <ShieldCheck className="w-4 h-4" />
                <span>검사 책임관</span>
              </div>
              <p className="text-sm font-bold text-slate-900">{activeStage.inspectorName || '공정 관리자'}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">실사 인증 확인필</p>
            </div>

          </div>

          {/* Technical Specifications List */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
              단계별 주요 검측 및 기술 지표 (Key Specs)
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {activeStage.keySpecs.map((spec, sIdx) => (
                <div key={sIdx} className="bg-slate-100/70 p-3 rounded-xl border border-slate-200">
                  <span className="text-[11px] font-bold text-slate-500 block mb-1">{spec.label}</span>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-slate-900">{spec.value}</span>
                    {spec.badge && (
                      <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-200 text-amber-900">
                        {spec.badge}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Detailed Engineering Notes */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
            <h4 className="text-xs font-bold text-slate-700 mb-2">공정 감리 보고서 세부 내용</h4>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {activeStage.detailedNotes}
            </p>
          </div>

          {/* Photos */}
          {activeStage.photos && activeStage.photos.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                현장 실사 포토 아카이브 ({activeStage.photos.length}건)
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {activeStage.photos.map((photo, pIdx) => (
                  <div key={pIdx} className="group relative rounded-xl overflow-hidden border border-slate-200 aspect-video shadow-xs">
                    <img
                      src={photo}
                      alt={`${activeStage.koreanName} 현장 사진 ${pIdx + 1}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent flex items-end p-2">
                      <span className="text-[10px] text-white font-medium">현장 증빙 #{pIdx + 1}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Verification Hash Footer */}
          <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
            <span className="font-mono text-[11px]">
              블록체인 검증 해시: <strong className="text-slate-700">{activeStage.verificationHash}</strong>
            </span>
            <span className="text-emerald-700 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              데이터 무결성 확인 완료 (DEMO)
            </span>
          </div>

        </div>

      </div>

      {/* Environmental & Carbon Reduction Impact Calculation Box */}
      <div className="bg-gradient-to-br from-emerald-900 via-teal-900 to-cyan-950 text-white p-6 sm:p-8 rounded-2xl sm:rounded-3xl shadow-md relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2 text-emerald-400">
              <Leaf className="w-5 h-5" />
              <span className="text-xs font-bold tracking-wide uppercase">Environmental & ESG Impact Assessment</span>
            </div>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
              {item.esgCalculationType} (DEMO)
            </span>
          </div>

          <h3 className="text-lg sm:text-xl font-black text-white">
            본 폐어구(LOT: {item.lotNumber}) 재활용을 통한 환경 정화 기여 효과
          </h3>
          <p className="text-xs text-emerald-200/80 mt-1">
            산정 근거: 환경부 국가 LCI DB 및 해양폐기물 업사이클 표준 원단위(신재 나일론/플라스틱 대체 계수) 적용
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-5">
            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/15">
              <span className="text-xs text-emerald-300 font-bold block mb-1">탄소 배출 저감량</span>
              <div className="text-2xl font-black text-white">
                {item.carbonReductionKg.toLocaleString()} <span className="text-sm font-normal text-emerald-200">kg CO2</span>
              </div>
              <p className="text-[11px] text-slate-300 mt-1">소나무 약 480그루의 연간 탄소 흡수량과 동일 (표준 원단위)</p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/15">
              <span className="text-xs text-cyan-300 font-bold block mb-1">에너지 절감량</span>
              <div className="text-2xl font-black text-white">
                {item.energySavedKwh.toLocaleString()} <span className="text-sm font-normal text-cyan-200">kWh</span>
              </div>
              <p className="text-[11px] text-slate-300 mt-1">일반 가정 약 16가구의 한 달 전력 사용량 (표준 원단위)</p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm p-4 rounded-2xl border border-white/15">
              <span className="text-xs text-teal-300 font-bold block mb-1">해양수 오염 예방</span>
              <div className="text-2xl font-black text-white">
                {item.oceanWaterProtectedLiters.toLocaleString()} <span className="text-sm font-normal text-teal-200">L</span>
              </div>
              <p className="text-[11px] text-slate-300 mt-1">미세플라스틱 2,800만 개 바다 유출 사전 차단 (표준 원단위)</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
