import React, { useEffect, useState } from 'react';
import { X, Award, ShieldCheck, Printer, Download, CheckCircle2, Waves, Lock, QrCode, AlertCircle, FileCheck2 } from 'lucide-react';
import QRCode from 'qrcode';
import { RecyclingItem } from '../types';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: RecyclingItem;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  isOpen,
  onClose,
  item,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    if (isOpen && item) {
      QRCode.toDataURL(
        `https://sea-cycle.kr/verify/${item.lotNumber}`,
        { width: 180, margin: 1, color: { dark: '#0f172a', light: '#ffffff' } }
      ).then(setQrDataUrl);
    }
  }, [isOpen, item]);

  if (!isOpen) return null;

  return (
    <div id="certificate-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full border border-slate-200 overflow-hidden my-auto max-h-[95vh] flex flex-col">
        
        {/* Modal Action Bar */}
        <div className="bg-slate-900 px-6 py-3 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <span className="text-sm font-bold">바다순환 디지털 이력 인증서 (PROTOTYPE DEMO)</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
              title="인쇄"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white"
              title="닫기"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Demo Disclaimer Warning Bar */}
        <div className="bg-amber-50 px-6 py-2.5 border-b border-amber-200 flex items-center gap-2 text-xs text-amber-900 font-medium">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            <strong>[DEMO / SAMPLE DATA]</strong> 본 인증서는 사업 제안 및 기술 검증용 프로토타입 서식이며, 실서비스 도입 시 공인 인증기관의 공식 전자서명이 연계됩니다.
          </span>
        </div>

        {/* Certificate Paper Canvas */}
        <div className="p-6 sm:p-8 overflow-y-auto bg-gradient-to-b from-amber-50/30 via-white to-cyan-50/20 text-slate-900 border-4 border-double border-slate-200 m-3 sm:m-4 rounded-2xl relative">
          
          {/* Watermark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.04]">
            <Waves className="w-96 h-96 text-cyan-900" />
          </div>

          {/* Header */}
          <div className="text-center space-y-1 pb-6 border-b-2 border-slate-200 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-100 text-cyan-800 text-[11px] font-black tracking-wider uppercase">
              SEA CYCLE · OCEAN RECYCLING REGISTRY PROTOCOL
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-2">
              해양 폐어구 자원순환 디지털 이력 인증서
            </h2>
            <p className="text-xs text-slate-500 font-mono">
              CERTIFICATE OF RECYCLED OCEAN PLASTIC ORIGIN & TRACEABILITY (SAMPLE)
            </p>
          </div>

          {/* Body Content */}
          <div className="py-6 space-y-5 text-xs sm:text-sm relative z-10">
            <p className="text-slate-700 leading-relaxed text-center font-medium">
              본 서식은 아래의 폐어구가 연근해에서 수거되어 전 공정(선별·세척·원료화·가공)의 정밀 품질 시험 및 공인 인증 규격을 충족하는 과정을 시연하기 위한 디지털 블록체인 이력 원장 샘플입니다.
            </p>

            {/* Spec Box */}
            <div className="bg-white/90 p-4 rounded-xl border border-slate-300 shadow-xs space-y-2 text-xs">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pb-2 border-b border-slate-100">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">인증 번호 (LOT)</span>
                  <span className="font-mono font-bold text-slate-900">{item.lotNumber}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">배치 번호 (BATCH)</span>
                  <span className="font-mono font-bold text-slate-900">{item.batchNumber}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">수거 일자</span>
                  <span className="font-bold text-slate-900">{item.collectionDate}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">인증 상태</span>
                  <span className="font-bold text-amber-800">샘플 데이터 (확인 필요)</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">수거 해역 및 어구 종류</span>
                  <span className="font-semibold text-slate-800">{item.collectionLocation} ({item.gearType})</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block">최종 생산 제품명</span>
                  <span className="font-semibold text-slate-800">{item.productName}</span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-slate-500">
                <span>실제 인증서 및 증빙자료 확인 필요</span>
                <span className="font-mono text-[10px]">데이터 출처: {item.dataSource}</span>
              </div>
            </div>

            {/* Seals & Signatures */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-200">
              
              {/* QR and Verification */}
              <div className="flex items-center gap-3">
                {qrDataUrl && (
                  <img src={qrDataUrl} alt="검증 QR" className="w-16 h-16 border border-slate-200 rounded-lg p-1 bg-white" />
                )}
                <div className="text-[11px] text-slate-500 space-y-0.5">
                  <div className="flex items-center gap-1 text-cyan-800 font-bold">
                    <FileCheck2 className="w-3.5 h-3.5" />
                    <span>프로토타입 무결성 검증 (DEMO)</span>
                  </div>
                  <span className="font-mono text-[10px] block">BLOCK #{item.blockchainCert.blockNumber}</span>
                  <span className="text-[10px] text-slate-400">발급일시: {item.blockchainCert.timestamp}</span>
                </div>
              </div>

              {/* Official Seal Stamp */}
              <div className="text-center sm:text-right">
                <div className="inline-block p-2.5 rounded-full border-2 border-cyan-800/70 bg-cyan-50 text-cyan-900 font-black text-xs tracking-widest uppercase rotate-[-2deg] shadow-xs">
                  바다순환 시스템
                  <span className="block text-[8px] font-bold text-cyan-700">PROTOTYPE VERIFICATION</span>
                </div>
                <p className="text-[11px] font-bold text-slate-700 mt-1">바다순환 (SEA CYCLE) 기술 실증 원장</p>
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
