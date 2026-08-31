import React from 'react';
import { Waves, ShieldCheck, QrCode, Search, RefreshCw, Sparkles, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { RecyclingItem, ActiveTab } from '../types';

interface HeaderProps {
  currentItem: RecyclingItem;
  allItems: RecyclingItem[];
  onSelectItem: (item: RecyclingItem) => void;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenScanner: () => void;
  onOpenNewBatch: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentItem,
  allItems,
  onSelectItem,
  activeTab,
  onSelectTab,
  onOpenScanner,
  onOpenNewBatch,
}) => {
  const getStatusBadge = () => {
    switch (currentItem.verificationStatus) {
      case 'VERIFIED':
        return (
          <span id="header-badge-verified" className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            검증 완료
          </span>
        );
      case 'IN_PROGRESS':
        return (
          <span id="header-badge-inprogress" className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <Clock className="w-3.5 h-3.5 text-blue-600 animate-spin" />
            검증 진행 중
          </span>
        );
      case 'NEEDS_CHECK':
        return (
          <span id="header-badge-needscheck" className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            확인 필요
          </span>
        );
    }
  };

  return (
    <header id="main-header" className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Brand Logo & Name */}
          <div 
            id="brand-logo-button"
            onClick={() => onSelectTab('main')} 
            className="flex items-center gap-3 cursor-pointer group select-none"
          >
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-br from-cyan-600 via-teal-600 to-emerald-600 flex items-center justify-center text-white shadow-md shadow-cyan-900/10 group-hover:scale-105 transition-transform duration-200">
              <div className="relative">
                <Waves className="w-6 h-6 text-white animate-pulse" />
                <RefreshCw className="w-3 h-3 text-cyan-200 absolute -bottom-1 -right-1" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 flex items-center gap-1.5">
                  바다 순환
                  <span className="text-[10px] sm:text-xs font-bold px-1.5 py-0.5 rounded bg-cyan-100 text-cyan-800 tracking-wider">
                    SEA CYCLE
                  </span>
                </h1>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 font-medium hidden sm:block">
                폐어구 전주기 재활용 투명 이력 추적 시스템
              </p>
            </div>
          </div>

          {/* Center Selector / Quick LOT preview */}
          <div className="hidden lg:flex items-center gap-3">
            <div className="flex items-center bg-slate-100/90 rounded-xl p-1.5 border border-slate-200">
              <span className="text-xs font-semibold text-slate-500 px-2.5">조회 중인 LOT:</span>
              <select
                id="header-lot-selector"
                value={currentItem.lotNumber}
                onChange={(e) => {
                  const selected = allItems.find(i => i.lotNumber === e.target.value);
                  if (selected) onSelectItem(selected);
                }}
                aria-label="조회할 폐어구 LOT 번호 선택"
                className="text-xs sm:text-sm font-bold text-slate-800 bg-white border border-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-cyan-500 shadow-xs cursor-pointer"
              >
                {allItems.map((item) => (
                  <option key={item.lotNumber} value={item.lotNumber}>
                    {item.lotNumber} ({item.productName.slice(0, 18)}...) [{item.verificationStatusLabel}]
                  </option>
                ))}
              </select>
            </div>
            {getStatusBadge()}
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              id="header-btn-new-batch"
              onClick={onOpenNewBatch}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-2 rounded-xl transition-colors"
              title="새로운 수거 LOT 등록 시뮬레이션"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
              <span>신규 LOT 등록</span>
            </button>

            <button
              id="header-btn-scan-qr"
              onClick={onOpenScanner}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-700 hover:to-teal-700 text-white font-bold text-xs sm:text-sm px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl shadow-md shadow-cyan-900/15 active:scale-95 transition-all"
            >
              <QrCode className="w-4 h-4 text-cyan-100" />
              <span className="tracking-wide">QR 스캔</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
