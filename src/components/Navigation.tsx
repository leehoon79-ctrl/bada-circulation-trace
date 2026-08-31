import React from 'react';
import { Home, QrCode, Search, GitFork, ShieldCheck, FileText, Sparkles } from 'lucide-react';
import { ActiveTab, VerificationStatus } from '../types';

interface NavigationProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenScanner: () => void;
  verificationStatus: VerificationStatus;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  onSelectTab,
  onOpenScanner,
  verificationStatus,
}) => {
  const tabs = [
    { id: 'main' as ActiveTab, label: '메인 홈', icon: Home },
    { id: 'history' as ActiveTab, label: '이력 조회', icon: Search },
    { id: 'tracking' as ActiveTab, label: '추적', icon: GitFork },
    { 
      id: 'verification' as ActiveTab, 
      label: '검증 상태', 
      icon: ShieldCheck, 
      statusDot: verificationStatus === 'VERIFIED' ? 'bg-emerald-500' : verificationStatus === 'IN_PROGRESS' ? 'bg-blue-500' : 'bg-amber-500' 
    },
    { id: 'details' as ActiveTab, label: '상세 정보', icon: FileText },
  ];

  return (
    <>
      {/* Desktop Navigation Bar */}
      <nav id="desktop-navigation" className="bg-slate-900 text-slate-100 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex space-x-1 sm:space-x-2 py-2 overflow-x-auto scrollbar-none">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`nav-tab-${tab.id}`}
                    onClick={() => onSelectTab(tab.id)}
                    className={`flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap relative ${
                      isActive
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 shadow-inner'
                        : 'text-slate-300 hover:text-white hover:bg-slate-800/70'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                    <span>{tab.label}</span>
                    {tab.statusDot && (
                      <span className={`w-2 h-2 rounded-full ${tab.statusDot} animate-pulse`} />
                    )}
                    {isActive && (
                      <div className="absolute bottom-0 left-3 right-3 h-0.5 bg-cyan-400 rounded-full" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Quick QR Trigger in Nav */}
            <div className="hidden md:flex items-center">
              <button
                id="nav-quick-scan-button"
                onClick={onOpenScanner}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700 transition-colors"
              >
                <QrCode className="w-3.5 h-3.5 text-cyan-400" />
                <span>카메라 QR 즉시 인식</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Floating Navigation Bar */}
      <div id="mobile-bottom-nav" className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-2 shadow-2xl safe-area-pb">
        <div className="flex items-center justify-around">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`mobile-nav-${tab.id}`}
                onClick={() => onSelectTab(tab.id)}
                className={`flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all relative ${
                  isActive ? 'text-cyan-600 font-bold' : 'text-slate-500 font-medium'
                }`}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 ${isActive ? 'text-cyan-600 scale-110' : 'text-slate-500'}`} />
                  {tab.statusDot && (
                    <span className={`absolute -top-0.5 -right-1 w-2 h-2 rounded-full ${tab.statusDot}`} />
                  )}
                </div>
                <span className="text-[10px] mt-1 tracking-tight">{tab.label}</span>
              </button>
            );
          })}

          {/* Dedicated Center Floating QR scan button for Mobile */}
          <button
            id="mobile-nav-center-qr"
            onClick={onOpenScanner}
            className="flex flex-col items-center justify-center -mt-5 bg-gradient-to-tr from-cyan-600 to-teal-500 text-white p-2.5 rounded-full shadow-lg shadow-cyan-900/30 active:scale-95"
            aria-label="QR코드 스캔 열기"
          >
            <QrCode className="w-5 h-5" />
            <span className="text-[9px] font-bold mt-0.5">스캔</span>
          </button>
        </div>
      </div>
    </>
  );
};
