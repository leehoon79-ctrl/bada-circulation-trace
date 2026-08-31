import React from 'react';
import { 
  QrCode, 
  Search, 
  GitFork, 
  ShieldCheck, 
  FileText, 
  Waves, 
  ArrowRight, 
  Anchor, 
  Leaf, 
  RefreshCw, 
  Sparkles, 
  CheckCircle2, 
  Scale, 
  Award,
  Zap,
  MapPin,
  Calendar,
  ExternalLink
} from 'lucide-react';
import { RecyclingItem, ActiveTab } from '../types';

interface MainDashboardProps {
  currentItem: RecyclingItem;
  allItems: RecyclingItem[];
  onSelectItem: (item: RecyclingItem) => void;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenScanner: () => void;
  onOpenCertificate: () => void;
  onOpenNewBatch: () => void;
}

export const MainDashboard: React.FC<MainDashboardProps> = ({
  currentItem,
  allItems,
  onSelectItem,
  onSelectTab,
  onOpenScanner,
  onOpenCertificate,
  onOpenNewBatch,
}) => {
  // Aggregate stats from all items
  const totalWeightAll = allItems.reduce((acc, i) => acc + i.totalCollectedWeightKg, 0);
  const totalCarbonAll = allItems.reduce((acc, i) => acc + i.carbonReductionKg, 0);
  const totalWaterAll = allItems.reduce((acc, i) => acc + i.oceanWaterProtectedLiters, 0);

  const menuCards = [
    {
      id: 'scan',
      title: 'QR 스캔',
      subtitle: '카메라 인식 & 제품 식별',
      desc: '폐어구 수거 라벨이나 완제품의 QR코드를 카메라로 스캔하여 연결된 LOT 및 전주기 이력을 즉시 확인합니다.',
      icon: QrCode,
      gradient: 'from-cyan-600 to-teal-600',
      action: onOpenScanner,
      badge: '원터치 스캔',
    },
    {
      id: 'history',
      title: '이력 조회',
      subtitle: 'LOT / 수거 기본 정보',
      desc: '수거 장소, 날짜, 폐어구 종류, 수거 중량 및 선별·세척·원료화·가공 이력을 시간순으로 일괄 조회합니다.',
      icon: Search,
      gradient: 'from-slate-800 to-slate-900',
      action: () => onSelectTab('history'),
      badge: '기본 이력',
    },
    {
      id: 'tracking',
      title: '추적 (타임라인)',
      subtitle: '6단계 순환 타임라인',
      desc: '수거 → 선별 → 세척 → 재활용 원료화 → 제품 생산 → 최종 제품으로 이어지는 전 공정을 시각적으로 추적합니다.',
      icon: GitFork,
      gradient: 'from-teal-600 to-emerald-700',
      action: () => onSelectTab('tracking'),
      badge: '공정 타임라인',
    },
    {
      id: 'verification',
      title: '검증 상태',
      subtitle: '신뢰성 & 공인 인증',
      desc: '검증 완료, 검증 진행 중, 확인 필요 상태를 실시간 확인하고 위변조 방지 블록체인 원장 서명을 검증합니다.',
      icon: ShieldCheck,
      gradient: 'from-emerald-700 to-cyan-800',
      action: () => onSelectTab('verification'),
      badge: '공인 무결성',
    },
    {
      id: 'details',
      title: '상세 정보',
      subtitle: '단계별 규격 & 성적서',
      desc: '각 공정별 GPS 좌표, 담당 설비, 중량 수율, 잔류 염분치, 기계적 강도 시험치 및 현장 실사 사진을 확인합니다.',
      icon: FileText,
      gradient: 'from-sky-700 to-indigo-800',
      action: () => onSelectTab('details'),
      badge: '기술 사양서',
    },
  ];

  return (
    <div id="main-dashboard-view" className="space-y-6 sm:space-y-8">
      
      {/* Hero Circular Economy Banner */}
      <div className="relative rounded-3xl bg-gradient-to-br from-slate-950 via-cyan-950 to-slate-900 text-white p-6 sm:p-10 shadow-xl overflow-hidden border border-cyan-900/40">
        
        {/* Background Waves Motif */}
        <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none flex items-center pr-6">
          <Waves className="w-80 h-80 text-cyan-300" />
        </div>

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 text-xs font-black tracking-wider uppercase">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            <span>OCEAN CIRCULAR TRACEABILITY SYSTEM</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight text-white">
            깨끗한 바다를 다시 잇는<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-emerald-400">
              폐어구 재활용 전주기 투명 이력 추적
            </span>
          </h2>

          <p className="text-xs sm:text-base text-slate-300 font-normal leading-relaxed">
            바다에서 건져 올린 폐그물과 통발이 새로운 가치의 친환경 제품으로 다시 태어나기까지—수거, 선별, 세척, 원료화, 제조의 모든 순간을 QR코드로 투명하게 확인하세요.
          </p>

          {/* Quick Action CTA Buttons */}
          <div className="pt-3 flex flex-wrap gap-3">
            <button
              id="hero-scan-cta-button"
              onClick={onOpenScanner}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-600 hover:to-teal-600 text-slate-950 font-black text-xs sm:text-sm px-5 py-3 rounded-2xl shadow-lg shadow-cyan-500/25 active:scale-95 transition-all"
            >
              <QrCode className="w-5 h-5 text-slate-950" />
              <span>QR코드 바로 스캔하기</span>
            </button>

            <button
              id="hero-explore-timeline-btn"
              onClick={() => onSelectTab('tracking')}
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm px-5 py-3 rounded-2xl border border-white/20 backdrop-blur-sm transition-colors"
            >
              <GitFork className="w-4 h-4 text-cyan-300" />
              <span>전체 순환 타임라인 보기</span>
            </button>
          </div>
        </div>

        {/* Live Aggregated Statistics Bar */}
        <div className="mt-8 pt-6 border-t border-cyan-900/60 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block text-[11px] font-bold">누적 수거 폐어구</span>
            <span className="text-lg sm:text-2xl font-black text-cyan-300">{totalWeightAll.toLocaleString()} kg</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px] font-bold">온실가스 저감</span>
            <span className="text-lg sm:text-2xl font-black text-emerald-400">{totalCarbonAll.toLocaleString()} kg CO2</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px] font-bold">해양수 보호 환산</span>
            <span className="text-lg sm:text-2xl font-black text-teal-300">{totalWaterAll.toLocaleString()} L</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px] font-bold">등록 관리 LOT</span>
            <span className="text-lg sm:text-2xl font-black text-white">{allItems.length} 개 LOT</span>
          </div>
        </div>

      </div>

      {/* 5 Core Feature Cards Grid (Requested in Prompt) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div>
            <h3 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
              <span>바다 순환 핵심 메뉴</span>
            </h3>
            <p className="text-xs text-slate-500">원하는 메뉴를 선택하여 폐어구 이력 데이터를 실시간 확인하세요.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {menuCards.map((menu) => {
            const Icon = menu.icon;
            return (
              <div
                key={menu.id}
                id={`main-menu-card-${menu.id}`}
                onClick={menu.action}
                className="group relative bg-white p-5 sm:p-6 rounded-2xl sm:rounded-3xl border border-slate-200 hover:border-cyan-500 hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${menu.gradient} text-white flex items-center justify-center shadow-md group-hover:scale-110 transition-transform`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 group-hover:bg-cyan-100 group-hover:text-cyan-800 transition-colors">
                      {menu.badge}
                    </span>
                  </div>

                  <h4 className="text-base sm:text-lg font-black text-slate-900 group-hover:text-cyan-700 transition-colors">
                    {menu.title}
                  </h4>
                  <p className="text-xs font-bold text-cyan-600 mt-0.5">{menu.subtitle}</p>

                  <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                    {menu.desc}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-500 group-hover:text-cyan-700">
                  <span>바로가기</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Currently Active LOT Snapshot Box */}
      <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-cyan-100 text-cyan-800">
                선택된 실시간 LOT
              </span>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  currentItem.verificationStatus === 'VERIFIED'
                    ? 'bg-emerald-100 text-emerald-800'
                    : currentItem.verificationStatus === 'IN_PROGRESS'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {currentItem.verificationStatusLabel}
              </span>
            </div>
            <h3 className="text-base sm:text-xl font-black text-slate-900 mt-1">
              {currentItem.lotNumber} : {currentItem.productName}
            </h3>
            <p className="text-xs text-slate-500">
              {currentItem.collectionLocation} · {currentItem.gearType} ({currentItem.totalCollectedWeightKg.toLocaleString()}kg)
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => onSelectTab('history')}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors"
            >
              상세 이력 조회
            </button>
            <button
              onClick={onOpenCertificate}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
            >
              인증서 확인
            </button>
          </div>
        </div>

        {/* 6-step preview line */}
        <div>
          <span className="text-xs font-bold text-slate-600 block mb-2">순환 단계 상태 미리보기:</span>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 text-xs">
            {currentItem.stages.map((st) => (
              <div 
                key={st.id} 
                className={`p-2.5 rounded-xl border flex flex-col justify-between ${
                  st.status === 'COMPLETED'
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                    : st.status === 'IN_PROGRESS'
                    ? 'bg-blue-50/70 border-blue-200 text-blue-900'
                    : st.status === 'WARNING'
                    ? 'bg-amber-50/70 border-amber-200 text-amber-900'
                    : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[11px]">{st.stepNumber}. {st.koreanName}</span>
                  {st.status === 'COMPLETED' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                </div>
                <span className="text-[10px] text-slate-500 mt-1 truncate">{st.location.split(' ')[0]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Switch between different sample batches list */}
      <div className="bg-slate-50 rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-slate-200/80">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm sm:text-base font-black text-slate-900">
              최근 등록된 폐어구 재활용 LOT 아카이브
            </h3>
            <p className="text-xs text-slate-500">다른 수거 배치나 업사이클링 제품을 선택해 보세요.</p>
          </div>
          <button
            onClick={onOpenNewBatch}
            className="text-xs font-bold text-cyan-700 hover:text-cyan-800 flex items-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>신규 LOT 등록</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {allItems.map((item) => {
            const isSelected = item.lotNumber === currentItem.lotNumber;
            return (
              <div
                key={item.lotNumber}
                id={`dashboard-item-card-${item.lotNumber}`}
                onClick={() => onSelectItem(item)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'bg-white border-cyan-500 shadow-md ring-2 ring-cyan-400/30'
                    : 'bg-white/80 border-slate-200 hover:border-slate-300 hover:bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-mono text-xs font-bold text-slate-800">{item.lotNumber}</span>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                        item.verificationStatus === 'VERIFIED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : item.verificationStatus === 'IN_PROGRESS'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {item.verificationStatusLabel}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{item.productName}</h4>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                    {item.collectionLocation}
                  </p>
                </div>

                <div className="pt-2 mt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400 font-medium">
                  <span>{item.gearType.slice(0, 12)}...</span>
                  <span className="font-bold text-slate-700">{item.totalCollectedWeightKg.toLocaleString()}kg</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
