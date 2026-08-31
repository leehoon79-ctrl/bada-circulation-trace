import React, { useState, useEffect } from 'react';
import { RecyclingItem, ActiveTab, ProcessStageId } from './types';
import { INITIAL_RECYCLING_ITEMS } from './data/mockData';
import { Header } from './components/Header';
import { Navigation } from './components/Navigation';
import { MainDashboard } from './components/MainDashboard';
import { HistoryQueryView } from './components/HistoryQueryView';
import { TrackingTimeline } from './components/TrackingTimeline';
import { VerificationStatusView } from './components/VerificationStatusView';
import { DetailedInfoView } from './components/DetailedInfoView';
import { QRScannerModal } from './components/QRScannerModal';
import { CertificateModal } from './components/CertificateModal';
import { NewBatchModal } from './components/NewBatchModal';
import { EvidenceModal } from './components/EvidenceModal';
import { Waves, ShieldCheck, QrCode, RefreshCw, Anchor, HeartHandshake, AlertCircle, FileCheck2 } from 'lucide-react';

const LOCAL_STORAGE_KEY = 'SEA_CYCLE_RECYCLING_ITEMS_V1';

const getInitialItems = (): RecyclingItem[] => {
  try {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Ensure base items like LOT-2025-KR-0891 are always present and up-to-date
        const existingLots = new Set(parsed.map((p: RecyclingItem) => p.lotNumber.toUpperCase()));
        const merged = [...parsed];
        for (const baseItem of INITIAL_RECYCLING_ITEMS) {
          if (!existingLots.has(baseItem.lotNumber.toUpperCase())) {
            merged.push(baseItem);
          }
        }
        return merged;
      }
    }
  } catch (e) {
    console.warn('Failed to load items from localStorage:', e);
  }
  return INITIAL_RECYCLING_ITEMS;
};

export default function App() {
  const [items, setItems] = useState<RecyclingItem[]>(getInitialItems);
  const [selectedLot, setSelectedLot] = useState<string>(INITIAL_RECYCLING_ITEMS[0].lotNumber);
  const [activeTab, setActiveTab] = useState<ActiveTab>('main');
  const [isScannerOpen, setIsScannerOpen] = useState<boolean>(false);
  const [scannerErrorMessage, setScannerErrorMessage] = useState<string | null>(null);
  const [isCertModalOpen, setIsCertModalOpen] = useState<boolean>(false);
  const [isNewBatchOpen, setIsNewBatchOpen] = useState<boolean>(false);
  const [isEvidenceModalOpen, setIsEvidenceModalOpen] = useState<boolean>(false);
  const [selectedEvidenceStageId, setSelectedEvidenceStageId] = useState<ProcessStageId | undefined>(undefined);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.warn('Failed to save items to localStorage:', e);
    }
  }, [items]);

  // Parse QR parameter from URL on load (e.g. ?lot=LOT-2025-KR-0891 or #/qr?lot=...)
  useEffect(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      let lotParam = searchParams.get('lot') || searchParams.get('LOT') || searchParams.get('lotNumber');

      if (!lotParam && window.location.hash.includes('lot=')) {
        const hashMatch = window.location.hash.match(/lot=([^&]+)/i);
        if (hashMatch && hashMatch[1]) {
          lotParam = decodeURIComponent(hashMatch[1]).trim();
        }
      }

      if (lotParam) {
        const cleanLot = lotParam.trim();
        const found = items.find(
          (i) =>
            i.lotNumber.toLowerCase() === cleanLot.toLowerCase() ||
            i.productId.toLowerCase() === cleanLot.toLowerCase() ||
            i.batchNumber.toLowerCase() === cleanLot.toLowerCase()
        );

        if (found) {
          setSelectedLot(found.lotNumber);
          setActiveTab('history');
          setScannerErrorMessage(null);
        } else {
          setScannerErrorMessage(cleanLot);
          setIsScannerOpen(true);
        }
      }
    } catch (e) {
      console.warn('URL QR parse error:', e);
    }
  }, [items]);

  const currentItem = items.find((i) => i.lotNumber === selectedLot) || items[0];

  const handleSelectItem = (item: RecyclingItem) => {
    setSelectedLot(item.lotNumber);
  };

  const handleSelectLOTByNumber = (lotNumber: string) => {
    const cleanLot = lotNumber.trim().toUpperCase();
    let found = items.find((i) => i.lotNumber.toUpperCase() === cleanLot);
    
    if (!found) {
      try {
        const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            found = parsed.find((i: RecyclingItem) => i.lotNumber.toUpperCase() === cleanLot);
            if (found) {
              setItems((prev) => [found!, ...prev.filter(x => x.lotNumber.toUpperCase() !== found!.lotNumber.toUpperCase())]);
            }
          }
        }
      } catch (e) {
        console.warn('Error reading localStorage in handleSelectLOTByNumber:', e);
      }
    }

    if (found) {
      setSelectedLot(found.lotNumber);
      setActiveTab('history');
      setIsScannerOpen(false);
      setScannerErrorMessage(null);
    }
  };

  const handleAddNewItem = (newItem: RecyclingItem, navigateToHistory: boolean = false) => {
    setItems((prev) => {
      const updated = [newItem, ...prev.filter((i) => i.lotNumber.toUpperCase() !== newItem.lotNumber.toUpperCase())];
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        console.warn('Failed to save to localStorage:', e);
      }
      return updated;
    });
    setSelectedLot(newItem.lotNumber);
    if (navigateToHistory) {
      setActiveTab('history');
    }
  };

  const handleTabChange = (tab: ActiveTab) => {
    if (tab === 'scan') {
      setIsScannerOpen(true);
    } else {
      setActiveTab(tab);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenEvidence = (stageId?: ProcessStageId) => {
    setSelectedEvidenceStageId(stageId);
    setIsEvidenceModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans selection:bg-cyan-500 selection:text-white pb-20 sm:pb-12">
      
      {/* 1. Brand Header */}
      <Header
        currentItem={currentItem}
        allItems={items}
        onSelectItem={handleSelectItem}
        activeTab={activeTab}
        onSelectTab={handleTabChange}
        onOpenScanner={() => setIsScannerOpen(true)}
        onOpenNewBatch={() => setIsNewBatchOpen(true)}
      />

      {/* 2. Top/Sub Navigation */}
      <Navigation
        activeTab={activeTab}
        onSelectTab={handleTabChange}
        onOpenScanner={() => setIsScannerOpen(true)}
        verificationStatus={currentItem.verificationStatus}
      />

      {/* 3. Main Content Container */}
      <main id="app-main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        
        {/* Dynamic View Switcher */}
        {activeTab === 'main' && (
          <MainDashboard
            currentItem={currentItem}
            allItems={items}
            onSelectItem={handleSelectItem}
            onSelectTab={handleTabChange}
            onOpenScanner={() => setIsScannerOpen(true)}
            onOpenCertificate={() => setIsCertModalOpen(true)}
            onOpenNewBatch={() => setIsNewBatchOpen(true)}
          />
        )}

        {activeTab === 'history' && (
          <HistoryQueryView
            item={currentItem}
            allItems={items}
            onSelectItem={handleSelectItem}
            onOpenCertificate={() => setIsCertModalOpen(true)}
            onOpenScanner={() => setIsScannerOpen(true)}
            onOpenEvidence={handleOpenEvidence}
            onSelectTab={handleTabChange}
          />
        )}

        {activeTab === 'tracking' && (
          <TrackingTimeline
            item={currentItem}
            allItems={items}
            onSelectItem={handleSelectItem}
            onSelectTab={handleTabChange}
            onOpenEvidence={handleOpenEvidence}
            onOpenCertificate={() => setIsCertModalOpen(true)}
          />
        )}

        {activeTab === 'verification' && (
          <VerificationStatusView
            item={currentItem}
            onOpenCertificate={() => setIsCertModalOpen(true)}
            onOpenEvidence={handleOpenEvidence}
          />
        )}

        {activeTab === 'details' && (
          <DetailedInfoView
            item={currentItem}
            onOpenCertificate={() => setIsCertModalOpen(true)}
            onOpenEvidence={handleOpenEvidence}
          />
        )}

      </main>

      {/* 4. Global Footer with Clear Prototype & Partnership Disclaimers */}
      <footer id="app-global-footer" className="bg-slate-900 text-slate-400 text-xs py-8 border-t border-slate-800 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-cyan-600 flex items-center justify-center text-white shrink-0">
                <Waves className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-white text-sm">바다 순환 (SEA CYCLE)</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-400/30 uppercase">
                    PROTOTYPE DEMO
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">대한민국 해양 폐어구 자원순환 디지털 이력 추적 플랫폼 (사업 실증 프로토타입)</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 text-[11px]">
              <span className="flex items-center gap-1 text-slate-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                위변조 방지 분산원장 연계 체계 (프로토타입 실증)
              </span>
              <span>·</span>
              <span className="text-slate-300">한국어촌어항공단 수거 데이터 연계 예정</span>
              <span>·</span>
              <span className="text-slate-300">해양환경공단(KOEM) 인증 규격 표준 검토 중</span>
            </div>

          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-[10px] text-slate-500">
            <span>본 웹앱의 모든 데이터는 사업 제안 및 기술 실증을 위한 데모(DEMO / SAMPLE DATA)이며, 실운영 도입 시 공인 증빙이 실시간 검증됩니다.</span>
            <span>© 2025 바다 순환 (Sea Cycle). All rights reserved.</span>
          </div>
        </div>
      </footer>

      {/* 5. Modals */}
      <QRScannerModal
        isOpen={isScannerOpen}
        onClose={() => {
          setIsScannerOpen(false);
          setScannerErrorMessage(null);
        }}
        allItems={items}
        currentItem={currentItem}
        onSelectLOT={handleSelectLOTByNumber}
        initialErrorMessage={scannerErrorMessage}
      />

      <CertificateModal
        isOpen={isCertModalOpen}
        onClose={() => setIsCertModalOpen(false)}
        item={currentItem}
      />

      <NewBatchModal
        isOpen={isNewBatchOpen}
        onClose={() => setIsNewBatchOpen(false)}
        onAddNewItem={handleAddNewItem}
        allItems={items}
        onNavigateToHistory={(lotNumber) => {
          setSelectedLot(lotNumber);
          setActiveTab('history');
          setIsNewBatchOpen(false);
        }}
      />

      <EvidenceModal
        isOpen={isEvidenceModalOpen}
        onClose={() => setIsEvidenceModalOpen(false)}
        item={currentItem}
        initialStageId={selectedEvidenceStageId}
      />

    </div>
  );
}
