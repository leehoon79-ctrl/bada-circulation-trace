import React from 'react';
import { 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  FileBadge, 
  Lock, 
  FileText, 
  Award, 
  ExternalLink, 
  Building2, 
  Calendar,
  Sparkles,
  HelpCircle,
  AlertCircle,
  FileCheck2
} from 'lucide-react';
import { RecyclingItem, VerificationCheckItem, ProcessStageId } from '../types';

interface VerificationStatusViewProps {
  item: RecyclingItem;
  onOpenCertificate: () => void;
  onOpenEvidence?: (stageId?: ProcessStageId) => void;
}

export const VerificationStatusView: React.FC<VerificationStatusViewProps> = ({
  item,
  onOpenCertificate,
  onOpenEvidence,
}) => {
  const getStatusBanner = () => {
    switch (item.verificationStatus) {
      case 'VERIFIED':
        return {
          bgColor: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-950',
          badgeClass: 'bg-emerald-600 text-white',
          icon: CheckCircle2,
          title: '전주기 이력 검증 완료 (SAMPLE VERIFIED)',
          desc: '수거 위치 GPS부터 완제품 유해물질 검사까지 6단계 공정의 샘플 증빙과 데이터 정합성이 시연 표준에 맞게 정렬되었습니다.',
        };
      case 'IN_PROGRESS':
        return {
          bgColor: 'bg-blue-500/10 border-blue-500/30 text-blue-950',
          badgeClass: 'bg-blue-600 text-white',
          icon: Clock,
          title: '공정 검증 진행 중 (IN PROGRESS)',
          desc: '원료화 또는 완제품 제조 단계의 물성 시험 성적서 및 감리 증빙 등록이 진행 중인 상태입니다.',
        };
      case 'NEEDS_CHECK':
        return {
          bgColor: 'bg-amber-500/10 border-amber-500/30 text-amber-950',
          badgeClass: 'bg-amber-600 text-white',
          icon: AlertTriangle,
          title: '추가 확인 및 보완 필요 (NEEDS CHECK)',
          desc: '특정 공정(예: 세척 잔류치, 성분 시험)의 재검사 또는 감리 보완이 요청된 상태입니다.',
        };
    }
  };

  const banner = getStatusBanner();
  const BannerIcon = banner.icon;

  const getCheckStatusBadge = (status: VerificationCheckItem['status']) => {
    switch (status) {
      case 'PASS':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            적합 통과 (샘플)
          </span>
        );
      case 'IN_PROGRESS':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-800 border border-blue-200">
            <Clock className="w-3.5 h-3.5 text-blue-600 animate-spin" />
            심사 진행 중
          </span>
        );
      case 'FAIL':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            보완 재검 요청
          </span>
        );
    }
  };

  return (
    <div id="verification-status-view" className="space-y-6">
      
      {/* Top Banner with High-Trust Seal & Demo Disclaimer */}
      <div className={`p-6 sm:p-8 rounded-2xl sm:rounded-3xl border ${banner.bgColor} relative overflow-hidden shadow-xs`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-3 py-1 rounded-full text-xs font-black tracking-wider uppercase ${banner.badgeClass}`}>
                {item.verificationStatusLabel}
              </span>
              <span className="text-xs font-mono font-bold text-slate-600">
                {item.lotNumber}
              </span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300">
                DEMO / SAMPLE DATA
              </span>
            </div>
            
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 flex items-center gap-2.5">
              <BannerIcon className="w-7 h-7 text-emerald-600 shrink-0" />
              <span>{banner.title}</span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              {item.verificationSummaryText}
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                인증 상태: 샘플 데이터
              </span>
              <span>·</span>
              <span className="text-slate-600 font-medium">실제 인증서 및 증빙자료 확인 필요</span>
            </div>
          </div>

          {/* Verification Score Donut / Gauge */}
          <div className="flex flex-col items-center justify-center p-4 bg-white/90 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-sm shrink-0">
            <div className="text-center">
              <span className="text-[11px] font-bold text-slate-500 block mb-0.5">신뢰성 검증 지수</span>
              <div className="text-3xl font-black text-cyan-800 tracking-tight">
                {item.verificationScore}<span className="text-lg font-bold text-cyan-600">%</span>
              </div>
              <span className="text-[10px] text-slate-400 font-semibold">시연 샘플 검측 기준</span>
            </div>
            
            <div className="mt-3 w-full flex flex-col gap-1.5">
              <button
                id="btn-view-cert-from-verification"
                onClick={onOpenCertificate}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-xs transition-colors"
              >
                <Award className="w-3.5 h-3.5 text-amber-400" />
                <span>디지털 인증서 샘플</span>
              </button>

              {onOpenEvidence && (
                <button
                  onClick={() => onOpenEvidence()}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 bg-cyan-50 hover:bg-cyan-100 text-cyan-800 font-bold text-xs rounded-xl border border-cyan-200 transition-colors"
                >
                  <FileCheck2 className="w-3.5 h-3.5 text-cyan-600" />
                  <span>실사 증빙자료 확인</span>
                </button>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* 4-Column Category Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">1. 수거 검증</span>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">GPS 완료 (샘플)</span>
          </div>
          <p className="text-xs text-slate-800 font-semibold">{item.collectionLocation}</p>
          <p className="text-[11px] text-slate-500 mt-1">인양 선박 바지선 일지 일치</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">2. 공정 선별·세척</span>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">초음파 세척 (샘플)</span>
          </div>
          <p className="text-xs text-slate-800 font-semibold">나일론/폴리머 순도 99%+</p>
          <p className="text-[11px] text-slate-500 mt-1">잔류 염분 기준치 통과</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">3. 성분 및 안전성</span>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded">유해물질 0% (샘플)</span>
          </div>
          <p className="text-xs text-slate-800 font-semibold">피부 무자극 시험 완료</p>
          <p className="text-[11px] text-slate-500 mt-1">중금속 8종 불검출 공인</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500">4. 친환경 표준</span>
            <span className="text-[10px] font-bold px-2 py-0.5 bg-cyan-100 text-cyan-800 rounded">표준 규격 (샘플)</span>
          </div>
          <p className="text-xs text-slate-800 font-semibold">국제 리사이클 규격 적용 모델</p>
          <p className="text-[11px] text-slate-500 mt-1">추적 원장 블록 등록</p>
        </div>

      </div>

      {/* Detailed Verification Checklist Table */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
                <FileBadge className="w-5 h-5 text-cyan-600" />
                <span>항목별 정밀 검증 체크리스트</span>
              </h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                DEMO DATA
              </span>
            </div>
            <p className="text-xs text-slate-500">
              공정 검사 및 시험 기관 연계 체계 기반의 실시간 검증 원장 샘플입니다.
            </p>
          </div>

          <div className="text-xs text-slate-400 text-right">
            <span>총 {item.verificationChecklist.length}개 검증 항목</span>
          </div>
        </div>

        <div className="space-y-3">
          {item.verificationChecklist.map((check) => (
            <div
              key={check.id}
              className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 bg-slate-50/50 hover:bg-slate-50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                    {check.category}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900">{check.title}</h4>
                </div>
                <p className="text-xs text-slate-600">
                  {check.description || '정상 적합 판정 완료'}
                </p>
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-0.5">
                  <span>검증 담당: <strong>{check.verifier}</strong></span>
                  <span>일시: {check.verifiedAt}</span>
                  {check.docNumber && (
                    <span className="font-mono text-slate-400">문서 번호: {check.docNumber}</span>
                  )}
                </div>
              </div>

              <div className="shrink-0 self-start sm:self-center">
                {getCheckStatusBadge(check.status)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Blockchain Integrity Ledger Stamp */}
      <div className="bg-slate-900 text-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 shadow-md">
        <div className="flex items-center gap-2.5 mb-2 text-cyan-400">
          <Lock className="w-5 h-5" />
          <h3 className="text-sm sm:text-base font-bold">위변조 방지 블록체인 이력 원장 증명 (Digital Audit Trail)</h3>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed mb-4">
          본 시스템에 기록된 모든 폐어구 수거, 세척, 가공 및 출고 데이터는 불변의 암호화 해시로 상호 연결되어 있어 사후 임의 수정 및 위변조가 기술적으로 방지됩니다. (프로토타입 기능 실증)
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 bg-slate-950/70 p-4 rounded-xl border border-slate-800 text-xs font-mono">
          <div>
            <span className="text-[10px] text-slate-500 block">트랜잭션 해시 (TX HASH)</span>
            <span className="text-cyan-300 truncate block">{item.blockchainCert.txHash}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 block">원장 블록 번호 (BLOCK NUMBER)</span>
            <span className="text-emerald-400 font-bold">#{item.blockchainCert.blockNumber}</span>
          </div>
          <div>
            <span className="text-[10px] text-slate-500 block">원장 관리 체계 (SYSTEM)</span>
            <span className="text-slate-300">{item.blockchainCert.registeredAuthority}</span>
          </div>
        </div>
      </div>

    </div>
  );
};
